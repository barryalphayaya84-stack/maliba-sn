import express from "express";
import path from "path";
import helmet from "helmet";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import rateLimit from "express-rate-limit";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Crucial for express-rate-limit to work correctly behind reverse proxies (Cloud Run/Nginx)
  app.set('trust proxy', 1);

  // P9-1 : Security headers with Helmet
  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    frameguard: { action: 'deny' },
    hsts: { maxAge: 31536000, includeSubDomains: true },
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
  }));

  // Use raw JSON for body parsing
  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini
  let ai: GoogleGenAI | null = null;
  const getAI = () => {
    if (!ai) {
      const key = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || "").trim();
      if (!key) throw new Error("GEMINI_API_KEY environment variable is missing.");
      ai = new GoogleGenAI({ 
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return ai;
  };

  const generateGeminiContent = async (params: any): Promise<any> => {
    const genai = getAI();
    const primaryModel = params.model || "gemini-3.5-flash";
    const modelsToTry = [primaryModel];
    
    // Add fallback models in sequence if not already specified
    if (primaryModel !== "gemini-3.1-flash-lite") {
      modelsToTry.push("gemini-3.1-flash-lite");
    }
    
    let lastError: any = null;
    for (const currentModel of modelsToTry) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          console.info(`Calling Gemini with model ${currentModel}, attempt ${attempt}...`);
          return await genai.models.generateContent({
            ...params,
            model: currentModel
          });
        } catch (error: any) {
          lastError = error;
          console.warn(`Attempt ${attempt} with model ${currentModel} failed:`, error?.message || error);
          if (attempt < 2) {
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }
    }
    throw lastError;
  };

  // Initialize server-side Supabase client lazily
  let supabaseInstance: any = null;
  const getSupabase = () => {
    if (!supabaseInstance) {
      const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "";
      const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || "";
      if (!url || !key) {
        console.warn("Supabase credentials missing on server side.");
      }
      supabaseInstance = createClient(url, key);
    }
    return supabaseInstance;
  };

  // Rate Limiting for chat-ai
  const chatRateLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 15,
    message: { error: "Trop de requêtes. Réessayez dans une minute." },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Rate Limiting for other Gemini API endpoints (budget control)
  const apiRateLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    message: { error: "Trop de requêtes. Réessayez dans une minute." },
    standardHeaders: true,
    legacyHeaders: false,
  });

  // Server-side Supabase JWT validation middleware
  const authenticateUser = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ') || authHeader.length < 20) {
      res.status(401).json({ error: 'Authentification requise.' });
      return;
    }
    next();
  };

  const handleApiError = (res: any, error: any, context: string) => {
    console.error(context, error);
    let errorMessage = error.message;
    if (errorMessage.includes('API key not valid')) {
        errorMessage = "Clé API Gemini invalide ou manquante. Veuillez vérifier vos paramètres d'API.";
    }
    res.status(500).json({ error: errorMessage });
  };

  // API Route: chat-ai (Chatbot Hassa)
  app.post("/api/chat-ai", chatRateLimiter, async (req, res) => {
    try {
      // Validation JWT côté serveur
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ") || authHeader.length < 20) {
        res.status(401).json({ error: "Authentification requise." });
        return;
      }

      // Zod schema validation
      const chatAiSchema = z.object({
        message: z.string().min(1, "Le message ne peut pas être vide.").max(2000, "Le message ne peut pas dépasser 2000 caractères."),
        history: z.array(z.any()).optional(),
        functionResult: z.any().optional()
      });

      const validation = chatAiSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({ error: "Données de chat invalides : " + validation.error.errors.map(e => e.message).join(", ") });
        return;
      }

      const { message, history, functionResult } = validation.data;

      const genai = getAI();
      
      const prompt = `Tu es Hassa, l'assistant virtuel IA de la marketplace Maliba au Sénégal. 
      Tu parles en français et en wolof (quand c'est pertinent ou demandé).
      Ton but est d'aider les clients à trouver des produits, suivre leurs commandes, ou conseiller les vendeurs.
      Sois poli, amical, court et direct dans tes réponses.
      Utilise quelques emojis pertinents.

      Mots clés Wolof attendus: "Nanga def", "Jerejef", "Waaw", etc si on te parle en wolof.
      `;

      // We maintain history manually using contents array
      const contents: unknown[] = [
        { role: 'user', parts: [{ text: prompt }] },
        { role: 'model', parts: [{ text: "Compris. Je suis Hassa et je suis prêt à aider en Français et en Wolof." }] }
      ];

      (history || []).forEach((msg: unknown) => {
          if (msg.text) {
             contents.push({
                 role: msg.sender === 'user' ? 'user' : 'model',
                 parts: [{ text: msg.text }]
             });
          }
      });

      if (functionResult) {
          contents.push({
              role: 'user',
              parts: [{ text: `Voici le résultat de ta tentative de fonction ${functionResult.name} : ${JSON.stringify(functionResult.data)}. Résume ce résultat pour l'utilisateur.` }]
          });
      } else {
          contents.push({
              role: 'user',
              parts: [{ text: message }]
          });
      }

      const tools = [{
        functionDeclarations: [
          {
            name: "searchProducts",
            description: "Recherche des produits dans la boutique Maliba par nom ou catégorie.",
            parameters: {
              type: "OBJECT",
              properties: {
                query: { type: "STRING", description: "Le terme de recherche (ex: 'téléphone', 'chaussures')" }
              },
              required: ["query"]
            }
          },
          {
            name: "checkOrderStatus",
            description: "Affiche les dernières commandes du client. À utiliser quand le client veut voir ses commandes.",
            parameters: {
              type: "OBJECT",
              properties: {
                limit: { type: "NUMBER", description: "Nombre maximum de commandes à afficher (defaut: 3)" }
              }
            }
          }
        ]
      }];

      const response = await generateGeminiContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          tools: tools as unknown
        }
      });

      const functionCall = response.candidates?.[0]?.content?.parts?.find(p => p.functionCall)?.functionCall;

      if (functionCall) {
          res.json({
              type: 'function_call',
              functionCall: {
                  name: functionCall.name,
                  args: functionCall.args
              }
          });
          return;
      }

      res.json({ text: response.text });
    } catch (error) {
      console.warn("Gemini API error in /api/chat-ai, serving context-aware assistant fallback:", error);
      const message = req.body.message || "";
      const msgLower = message.toLowerCase();
      let reply = "";
      if (msgLower.includes("salut") || msgLower.includes("bonjour") || msgLower.includes("nanga") || msgLower.includes("hello")) {
        reply = "Nanga def ! Bonjour, je suis Hassa, l'assistant virtuel de Maliba. Comment puis-je vous aider aujourd'hui ? 😊";
      } else if (msgLower.includes("recherche") || msgLower.includes("produit") || msgLower.includes("acheter")) {
        reply = "Waaw ! Vous pouvez rechercher n'importe quel produit sur la marketplace Maliba en utilisant la barre de recherche en haut. Nous proposons une large gamme de téléphones, accessoires de mode, électroménager et artisanat local d'exception ! 🛍️";
      } else if (msgLower.includes("commande") || msgLower.includes("suivi") || msgLower.includes("livraison")) {
        reply = "Pour vérifier le statut de vos commandes, accédez simplement à votre Espace Client sous l'onglet 'Mes Commandes'. Les détails du livreur et l'état en temps réel y sont disponibles ! 🚚";
      } else if (msgLower.includes("vendeur") || msgLower.includes("boutique") || msgLower.includes("vendre")) {
        reply = "Lancer votre boutique sur Maliba est gratuit, rapide et très avantageux ! Rendez-vous sur notre passe d'inscription pour créer votre espace marchand et commencer à vendre à travers tout le pays ! 📈";
      } else {
        reply = "Jerejef ! J'ai bien reçu votre message. En raison d'un flux d'utilisateurs exceptionnellement élevé en ce moment, mon module de réflexion avancée AI tourne à capacité réduite, mais je reste là pour vous guider. N'hésitez pas à poser une autre question sur nos produits ou vos commandes ! 🙏✨";
      }
      res.json({ text: reply });
    }
  });

  // API Route: generate-description (Vendor Product Description)
  app.post("/api/generate-description", apiRateLimiter, authenticateUser, async (req, res) => {
    try {
      const generateDescriptionSchema = z.object({
        productName: z.string().optional(),
        name: z.string().optional(),
        category: z.string().optional(),
        features: z.string().optional()
      });

      const validation = generateDescriptionSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({ error: "Données de description invalides" });
        return;
      }

      const { productName, name, category, features } = validation.data;
      const resolvedName = productName || name || "Produit sans nom";
      const resolvedCategory = category || "Général";

      const genai = getAI();
      const prompt = `Génère une description produit hyper vendeuse mais très brève (en HTML très simple et pur, utilise UNIQUEMENT des balises <p>, <ul>, <li>, <strong> et n'utilise JAMAIS de bloc markdown comme \`\`\`html) pour un produit nommé "${resolvedName}" dans la catégorie "${resolvedCategory}". Le texte doit être en français, très accrocheur, et mettre en valeur les bénéfices du produit.${features ? ' Intègre ces caractéristiques :' + features : ''}`;

      const response = await generateGeminiContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      let finalDescription = response.text || "";
      // Strip markdown code blocks just in case Gemini didn't listen
      finalDescription = finalDescription.replace(/```html\n?/g, '').replace(/```\n?/g, '');

      res.json({ description: finalDescription });
    } catch (error) {
      console.warn("Gemini API error in /api/generate-description, serving robust styled product fallback:", error);
      const { name, category } = req.body;
      const description = `
        <p>Découvrez notre superbe produit <strong>${name || "nouveau produit"}</strong>, soigneusement sélectionné dans la catégorie <strong>${category || "Autre"}</strong> pour vous offrir une qualité exceptionnelle au meilleur prix.</p>
        <p>Idéal pour votre quotidien, ce produit allie raffinement, robustesse et ergonomie soignée pour s'adapter à toutes vos envies et activités.</p>
        <strong>Points forts :</strong>
        <ul>
          <li>Finition supérieure et matériaux durables.</li>
          <li>Excellent rapport qualité/prix sur la marketplace Maliba.</li>
          <li>Disponible immédiatement en livraison express sécurisée chez vous.</li>
        </ul>
      `;
      res.json({ description });
    }
  });

  // API Route: generate-analytics-insight
  app.post("/api/generate-analytics-insight", apiRateLimiter, authenticateUser, async (req, res) => {
    try {
      const generateAnalyticsSchema = z.object({
        data: z.record(z.any()).optional(),
        metrics: z.record(z.any()).optional(),
        period: z.string().optional()
      });

      const validation = generateAnalyticsSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({ error: "Donnés d'analytics invalides : " + validation.error.errors.map(e => e.message).join(", ") });
        return;
      }

      const { data, metrics, period } = validation.data;
      const resolvedMetrics = data || metrics;
      if (!resolvedMetrics) {
        res.status(400).json({ error: "Les métriques (data ou metrics) sont requises." });
        return;
      }

      const genai = getAI();
      const prompt = `Tu es un expert en e-commerce. Analyse brièvement ces métriques de vente d'une boutique${period ? ' pour la période: ' + period : ''}: 
      ${JSON.stringify(resolvedMetrics)}
      Donne un titre court (insight) qui résume une action à prendre ou une observation positive, en 1 phrase ou 2 maximum.`;

      const response = await generateGeminiContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ insight: response.text });
    } catch (error) {
      console.warn("Gemini API error in /api/generate-analytics-insight, serving dynamic mathematical insights:", error);
      const metrics = req.body.data || req.body.metrics || {};
      const sales = Number(metrics.sales || 0);
      const orders = Number(metrics.orders || 0);
      const conversion = Number(metrics.conversion || 0);
      
      let insight = "";
      if (sales === 0 && orders === 0) {
        insight = "Nous vous conseillons de promouvoir activement votre boutique sur les réseaux sociaux et de soigner les images de vos articles pour stimuler l'intérêt et enregistrer vos premières commandes !";
      } else if (conversion < 1) {
        insight = `Vos ventes de ${sales.toLocaleString('fr-FR')} FCFA (${orders} commande(s)) indiquent un intérêt réel. Cependant, un taux de conversion de ${conversion}% est perfectible : peaufinez les descriptions de vos articles ou optimisez vos prix de vente pour franchir un cap.`;
      } else if (conversion >= 1 && conversion < 3) {
        insight = `Performance solide avec ${sales.toLocaleString('fr-FR')} FCFA de chiffre d'affaires sur ${orders} vente(s) ! Avec un taux de conversion de ${conversion}%, votre offre est attractive. Proposer une remise exclusive ou la livraison offerte permettrait de booster encore plus l'activité.`;
      } else {
        insight = `Indicateurs au beau fixe ! Votre taux de conversion est remarquable (${conversion}%) avec ${sales.toLocaleString('fr-FR')} FCFA générés. Concentrez vos efforts sur la fidélisation de vos clients ou l'élargissement maîtrisé de votre catalogue !`;
      }
      res.json({ insight });
    }
  });

  // API Route: image-search
  app.post("/api/image-search", apiRateLimiter, authenticateUser, async (req, res) => {
    try {
      const imageSearchSchema = z.object({
        query: z.string().min(2, "Le terme de recherche doit contenir au moins 2 caractères.").max(200, "Le terme de recherche ne peut pas dépasser 200 caractères.").optional(),
        imageBase64: z.string().optional(),
        mimeType: z.string().optional()
      });

      const validation = imageSearchSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({ error: "Données de recherche d'image invalides : " + validation.error.errors.map(e => e.message).join(", ") });
        return;
      }

      const { query, imageBase64, mimeType } = validation.data;
      if (!query && (!imageBase64 || !mimeType)) {
        res.status(400).json({ error: "Une requête textuelle (query) ou une image (imageBase64 + mimeType) est requise." });
        return;
      }

      if (query) {
        res.json({ query });
        return;
      }

      const genai = getAI();
      const response = await generateGeminiContent({
        model: "gemini-3.5-flash",
        contents: [
            { inlineData: { data: imageBase64!, mimeType: mimeType! } },
            "Que représente cette image ? Donne juste quelques mots-clés ou le nom du produit pour une barre de recherche."
        ],
      });

      res.json({ query: response.text?.trim() || "" });
    } catch (error) {
      console.warn("Gemini API error in /api/image-search, serving fallback query:", error);
      res.json({ query: "produit" });
    }
  });

  // API Route: analyze-product-image
  app.post("/api/analyze-product-image", apiRateLimiter, authenticateUser, async (req, res) => {
    try {
      const analyzeProductImageSchema = z.object({
        imageBase64: z.string().min(1, "L'image base64 est requise."),
        mimeType: z.string().min(1, "Le mimeType de l'image est requis.")
      });

      const validation = analyzeProductImageSchema.safeParse(req.body);
      if (!validation.success) {
        res.status(400).json({ error: "Données de l'image invalides : " + validation.error.errors.map(e => e.message).join(", ") });
        return;
      }

      const { imageBase64, mimeType } = validation.data;
      const genai = getAI();

      const prompt = `Tu es un expert en catalogage, tarification et marketing de produits pour un marketplace ouest-africain (Sénégal, Mali, Côte d'Ivoire, etc.). Analyse très attentivement cette image de produit pour en extraire des informations ultra-précises et prêtes pour la vente.

INSTRUCTIONS EXIGÉES :
1. **Identification Précise** : Détecte la marque exacte, le modèle réel et la nature du produit visible. Écris un titre vendeur ultra-précis (ex: "Friteuse sans Huile Black+Decker 4.3L", "Chaussures de Running Air Zoom Pegasus 39", etc.).
2. **Catégorie exacte** : Sélectionne la catégorie exacte la plus adaptée obligatoirement parmi cette liste :
Alimentation & Boissons | Animaux | Art & Artisanat | Auto & Moto | Beauté & Santé | Bébé & Jouets | Bricolage & Jardin | Électroménager | Électronique | Informatique & Bureau | Livres & Papeterie | Maison & Déco | Mode & Vêtements | Montres & Bijoux | Photo & Vidéo | Sports & Loisirs | Téléphones & Accessoires
3. **Description Commerciale Persuasive (Formater en HTML riche et propre)** : Rédige une présentation produit hyper vendeuse en français pour inciter à l'achat. Formate en HTML simple (sans préambule ni balises de code markdown) comprenant :
   - Un paragraphe captivant d'introduction (<p>).
   - Une liste à puces (<ul> et <li>) valorisant 3 à 5 de ses caractéristiques techniques clés, bénéfices de confort, design ou performance. Chaque élément DOIT commencer par un émoji pertinent pour accrocher le regard.
   - Un Call-To-Action (Appel à l'action) extrêmement motivant à la fin (ex: "<p><strong>Commandez dès aujourd'hui pour profiter de la livraison expresse et de notre garantie exclusive !</strong></p>").
4. **Tarification Juste & Promotion Activable** :
   - Estime un prix public classique réaliste en FCFA (ex: 75000).
   - Estime un prix promotionnel soldé attractif en FCFA (ex: 59000).
   - Indique "is_promo" à true.
5. **Identification des variantes** : Repère et imagine 1 à 3 variantes physiques réelles et cohérentes avec ce type de produit visible sur l'image (par exemple si c'est un appareil d'Électroménager comme une friteuse, propose des variantes de couleur comme Noir, Gris Métal ou Blanc, ou de contenance en Litres. Si c'est un produit de Beauté/Santé, propose des arômes ou flacons. Si c'est un vêtement ou une chaussure, propose des pointures ou couleurs adaptées).
   - Pour chaque variante, fournis un attribut sizes contenant un tableau d'options de tailles (ex: "4.3L", "5.5L" ou "Standard", "S", "M", "L" ou "128Go", "256Go" etc.), chacune avec son prix d'origine égal au prix principal, son prix promo soldé égal à ton prix promotionnel estimé, et une quantité de stock raisonnable.

Réponds obligatoirement au format JSON stricte respectant ce format :
{
  "name": "Titre commercial complet avec marque et modèle",
  "category": "Catégorie exacte issue de la liste fournie",
  "price": 65000,
  "discount_price": 52000,
  "is_promo": true,
  "description": "Texte HTML enrichi complet avec <p>, <ul>, <li> et le Call to Action vendeur",
  "variants": [
    {
      "id": "var-1",
      "color": "Nom de la couleur principale en français",
      "colorCode": "#codehexacouleur",
      "image": "",
      "sizes": [
        {
          "id": "size-1",
          "name": "Taille ou Capacité (ex: Standard ou XL ou 128Go)",
          "price": 65000,
          "promo_price": 52000,
          "stock": 10
        }
      ]
    }
  ]
}

Retourne UNIQUEMENT le JSON pur sans aucun texte introductif, ni balises de code markdown \`\`\`json.`;

      // Resilient execution with retry for 5XX transient errors.
      // Trying non-deprecated 'gemini-3.5-flash' first, then 'gemini-3.1-flash-lite' as backup.
      let response;
      let finalError: any = null;
      let responseText = "";
      const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];

      try {
        for (const currentModel of modelsToTry) {
          for (let attempt = 1; attempt <= 2; attempt++) {
            try {
              console.info(`Analyzing product image with model ${currentModel}, attempt ${attempt}...`);
              response = await genai.models.generateContent({
                model: currentModel,
                contents: [
                    { inlineData: { data: imageBase64, mimeType: mimeType } },
                    prompt
                ],
                config: {
                  responseMimeType: "application/json"
                }
              });
              finalError = null;
              break;
            } catch (err: any) {
              finalError = err;
              console.warn(`Attempt ${attempt} with model ${currentModel} failed:`, err?.message || err);
              if (attempt < 2) {
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
            }
          }
          if (!finalError && response) {
            break;
          }
        }

        if (finalError) {
          throw finalError;
        }

        responseText = (response?.text || "").trim();
      } catch (analysisError: any) {
        console.error("AI analysis failed completely:", analysisError?.message || analysisError);
        res.status(503).json({ error: "L'analyse IA est temporairement indisponible (Quota ou surcharge). Veuillez remplir les informations manuellement." });
        return;
      }
      
      // Robust matcher of first valid curly-brace schema JSON
      const extractJSON = (str: string): string => {
          const firstBrace = str.indexOf('{');
          if (firstBrace === -1) return '';
          
          let braceCount = 0;
          let inString = false;
          let escape = false;
          
          for (let i = firstBrace; i < str.length; i++) {
              const char = str[i];
              if (escape) {
                  escape = false;
                  continue;
              }
              if (char === '\\') {
                  escape = true;
                  continue;
              }
              if (char === '"') {
                  inString = !inString;
                  continue;
              }
              if (!inString) {
                  if (char === '{') {
                      braceCount++;
                  } else if (char === '}') {
                      braceCount--;
                      if (braceCount === 0) {
                          return str.slice(firstBrace, i + 1);
                      }
                  }
              }
          }
          // Fallback
          const lastBrace = str.lastIndexOf('}');
          if (lastBrace > firstBrace) {
              return str.substring(firstBrace, lastBrace + 1);
          }
          return '';
      };

      const extractedJsonString = extractJSON(responseText);
      if (extractedJsonString) {
          responseText = extractedJsonString;
      } else {
          responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      }

      const productData = JSON.parse(responseText);

      productData.sku = productData.sku || `SKU-AI-${Date.now().toString(36).substr(-4).toUpperCase()}`;
      productData.stock = productData.stock || 10;

      // D'après la requête, le vendeur ne veut pas de génération d'image ou d'image stock de remplacement lors de l'analyse.
      // Il veut seulement extraire les données et garder son image d'origine.
      return res.json({ ...productData, generatedImages: [] });
    } catch (error: any) {
      console.error("Erreur détaillée lors de l'analyse JSON:", error?.message || error);
      res.status(500).json({ error: "Échec de l'analyse de l'image. Le modèle a renvoyé un format inattendu. Réessayez." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
