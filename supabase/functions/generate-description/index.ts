import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

serve(async (req) => {
  const ALLOWED_ORIGINS = ['https://maliba.sn', 'https://www.maliba.sn', 'http://localhost:3000', 'http://localhost:5173'];
  const origin = req.headers.get('origin');
  const allowedOrigin = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];

  const corsHeaders = {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  };

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return new Response(JSON.stringify({ error: 'Non autorisé — Token JWT manquant' }), { 
      status: 401, 
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': allowedOrigin }
    });
  }

  try {
    const { name, category } = await req.json();
    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
    if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY not configured');

    const prompt = `Agis en tant qu'expert marketing pour la marketplace MALIBA au Sénégal. Génère une description riche en HTML pour le produit : "${name}" (Catégorie: ${category}). Inclus : Une accroche captivante, les avantages pour le client sénégalais, une liste à puces, et un mot sur la durabilité. Utilise un ton professionnel et chaleureux. Retourne UNIQUEMENT le code HTML (avec des balises h2, h3, p, ul, li) sans balises markdown.`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        }),
      }
    );

    const geminiData = await geminiResponse.json();
    const description = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Nettoyage markdown éventuel
    const cleanHTML = description.replace(/^```html\n?/, '').replace(/```$/, '').trim();

    return new Response(JSON.stringify({ description: cleanHTML }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
