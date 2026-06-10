/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Package, Search, Plus, Trash2, Edit3, Loader, CheckCircle, 
  ImageIcon, X, Save, Grid, List, DollarSign,
  Tag, Truck, ImagePlus, Palette, ChevronDown, 
  Zap, ToggleLeft, ToggleRight, ArrowRight, Layers, FileText,
  Download, Eye, ShoppingCart, CheckSquare, Square, UploadCloud, DownloadCloud, FileJson, Info, Check, Ban, Calendar, Layers3,
  AlertOctagon, Sparkles, Bold, Italic, List as ListIcon, Type, AlignLeft, Underline, Link as LinkIcon, Video, Code, MoreHorizontal, Heading,
  AlignCenter, AlignRight, Baseline, Maximize2, Minimize2, Move, Layout, Copy, ExternalLink, Settings, Filter
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { EmptyState } from './components/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { StatusBadge } from '../../components/VendorUI';
import { Category } from '../../types';
import DOMPurify from 'dompurify';
import { ProductCard } from './components/ProductCard';
import { ProductAnalytics } from './components/ProductAnalytics';
import { validateImage, compressAndConvertToWebP, generateAllSizesAndWebP } from '../../utils/imageHelper';
import AIProductModal from './components/AIProductModal';

// Helper to sanitize HTML content safely
const getSanitized = (el: HTMLDivElement | null) =>
    DOMPurify.sanitize(el?.innerHTML || '');

const PAGE_SIZE = 15;

// Premium Custom Toast Trigger
const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    const el = document.createElement('div');
    const isError = type === 'error';
    el.className = `fixed bottom-6 right-6 z-[9999] p-4 rounded-2xl text-xs font-black uppercase tracking-wider shadow-2xl flex items-center gap-3 border transition-all duration-300 animate-slide-in-up ${
        isError 
            ? 'bg-rose-500 border-rose-600 text-white shadow-rose-500/20' 
            : 'bg-emerald-500 border-emerald-600 text-white shadow-emerald-500/20'
    }`;
    el.innerHTML = `
        <span class="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
        <span>${msg}</span>
    `;
    document.body.appendChild(el);
    setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        setTimeout(() => el.remove(), 400);
    }, 3500);
};

// Helper to convert file to base64 on Supabase upload failure/fallback
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
};

// Cache mapping generated ObjectURLs to actual File objects for high-reliability base64 fallback conversion without fetch
const blobToFileCache = new Map<string, File>();

const createAndCacheObjectURL = (file: File): string => {
    const url = URL.createObjectURL(file);
    blobToFileCache.set(url, file);
    return url;
};

// Clean and normalize categories to match public.products and public.shops check constraints
const cleanCategoryForConstraint = (cat: string): string => {
    if (!cat) return 'Autres';
    const trimmed = cat.trim();
    const lower = trimmed.toLowerCase();
    
    if (lower.includes('mode') || lower.includes('vêtement') || lower.includes('vetement') || lower.includes('clothing') || lower.includes('wear')) {
        return 'Mode & Vêtements';
    }
    if (lower.includes('téléphone') || lower.includes('telephone') || lower.includes('tablette') || lower.includes('phone') || lower.includes('mobile')) {
        return 'Téléphones & Tablettes';
    }
    if (lower.includes('informatique') || lower.includes('bureau') || lower.includes('ordinateur') || lower.includes('laptop') || lower.includes('computer')) {
        return 'Informatique & Bureau';
    }
    if (lower.includes('electroménager') || lower.includes('électroménager') || lower.includes('electromenager') || lower.includes('électromenager') || lower.includes('appliance')) {
        return 'Electroménager';
    }
    if (lower.includes('maison') || lower.includes('déco') || lower.includes('deco') || lower.includes('meuble') || lower.includes('home') || lower.includes('furniture')) {
        return 'Maison & Déco';
    }
    if (lower.includes('beauté') || lower.includes('beaute') || lower.includes('santé') || lower.includes('sante') || lower.includes('parfum') || lower.includes('cosmétique') || lower.includes('beauty') || lower.includes('health') || lower.includes('care')) {
        return 'Beauté & Santé';
    }
    if (lower.includes('food') || lower.includes('grocery') || lower.includes('alimentation') || lower.includes('boisson')) {
        return 'Alimentation & Boissons';
    }
    if (lower.includes('bébé') || lower.includes('bebe') || lower.includes('jouet') || lower.includes('toy') || lower.includes('baby') || lower.includes('kid')) {
        return 'Bébé & Jouets';
    }
    if (lower.includes('sport') || lower.includes('loisir') || lower.includes('fitness') || lower.includes('gym')) {
        return 'Sports & Loisirs';
    }
    if (lower.includes('auto') || lower.includes('moto') || lower.includes('car') || lower.includes('motor') || lower.includes('véhicule')) {
        return 'Auto & Moto';
    }
    if (lower.includes('bricolage') || lower.includes('jardin') || lower.includes('gardening') || lower.includes('tool')) {
        return 'Bricolage & Jardin';
    }
    if (lower.includes('montre') || lower.includes('bijoux') || lower.includes('bijou') || lower.includes('watch') || lower.includes('jewelry')) {
        return 'Montres & Bijoux';
    }
    if (lower.includes('livre') || lower.includes('papeterie') || lower.includes('book') || lower.includes('stationery')) {
        return 'Livres & Papeterie';
    }

    const ALLOWED = [
        'Mode & Vêtements', 'Téléphones & Tablettes', 'Informatique & Bureau',
        'Electroménager', 'Maison & Déco', 'Beauté & Santé', 'Alimentation & Boissons',
        'Bébé & Jouets', 'Sports & Loisirs', 'Auto & Moto', 'Bricolage & Jardin',
        'Montres & Bijoux', 'Livres & Papeterie', 'Autres'
    ];
    
    const matched = ALLOWED.find(c => c.toLowerCase() === lower);
    if (matched) return matched;

    return 'Autres';
};

export const VendorProducts: React.FC = () => {
    const { user } = useAuth();
    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [shopId, setShopId] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [showModal, setShowModal] = useState(false);
    const [showImportModal, setShowImportModal] = useState(false);
    const [showAIModal, setShowAIModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'general' | 'price' | 'variants' | 'media' | 'shipping'>('general');
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [idsToDelete, setIdsToDelete] = useState<string[]>([]);
    const [deleting, setDeleting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterStock, setFilterStock] = useState('all');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [saving, setSaving] = useState(false);
    const [bulkLoading, setBulkLoading] = useState(false);
    const [aiGenerating, setAiGenerating] = useState(false);
    const [importing, setImporting] = useState(false);
    const [mediaUploading, setMediaUploading] = useState(false);

    // Advanced filtering state
    const [sortBy, setSortBy] = useState<'created_at' | 'price_asc' | 'price_desc' | 'stock' | 'sales'>('created_at');

    useEffect(() => {
        const fetchCategories = async () => {
          try {
            const { data, error } = await supabase
              .from('categories')
              .select('*')
              .eq('status', 'Active')
              .order('name', { ascending: true });
            
            if (error) throw error;
            if (data) setCategories(data as Category[]);
          } catch (err) {
            console.error("Error fetching categories:", err);
          }
        };
        fetchCategories();
    }, []);

    const mainImageRef = useRef<HTMLInputElement>(null);
    const galleryInputRef = useRef<HTMLInputElement>(null);
    const importInputRef = useRef<HTMLInputElement>(null);
    
    // Editor Refs & State
    const editorRef = useRef<HTMLDivElement>(null);
    const descriptionFileRef = useRef<HTMLInputElement>(null); 
    const colorInputRef = useRef<HTMLInputElement>(null); 
    const savedRange = useRef<Range | null>(null); 
    const [isHtmlView, setIsHtmlView] = useState(false);
    const [blockType, setBlockType] = useState('p'); 
    
    // --- ADVANCED MEDIA HANDLING STATE ---
    const [selectedMedia, setSelectedMedia] = useState<HTMLElement | null>(null);
    const [mediaOverlay, setMediaOverlay] = useState<{top: number, left: number, width: number, height: number} | null>(null);
    const isResizingRef = useRef(false);
    const resizeStartRef = useRef<{x: number, width: number} | null>(null);

    const initialFormState = { 
        name: '', sku: '', price: '', cost_price: 0, discount_price: 0, is_promo: false,
        sale_start: '', sale_end: '',
        stock: 1, category: '', description: '', status: 'active', image: '', images: [] as string[], 
        weight: '0.5', dimensions: '', variants: [] as any[] 
    };
    const [formData, setFormData] = useState<any>(initialFormState);

    const [totalCount, setTotalCount] = useState(0);

    const fetchProducts = async (p: number = page) => {
        if (!user) return;
        setLoading(true);
        try {
            let { data: shopRes } = await supabase.from('shops').select('id').eq('owner_id', user.id).maybeSingle();
            
            if (!shopRes) {
                // Try to find any shop owned by this vendor
                const { data: anyShop } = await supabase.from('shops').select('id').eq('owner_id', user.id).limit(1);
                if (anyShop && anyShop.length > 0) {
                    shopRes = anyShop[0];
                } else {
                    // Create a default shop for this vendor so they are never blocked from listing/saving products!
                    const { data: newShop } = await supabase
                        .from('shops')
                        .insert([{
                            owner_id: user.id,
                            name: `Boutique de ${user.email?.split('@')[0] || 'Vendeur'}`,
                            description: 'Ma boutique e-commerce',
                            category: 'Autres',
                            setup_complete: true,
                            status: 'active'
                        }])
                        .select('id')
                        .maybeSingle();
                    if (newShop) {
                        shopRes = newShop;
                    }
                }
            }

            if (shopRes) {
                setShopId(shopRes.id);
                const { data: prodList, count } = await supabase
                    .from('products')
                    .select('*', { count: 'exact' })
                    .eq('shop_id', shopRes.id)
                    .order('created_at', { ascending: false })
                    .range(p * PAGE_SIZE, (p + 1) * PAGE_SIZE - 1);
                
                if (count !== null) setTotalCount(count);
                
                if (prodList) {
                    setProducts(prodList.map((prod:any) => ({
                        ...prod,
                        variants: typeof prod.variants === 'string' ? JSON.parse(prod.variants) : (Array.isArray(prod.variants) ? prod.variants : []),
                        images: Array.isArray(prod.images) ? prod.images : []
                    })));
                }
            }
        } catch (e) { 
            console.error("Fetch products error:", e); 
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => {
        setProducts([]);
        setShopId(null);
        if (user) fetchProducts(page);
    }, [user, page]);

    const totalArticles = totalCount;
    const estimatedStockValue = products.reduce((acc, p) => acc + (Number(p.price) * Number(p.stock || 0)), 0);
    const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= 5).length;
    const outOfStockCount = products.filter(p => p.stock <= 0).length;

    const handleSave = async () => {
        if (!user) {
            showToast("Impossible d'enregistrer : Utilisateur non connecté.", 'error');
            return;
        }

        setSaving(true);
        try {
            // Validate product name
            if (!formData.name || String(formData.name).trim() === '') {
                showToast("Le nom du produit est requis.", 'error');
                setActiveTab('general');
                setSaving(false);
                return;
            }

            // Validate price
            const cleanPrice = parseFloat(String(formData.price)) || 0;
            if (cleanPrice <= 0) { 
                showToast('Prix requis (doit être supérieur à 0)', 'error'); 
                setActiveTab('price');
                setSaving(false); 
                return; 
            }

            // Validate category
            if (!formData.category || String(formData.category).trim() === '') {
                showToast("Veuillez sélectionner une catégorie.", 'error');
                setActiveTab('general');
                setSaving(false);
                return;
            }

            // High-resilient dynamic shopId recovery fallback
            let currentShopId = shopId;
            if (!currentShopId) {
                const { data: shopRes } = await supabase.from('shops').select('id').eq('owner_id', user.id).maybeSingle();
                if (shopRes) {
                    currentShopId = shopRes.id;
                    setShopId(shopRes.id);
                } else {
                    // Create a default shop so that the user is NEVER blocked from saving products
                    const { data: newShop } = await supabase
                        .from('shops')
                        .insert([{
                            owner_id: user.id,
                            name: `Boutique de ${user.email?.split('@')[0] || 'Vendeur'}`,
                            description: 'Ma boutique e-commerce',
                            category: 'Autres',
                            setup_complete: true,
                            status: 'active'
                        }])
                        .select('id')
                        .maybeSingle();
                    if (newShop) {
                        currentShopId = newShop.id;
                        setShopId(newShop.id);
                    }
                }
            }

            if (!currentShopId) {
                showToast("Impossible de résoudre ou de créer une boutique pour ce compte. Veuillez recharger la page.", 'error');
                setSaving(false);
                return;
            }

            let finalDescription = formData.description;
            if (!isHtmlView && editorRef.current) {
                finalDescription = getSanitized(editorRef.current);
            }
            finalDescription = DOMPurify.sanitize(finalDescription);

            // Resilient Local Blob conversion helper
            const convertBlobToBase64 = async (urlStr: string): Promise<string> => {
                if (!urlStr || !urlStr.startsWith('blob:')) return urlStr;
                
                // First try to retrieve the original File object from high-reliability cache
                const cachedFile = blobToFileCache.get(urlStr);
                if (cachedFile) {
                    try {
                        return await fileToBase64(cachedFile);
                    } catch (err) {
                        console.error("Failed to convert cached file to base64:", err);
                    }
                }

                try {
                    const res = await fetch(urlStr);
                    const b = await res.blob();
                    return await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result as string);
                        reader.onerror = reject;
                        reader.readAsDataURL(b);
                    });
                } catch (err) {
                    console.error("Failed to convert blob image to base64:", err);
                    return urlStr;
                }
            };

            let finalImage = formData.image;
            if (finalImage?.startsWith('blob:')) {
                showToast("Finalisation de l'image principale...", 'info');
                finalImage = await convertBlobToBase64(finalImage);
            }

            let finalImages = [...(formData.images || [])];
            for (let i = 0; i < finalImages.length; i++) {
                if (finalImages[i]?.startsWith('blob:')) {
                    finalImages[i] = await convertBlobToBase64(finalImages[i]);
                }
            }

            let finalVariants = JSON.parse(JSON.stringify(formData.variants || []));
            for (let v of finalVariants) {
                if (v.image?.startsWith('blob:')) {
                    v.image = await convertBlobToBase64(v.image);
                }
            }

            const cleanStock = parseInt(String(formData.stock)) || 0;
            
            // Critical: Ensure no empty strings are inserted into Postgres TIMESTAMP columns
            const cleanSaleStart = (formData.is_promo && formData.sale_start && String(formData.sale_start).trim() !== '') 
                ? formData.sale_start 
                : null;
            const cleanSaleEnd = (formData.is_promo && formData.sale_end && String(formData.sale_end).trim() !== '') 
                ? formData.sale_end 
                : null;

            const payload: any = { 
                shop_id: currentShopId, vendor_id: user.id, name: formData.name, sku: formData.sku || `SKU-${Date.now()}`,
                price: cleanPrice, stock: cleanStock, category: cleanCategoryForConstraint(formData.category), description: finalDescription, status: formData.status, 
                image: finalImage, images: finalImages, variants: finalVariants, 
                cost_price: parseFloat(String(formData.cost_price)) || 0,
                is_promo: !!formData.is_promo,
                discount_price: formData.is_promo ? (parseFloat(String(formData.discount_price)) || 0) : null,
                sale_start: cleanSaleStart,
                sale_end: cleanSaleEnd,
                weight: parseFloat(String(formData.weight)) || 0,
                dimensions: formData.dimensions || '',
                updated_at: new Date().toISOString() 
            };
            
            if (editingId) { 
                const { error } = await supabase.from('products').update(payload).eq('id', editingId); 
                if (error) throw error;
                showToast('Produit enregistré avec succès !');
            } else { 
                payload.views = 0;
                payload.sales = 0;
                payload.rating = 0;
                payload.reviews_count = 0;
                const { error } = await supabase.from('products').insert([{ ...payload, shop_id: currentShopId, vendor_id: user.id }]); 
                if (error) throw error;
                showToast('Nouveau produit créé avec succès !');
            }
            setShowModal(false); 
            await fetchProducts();
        } catch (e: any) { 
            showToast("Erreur lors de la sauvegarde : " + e.message, 'error'); 
        } finally { 
            setSaving(false); 
        }
    };

    const handleAISuccess = async (aiData: any, file: File) => {
        const previewUrl = createAndCacheObjectURL(file);
        
        const dataURLtoFile = (dataurl: string, filename: string) => {
            const arr = dataurl.split(',');
            const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
            const bstr = atob(arr[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            while (n--) {
                u8arr[n] = bstr.charCodeAt(n);
            }
            return new File([u8arr], filename, { type: mime });
        };

        const aiGalleryImages = aiData.generatedImages || [];
        
        const prefilled = { 
            ...initialFormState,
            name: aiData.name || '',
            price: aiData.price !== undefined && aiData.price !== null ? String(aiData.price) : '',
            discount_price: aiData.discount_price !== undefined && aiData.discount_price !== null ? String(aiData.discount_price) : '',
            is_promo: aiData.is_promo !== undefined ? Boolean(aiData.is_promo) : false,
            description: aiData.description || '',
            category: aiData.category || '',
            sku: aiData.sku || `SKU-AI-${Date.now().toString(36).substr(-4).toUpperCase()}`,
            stock: aiData.stock || 1,
            variants: aiData.variants || [],
            image: previewUrl,
            images: aiGalleryImages
        };
        
        setEditingId(null);
        setFormData(prefilled);
        setShowModal(true);

        try {
            const uploadMainPromise = uploadToSupabase(file).then(async url => {
                if (url) {
                    setFormData((prev: any) => {
                        if (prev.image === previewUrl) {
                            return { ...prev, image: url };
                        }
                        return prev;
                    });
                } else {
                    try {
                        const b64 = await fileToBase64(file);
                        setFormData((prev: any) => {
                            if (prev.image === previewUrl) {
                                return { ...prev, image: b64 };
                            }
                            return prev;
                        });
                    } catch (b64Err) {
                        console.error("Failed to convert main image file to base64 fallback:", b64Err);
                    }
                }
            });

            const uploadGalleryPromise = Promise.all(
                aiGalleryImages.map(async (base64Str: string, index: number) => {
                    try {
                        const generatedFile = dataURLtoFile(base64Str, `ai-gallery-${index}-${Date.now()}.png`);
                        const url = await uploadToSupabase(generatedFile);
                        return { base64Str, url };
                    } catch (err) {
                        console.error("Erreur de téléversement d'image secondaire:", err);
                        return null;
                    }
                })
            ).then(results => {
                const validResults = results.filter((r): r is { base64Str: string, url: string } => r !== null);
                if (validResults.length > 0) {
                    setFormData((prev: any) => {
                        const updatedImages = (prev.images || []).map((img: string) => {
                            const match = validResults.find(r => r.base64Str === img);
                            return match ? match.url : img;
                        });
                        return { ...prev, images: updatedImages };
                    });
                }
            });

            await Promise.all([uploadMainPromise, uploadGalleryPromise]);
        } catch (err) {
            console.error("Erreur lors du téléversement de l'image issue de l'IA:", err);
        }
    };

    const handleDuplicateProduct = async (product: any, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!shopId || !user) return;
        setLoading(true);
        try {
            const payload = {
                shop_id: shopId,
                vendor_id: user.id,
                name: `${product.name} - COPIE`,
                sku: `${product.sku || 'SKU'}-${Date.now().toString(36).substr(-4).toUpperCase()}`,
                price: product.price,
                stock: product.stock,
                category: cleanCategoryForConstraint(product.category),
                description: product.description,
                status: 'draft', 
                image: product.image,
                images: product.images,
                variants: product.variants,
                cost_price: product.cost_price,
                is_promo: product.is_promo,
                discount_price: product.discount_price,
                sale_start: product.sale_start,
                sale_end: product.sale_end,
                weight: product.weight,
                dimensions: product.dimensions,
                views: 0,
                sales: 0,
                rating: 0,
                reviews_count: 0,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            const { error } = await supabase.from('products').insert([payload]);
            if (error) throw error;
            showToast("Produit dupliqué avec succès !");
            await fetchProducts(page);
        } catch (err: any) {
            showToast("Erreur lors de la duplication : " + err.message, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleImportCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !shopId || !user) return;
        setImporting(true);
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const text = event.target?.result as string;
                const isJson = file.name.endsWith('.json') || text.trimStart().startsWith('{');
                if (isJson) {
                    const parsed = JSON.parse(text);
                    const rawProducts = parsed.products || (Array.isArray(parsed) ? parsed : [parsed]);
                    if (rawProducts.length === 0) { 
                        showToast('Aucun produit dans le fichier JSON.', 'error'); 
                        setImporting(false); 
                        setShowImportModal(false); 
                        return; 
                    }
                    const productsToInsert = rawProducts.map((p: any) => ({
                        shop_id: shopId,
                        vendor_id: user.id,
                        name: p.name || 'Produit sans nom',
                        sku: p.sku || null,
                        price: parseFloat(p.price) || 0,
                        cost_price: parseFloat(p.cost_price) || null,
                        discount_price: parseFloat(p.discount_price) || null,
                        is_promo: Boolean(p.is_promo),
                        sale_start: p.sale_start || null,
                        sale_end: p.sale_end || null,
                        stock: parseInt(p.stock) || 0,
                        category: cleanCategoryForConstraint(p.category),
                        description: p.description || null,
                        status: p.status || 'active',
                        image: p.image || null,
                        images: Array.isArray(p.images) ? p.images : [],
                        variants: Array.isArray(p.variants) ? p.variants : [],
                        weight: parseFloat(p.weight) || null,
                        dimensions: p.dimensions || null,
                        views: 0,
                        sales: 0,
                        rating: 0,
                        reviews_count: 0
                    }));
                    const { error } = await supabase.from('products').insert(productsToInsert);
                    if (error) throw error;
                    showToast('Import réussi de ' + productsToInsert.length + ' produit(s) !');
                    fetchProducts();
                } else {
                    const csvLines = text.split('\n');
                    if (csvLines.length < 2) { 
                        showToast('Fichier CSV vide ou invalide.', 'error'); 
                        setImporting(false); 
                        setShowImportModal(false); 
                        return; 
                    }
                    const headers = csvLines[0].toLowerCase().split(',').map((h: string) => h.trim().replace(/"/g, ''));
                    const missingCols = ['name','price','stock'].filter(r => !headers.includes(r));
                    if (missingCols.length > 0) { 
                        showToast('Colonnes manquantes : ' + missingCols.join(', '), 'error'); 
                        setImporting(false); 
                        setShowImportModal(false); 
                        return; 
                    }
                    const productsToInsert: any[] = [];
                    for (let i = 1; i < csvLines.length; i++) {
                        const row = csvLines[i].split(',');
                        if (row.length < 3) continue;
                        const getCol = (col: string) => { 
                            const idx = headers.indexOf(col); 
                            return idx >= 0 ? row[idx]?.replace(/"/g, '').trim() : ''; 
                        };
                        const rowName = getCol('name');
                        if (!rowName) continue;
                        productsToInsert.push({
                            shop_id: shopId, vendor_id: user.id,
                            name: rowName, sku: getCol('sku') || null,
                            price: parseFloat(getCol('price') || '0') || 0,
                            stock: parseInt(getCol('stock') || '0') || 0,
                            category: cleanCategoryForConstraint(getCol('category')),
                            description: getCol('description') || null,
                            status: getCol('status') || 'active',
                            image: getCol('image') || null,
                            images: [], variants: [],
                            views: 0, sales: 0, rating: 0, reviews_count: 0
                        });
                    }
                    if (productsToInsert.length === 0) { 
                        showToast('Aucun produit valide trouvé dans le CSV.', 'error'); 
                        setImporting(false); 
                        setShowImportModal(false); 
                        return; 
                    }
                    const { error } = await supabase.from('products').insert(productsToInsert);
                    if (error) throw error;
                    showToast('Import CSV réussi de ' + productsToInsert.length + ' produit(s) !');
                    fetchProducts();
                }
            } catch (err: any) { 
                showToast('Erreur lors de l\'importation : ' + err.message, 'error'); 
            } finally { 
                setImporting(false); 
                setShowImportModal(false); 
                if (importInputRef.current) importInputRef.current.value = ''; 
            }
        };
        reader.readAsText(file);
    };

    const handleExport = (ids?: string[], format: 'json' | 'csv' = 'json') => {
        const targetList = ids ? products.filter(p => ids.includes(p.id)) : products;
        if (targetList.length === 0) return showToast('Aucun produit à exporter.', 'error');
        
        const exportData = targetList.map(p => ({
            name: p.name, sku: p.sku || '',
            price: p.price, cost_price: p.cost_price || 0,
            discount_price: p.discount_price || 0, is_promo: p.is_promo || false,
            sale_start: p.sale_start || '', sale_end: p.sale_end || '',
            stock: p.stock, category: p.category || 'Autres',
            description: p.description || '', status: p.status || 'active',
            image: p.image || '',
            images: Array.isArray(p.images) ? p.images.join(';') : '',
            weight: p.weight || 0, dimensions: p.dimensions || '',
        }));

        if (format === 'csv') {
            const headers = Object.keys(exportData[0]).join(',');
            const rows = exportData.map(row => 
                Object.values(row).map(val => 
                    typeof val === 'string' ? `"${val.replace(/"/g, '""').replace(/\n/g, ' ')}"` : val
                ).join(',')
            ).join('\n');
            const blob = new Blob([`${headers}\n${rows}`], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `catalogue_maliba_${Date.now()}.csv`;
            document.body.appendChild(link); link.click();
            document.body.removeChild(link); URL.revokeObjectURL(url);
        } else {
            const json = JSON.stringify({ maliba_export_version: '2.0', exported_at: new Date().toISOString(), products_count: exportData.length, products: exportData }, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'catalogue_maliba_' + Date.now() + '.json';
            document.body.appendChild(link); link.click();
            document.body.removeChild(link); URL.revokeObjectURL(url);
        }
    };

    const filteredAndSortedProducts = useMemo(() => {
        let list = (products || []).filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
            const matchesCategory = filterCategory === 'all' || p.category === filterCategory;
            let matchesStock = true;
            if (filterStock === 'out') matchesStock = p.stock <= 0;
            else if (filterStock === 'low') matchesStock = p.stock > 0 && p.stock <= 5;
            else if (filterStock === 'in') matchesStock = p.stock > 5;
            
            const price = Number(p.price);
            const matchesMinPrice = minPrice === '' || price >= Number(minPrice);
            const matchesMaxPrice = maxPrice === '' || price <= Number(maxPrice);
            return matchesSearch && matchesStatus && matchesCategory && matchesStock && matchesMinPrice && matchesMaxPrice;
        });

        // Advanced sorting implementation
        if (sortBy === 'price_asc') {
            list.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price_desc') {
            list.sort((a, b) => b.price - a.price);
        } else if (sortBy === 'stock') {
            list.sort((a, b) => a.stock - b.stock);
        } else if (sortBy === 'sales') {
            list.sort((a, b) => (b.sales || 0) - (a.sales || 0));
        } else {
            list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }

        return list;
    }, [products, searchTerm, filterStatus, filterCategory, filterStock, minPrice, maxPrice, sortBy]);

    const toggleSelect = (id: string, e?: React.MouseEvent) => {
        if(e) e.stopPropagation();
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === filteredAndSortedProducts.length && filteredAndSortedProducts.length > 0) setSelectedIds([]);
        else setSelectedIds(filteredAndSortedProducts.map(p => p.id));
    };

    const handleBulkStatus = async (newStatus: string) => {
        if (selectedIds.length === 0) return;
        setBulkLoading(true);
        try {
            const { error } = await supabase.from('products').update({ status: newStatus }).in('id', selectedIds);
            if (error) throw error;
            setProducts(prev => prev.map(p => selectedIds.includes(p.id) ? { ...p, status: newStatus } : p));
            showToast(`Statut des produits sélectionnés mis à jour (${newStatus === 'active' ? 'ACTIF' : 'BROUILLON'})`);
            setSelectedIds([]);
        } catch (e: any) { 
            showToast("Erreur lors de la mise à jour : " + e.message, 'error'); 
        } finally { 
            setBulkLoading(false); 
        }
    };

    const handleEditProduct = (p: any) => { 
        if (selectedIds.length > 0) return; 
        setEditingId(p.id); 
        setFormData({ ...p }); 
        setActiveTab('general'); 
        setShowModal(true); 
    };

    const getPathFromUrl = (url: string): string | null => {
        if (!url || !url.includes('/object/public/products/')) return null;
        const parts = url.split('/object/public/products/');
        if (parts.length < 2) return null;
        return decodeURIComponent(parts[1]);
    };

    const confirmDelete = async () => {
        setDeleting(true);
        try {
            // Get URLs from local state of products being deleted
            const productsToDelete = products.filter(p => idsToDelete.includes(p.id));
            const urlsToDelete: string[] = [];
            productsToDelete.forEach(p => {
                if (p.image) urlsToDelete.push(p.image);
                if (Array.isArray(p.images)) {
                    urlsToDelete.push(...p.images);
                } else if (typeof p.images === 'string' && p.images) {
                    const parsed = p.images.split(';').filter(Boolean);
                    urlsToDelete.push(...parsed);
                }
            });

            // Delete product records from table
            const { error } = await supabase.from('products').delete().in('id', idsToDelete);
            if (error) throw error;

            // Delete associated files from Supabase Storage asynchronously
            const storagePaths: string[] = [];
            urlsToDelete.forEach(url => {
                const path = getPathFromUrl(url);
                if (path) {
                    storagePaths.push(path);
                    if (path.endsWith('.webp')) {
                        storagePaths.push(path.replace('.webp', '_medium.webp'));
                        storagePaths.push(path.replace('.webp', '_thumbnail.webp'));
                    }
                }
            });

            if (storagePaths.length > 0) {
                supabase.storage.from('products').remove(storagePaths).catch(err => {
                    console.error("Erreur lors du nettoyage des images orphelines:", err);
                });
            }

            setProducts(prev => prev.filter(p => !idsToDelete.includes(p.id)));
            setSelectedIds(prev => prev.filter(id => !idsToDelete.includes(id)));
            showToast("Produit(s) supprimé(s) défintivement.");
            setShowDeleteModal(false);
        } catch (e: any) { 
            showToast("Erreur lors de la suppression : " + e.message, 'error'); 
        } finally { 
            setDeleting(false); 
        }
    };

    const uploadToSupabase = async (file: File) => {
        const { isValid, error } = validateImage(file);
        if (!isValid) { 
            showToast(error || 'Fichier invalide.', 'error'); 
            return null; 
        }
        try {
            const uuid = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'prod-' + Math.random().toString(36).substring(2, 11) + '-' + Date.now().toString(36);
            
            // For images other than GIF, generate three sized files inside generateAllSizesAndWebP
            const { original, medium, thumbnail } = await generateAllSizesAndWebP(file);

            const baseName = `${user?.id}/product-${uuid}`;
            const originalPath = `${baseName}.webp`;
            const mediumPath = `${baseName}_medium.webp`;
            const thumbnailPath = `${baseName}_thumbnail.webp`;

            // If GIF, we just upload the single file to keep things clean. Otherwise upload all three sizes
            if (file.type === 'image/gif') {
                const { error: uploadError } = await supabase.storage.from('products').upload(filePathForUpload(originalPath), file);
                if (uploadError) throw uploadError;
            } else {
                // Upload original, medium and thumbnail concurrently for high speeds
                const [origRes, medRes, thumbRes] = await Promise.all([
                    supabase.storage.from('products').upload(filePathForUpload(originalPath), original),
                    supabase.storage.from('products').upload(filePathForUpload(mediumPath), medium),
                    supabase.storage.from('products').upload(filePathForUpload(thumbnailPath), thumbnail)
                ]);

                if (origRes.error) throw origRes.error;
                if (medRes.error) throw medRes.error;
                if (thumbRes.error) throw thumbRes.error;
            }

            const { data } = supabase.storage.from('products').getPublicUrl(originalPath);
            return data.publicUrl;
        } catch (error: any) { 
            console.error("Product upload error:", error);
            showToast("Erreur upload: " + (error.message || "Veuillez réessayer."), 'error');
            return null; 
        }
    };

    // Helper function to resolve upload path
    const filePathForUpload = (name: string) => name;

    const duplicateVariant = (variant: any) => {
        const newVariant = { 
            ...variant, 
            id: `id-${Math.random().toString(36).substr(2, 9)}`,
            sizes: (variant.sizes || []).map((s: any) => ({ ...s, id: `id-${Math.random().toString(36).substr(2, 9)}` }))
        };
        setFormData({ ...formData, variants: [...(formData.variants || []), newVariant] });
    };

    useEffect(() => {
        if (editorRef.current && activeTab === 'general' && !isHtmlView) {
            const sanitizedContent = DOMPurify.sanitize(formData.description || '');
            if (getSanitized(editorRef.current) !== sanitizedContent) {
                editorRef.current.innerHTML = sanitizedContent;
            }
        }
    }, [activeTab, showModal, isHtmlView]);

    const generateAIDescription = async () => {
        if (!formData.name) return showToast("Saisissez le nom du produit d'abord.", 'error');
        setAiGenerating(true);
        try {
            let existingMediaHtml = '';
            if (editorRef.current) {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = getSanitized(editorRef.current);
                const mediaNodes = tempDiv.querySelectorAll('img, video, iframe');
                mediaNodes.forEach(node => {
                    existingMediaHtml += `<div style="margin: 10px 0;">${node.outerHTML}</div>`;
                });
            }

            const { data: { session } } = await supabase.auth.getSession();
            const token = session?.access_token;

            const res = await fetch('/api/generate-description', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ name: formData.name, category: formData.category })
            });
            const responseData = await res.json();
            if (!res.ok) throw new Error(responseData.error || 'Erreur IA');
            let text = responseData.description || '';
            // Make absolutely sure we don't inject raw markdown artifacts 
            text = text.replace(/```html\n?/g, '').replace(/```\n?/g, '');
            
            if (existingMediaHtml) {
                text = text + `<br/><hr/><h3 style="margin-top:20px;">Galerie Visuelle</h3>${existingMediaHtml}`;
            }

            const cleanText = DOMPurify.sanitize(text);

            setFormData((prev: any) => ({ ...prev, description: cleanText }));
            if (editorRef.current) editorRef.current.innerHTML = cleanText;
            showToast("Description enrichie par l'IA !");
        } catch (e: any) { 
            showToast("Erreur IA : " + e.message, 'error'); 
        } finally { 
            setAiGenerating(false); 
        }
    };

    const saveSelection = () => {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            savedRange.current = selection.getRangeAt(0);
        }
    };

    const restoreSelection = () => {
        const selection = window.getSelection();
        if (selection && savedRange.current) {
            selection.removeAllRanges();
            selection.addRange(savedRange.current);
        }
    };

    const executeCommand = (command: string, value: string | undefined = undefined) => {
        document.execCommand(command, false, value);
        if (editorRef.current) {
            setFormData({ ...formData, description: getSanitized(editorRef.current) });
        }
        editorRef.current?.focus();
    };

    const updateOverlayPosition = () => {
        if (selectedMedia && editorRef.current) {
            const editorRect = editorRef.current.getBoundingClientRect();
            const mediaRect = selectedMedia.getBoundingClientRect();
            setMediaOverlay({
                top: mediaRect.top - editorRect.top + editorRef.current.scrollTop,
                left: mediaRect.left - editorRect.left + editorRef.current.scrollLeft,
                width: mediaRect.width,
                height: mediaRect.height
            });
        }
    };

    useEffect(() => {
        if (selectedMedia) {
            window.addEventListener('resize', updateOverlayPosition);
            editorRef.current?.addEventListener('scroll', updateOverlayPosition);
            updateOverlayPosition();
        }
        return () => {
            window.removeEventListener('resize', updateOverlayPosition);
            editorRef.current?.removeEventListener('scroll', updateOverlayPosition);
        };
    }, [selectedMedia]);

    const handleEditorClick = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.tagName === 'IMG' || target.tagName === 'VIDEO') {
            e.stopPropagation();
            setSelectedMedia(target);
        } else {
            setSelectedMedia(null);
            setMediaOverlay(null);
        }
    };

    const handleResizeStart = (e: React.MouseEvent) => {
        if (!selectedMedia) return;
        e.preventDefault();
        e.stopPropagation();
        isResizingRef.current = true;
        resizeStartRef.current = {
            x: e.clientX,
            width: selectedMedia.offsetWidth
        };
        document.addEventListener('mousemove', handleResizeMove);
        document.addEventListener('mouseup', handleResizeEnd);
    };

    const handleResizeMove = (e: MouseEvent) => {
        if (!isResizingRef.current || !selectedMedia || !resizeStartRef.current) return;
        const deltaX = e.clientX - resizeStartRef.current.x;
        const newWidth = Math.max(50, resizeStartRef.current.width + deltaX); 
        selectedMedia.style.width = `${newWidth}px`;
        selectedMedia.style.maxWidth = '100%';
        selectedMedia.style.height = 'auto';
        selectedMedia.style.height = 'auto';
        updateOverlayPosition();
    };

    const handleResizeEnd = () => {
        isResizingRef.current = false;
        resizeStartRef.current = null;
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
        if (editorRef.current) setFormData((prev: any) => ({ ...prev, description: getSanitized(editorRef.current) }));
    };

    const updateMediaStyle = (styleProp: string, value: string) => {
        if (selectedMedia) {
            selectedMedia.style.setProperty(styleProp, value);
            if (styleProp === 'float') {
                if (value === 'none') {
                    selectedMedia.style.display = 'block';
                    selectedMedia.style.margin = '10px auto';
                    selectedMedia.style.float = 'none';
                } else if (value === 'left') {
                    selectedMedia.style.display = 'inline-block';
                    selectedMedia.style.margin = '0 15px 15px 0';
                    selectedMedia.style.float = 'left';
                } else if (value === 'right') {
                    selectedMedia.style.display = 'inline-block';
                    selectedMedia.style.margin = '0 0 15px 15px';
                    selectedMedia.style.float = 'right';
                }
            }
            updateOverlayPosition();
            if (editorRef.current) setFormData({ ...formData, description: getSanitized(editorRef.current) });
        }
    };

    const deleteSelectedMedia = () => {
        if (selectedMedia) {
            selectedMedia.remove();
            setSelectedMedia(null);
            setMediaOverlay(null);
            if (editorRef.current) setFormData({ ...formData, description: getSanitized(editorRef.current) });
        }
    };

    const handleBlockTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const type = e.target.value;
        setBlockType(type);
        executeCommand('formatBlock', `<${type}>`);
    };

    const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const color = e.target.value;
        restoreSelection();
        executeCommand('foreColor', color);
    };

    const triggerColorPicker = () => {
        saveSelection();
        colorInputRef.current?.click();
    };

    const handleLink = () => {
        const url = prompt("Entrez l'URL du lien :");
        if (url) executeCommand('createLink', url);
    };

    const handleMediaClick = () => {
        saveSelection(); 
        descriptionFileRef.current?.click();
    };

    const handleDescriptionFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setMediaUploading(true);
        try {
            const url = await uploadToSupabase(file);
            if (url) {
                restoreSelection();
                if (file.type.startsWith('image/')) {
                    const html = `<img src="${url}" alt="Image produit" draggable="true" style="width: 50%; max-width: 100%; height: auto; border-radius: 8px; margin: 10px auto; display: block;" />`;
                    document.execCommand('insertHTML', false, html);
                } else if (file.type.startsWith('video/')) {
                    const html = `<video src="${url}" controls draggable="true" style="width: 50%; max-width: 100%; height: auto; border-radius: 8px; margin: 10px auto; display: block;"></video><br/>`;
                    document.execCommand('insertHTML', false, html);
                }
                if (editorRef.current) {
                    setFormData({ ...formData, description: getSanitized(editorRef.current) });
                }
            }
        } catch (err) {
            showToast("Erreur lors de l'upload du fichier.", 'error');
        } finally {
            setMediaUploading(false);
            if(descriptionFileRef.current) descriptionFileRef.current.value = '';
        }
    };

    const handleContentChange = (e: React.FormEvent<HTMLDivElement>) => {
        setFormData({ ...formData, description: DOMPurify.sanitize(e.currentTarget.innerHTML) });
    };

    const toggleHtmlView = () => {
        if (!isHtmlView && editorRef.current) {
            setFormData({ ...formData, description: getSanitized(editorRef.current) });
        }
        setIsHtmlView(!isHtmlView);
        setSelectedMedia(null);
        setMediaOverlay(null);
    };

    return (
        <div className="space-y-8 pb-40 animate-fade-in relative max-w-[1600px] mx-auto px-4 pt-4 w-full dark:text-neutral-100">
            {/* Header section with refined display typography */}
            <motion.div 
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
            >
                <div className="flex items-center gap-4.5">
                    <div className="w-13 h-13 bg-primary/10 dark:bg-primary/20 rounded-2xl flex items-center justify-center text-primary shadow-sm ring-1 ring-primary/20 animate-pulse">
                        <Package size={26} className="stroke-[2.2]"/>
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none flex items-center gap-2">
                            Catalogue Produits
                        </h1>
                        <p className="text-xs text-slate-400 dark:text-neutral-500 font-extrabold uppercase tracking-widest mt-1 opacity-85 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary/60"></span>
                            Espace Vendeur — Gérer vos offres et stocks d'articles
                        </p>
                    </div>
                </div>
                
                {/* Responsive View Switcher and Action triggers */}
                <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                    <div className="flex bg-slate-100/80 dark:bg-[#121212] p-1 rounded-2xl border border-slate-200/50 dark:border-neutral-800/80 shadow-sm">
                        <button 
                            onClick={() => setViewMode('grid')} 
                            className={`p-2.5 rounded-xl transition-all duration-300 ${viewMode === 'grid' ? 'bg-primary text-white shadow-md shadow-primary/20 scale-105' : 'text-slate-400 dark:text-neutral-500 hover:bg-white dark:hover:bg-neutral-850 hover:text-slate-700'}`}
                            title="Vue Grille"
                        >
                            <Grid size={18} className="stroke-[2.2]"/>
                        </button>
                        <button 
                            onClick={() => setViewMode('list')} 
                            className={`p-2.5 rounded-xl transition-all duration-300 ${viewMode === 'list' ? 'bg-primary text-white shadow-md shadow-primary/20 scale-105' : 'text-slate-400 dark:text-neutral-500 hover:bg-white dark:hover:bg-neutral-850 hover:text-slate-700'}`}
                            title="Vue Liste"
                        >
                            <List size={18} className="stroke-[2.2]"/>
                        </button>
                    </div>
                    
                    <motion.button 
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowImportModal(true)} 
                        className="bg-white dark:bg-[#141414] border border-slate-200/60 dark:border-neutral-800 px-5.5 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-neutral-850 dark:text-white transition shadow-sm hover:shadow active:scale-95 duration-200"
                    >
                        <UploadCloud size={14} className="stroke-[2.5] text-primary"/> Importer
                    </motion.button>
                    
                    <div className="relative group/export">
                        <motion.button 
                            whileHover={{ y: -2, scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="bg-white dark:bg-[#141414] border border-slate-200/60 dark:border-neutral-800 px-5.5 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-neutral-850 dark:text-white transition shadow-sm hover:shadow active:scale-95 duration-200"
                        >
                            <DownloadCloud size={14} className="stroke-[2.5] text-sky-550"/> Exporter
                        </motion.button>
                        <div className="absolute top-full right-0 mt-2.5 w-48 bg-white dark:bg-[#161616] border border-slate-100 dark:border-neutral-800 rounded-2xl shadow-xl opacity-0 invisible group-hover/export:opacity-100 group-hover/export:visible transition-all duration-200 z-40 overflow-hidden">
                            <button onClick={() => handleExport(undefined, 'csv')} className="w-full px-4.5 py-3.5 text-left text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-neutral-800 flex items-center gap-2.5 border-b border-slate-50 dark:border-neutral-800 text-slate-650 dark:text-neutral-300">
                                <FileText size={14} className="text-slate-400 stroke-[2]" /> Format CSV
                            </button>
                            <button onClick={() => handleExport(undefined, 'json')} className="w-full px-4.5 py-3.5 text-left text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-neutral-800 flex items-center gap-2.5 text-slate-650 dark:text-neutral-300">
                                <FileJson size={14} className="text-slate-400 stroke-[2]" /> Format JSON
                            </button>
                        </div>
                    </div>
                    
                    <motion.button 
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setShowAIModal(true)} 
                        className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white px-5 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 shadow-lg shadow-indigo-500/15 transition duration-200 ml-auto lg:ml-0"
                    >
                        <Sparkles size={14} strokeWidth={3} className="text-white animate-pulse" /> Créer par IA
                    </motion.button>

                    <motion.button 
                        whileHover={{ y: -2, scale: 1.02, shadow: "0px 10px 20px rgba(var(--primary-color), 0.2)" }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => { setEditingId(null); setFormData(initialFormState); setShowModal(true); }} 
                        className="bg-primary text-white px-7 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center gap-2 hover:brightness-110 shadow-lg shadow-primary/15 transition duration-200"
                    >
                        <Plus size={16} strokeWidth={3}/> Nouveau Produit
                    </motion.button>
                </div>
            </motion.div>

            {/* Performance/Analytics Quick cards at the top */}
            <ProductAnalytics 
                totalArticles={totalArticles}
                estimatedStockValue={estimatedStockValue}
                lowStockCount={lowStockCount}
                outOfStockCount={outOfStockCount}
                activeFilterStock={filterStock}
                onFilterLowStock={() => setFilterStock('low')}
                onFilterOutOfStock={() => setFilterStock('out')}
                onFilterAllStock={() => setFilterStock('all')}
                onRefresh={() => fetchProducts(page)}
                loading={loading}
            />

            {/* Refined Glassmorphic Floating Search, Filter & Sorting Bar */}
            <div className="bg-white/80 dark:bg-[#121212]/80 backdrop-blur-xl border border-slate-200/50 dark:border-neutral-850 p-4 rounded-[2rem] shadow-sm flex flex-col xl:flex-row gap-4 items-center justify-between">
                <div className="relative w-full xl:max-w-md group/search">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/10 to-primary/0 rounded-2xl opacity-0 group-focus-within/search:opacity-100 blur transition-all duration-300 pointer-events-none"></div>
                    <Search className="absolute left-4.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/search:text-primary transition-colors duration-200" size={16}/>
                    <input 
                        type="text" 
                        placeholder="Rechercher par nom d'article, SKU..." 
                        value={searchTerm} 
                        onChange={e => setSearchTerm(e.target.value)} 
                        className="w-full pl-11.5 pr-5 py-3.5 bg-slate-50 dark:bg-[#191919] border border-slate-150 dark:border-neutral-800 rounded-2xl text-slate-800 dark:text-white text-xs font-bold outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/5 transition-all placeholder:text-slate-400/80 uppercase placeholder:text-[10px]" 
                    />
                </div>
                
                <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto justify-start xl:justify-end">
                    <div className="flex items-center gap-2.5 bg-slate-50 dark:bg-[#191919] px-4 py-2.5 rounded-2xl text-slate-450 dark:text-neutral-500 uppercase text-[9px] font-black tracking-widest border border-slate-100 dark:border-neutral-800/10">
                        <Filter size={12} className="stroke-[2.5]" />
                        <span>Filtres</span>
                    </div>

                    <select 
                        value={filterStatus} 
                        onChange={e => setFilterStatus(e.target.value)} 
                        className="bg-slate-50 dark:bg-[#191919] border border-slate-150/80 dark:border-neutral-800 rounded-2xl px-4 py-3.5 text-[10px] font-black uppercase tracking-wider outline-none dark:text-white cursor-pointer hover:bg-slate-100 dark:hover:bg-neutral-800 transition duration-200"
                    >
                        <option value="all">Statut: Tous</option>
                        <option value="active">Actifs</option>
                        <option value="draft">Brouillons</option>
                    </select>
                    
                    <select 
                        value={filterCategory} 
                        onChange={e => setFilterCategory(e.target.value)} 
                        className="bg-slate-50 dark:bg-[#191919] border border-slate-150/80 dark:border-neutral-800 rounded-2xl px-4 py-3.5 text-[10px] font-black uppercase tracking-wider outline-none dark:text-white cursor-pointer hover:bg-slate-100 dark:hover:bg-neutral-800 max-w-[180px] transition duration-200"
                    >
                        <option value="all">Catégories: Toutes</option>
                        {categories.map(c => <option key={c.id} value={c.name}>{c.name.toUpperCase()}</option>)}
                    </select>
                    
                    <select 
                        value={sortBy} 
                        onChange={e => setSortBy(e.target.value as any)} 
                        className="bg-slate-50 dark:bg-[#191919] border border-slate-150/80 dark:border-neutral-800 rounded-2xl px-4 py-3.5 text-[10px] font-black uppercase tracking-wider outline-none dark:text-white cursor-pointer hover:bg-slate-100 dark:hover:bg-neutral-800 transition duration-200"
                    >
                        <option value="created_at">Tri: Récents</option>
                        <option value="price_asc">Prix: Croissant</option>
                        <option value="price_desc">Prix: Décroissant</option>
                        <option value="stock">Stock: Faible d'abord</option>
                        <option value="sales">Ventes: Meilleures d'abord</option>
                    </select>

                    <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-[#191919] px-3.5 py-2.5 rounded-2xl border border-slate-150 dark:border-neutral-800 transition-all focus-within:border-primary/30">
                        <span className="text-slate-400 text-[10px] font-black">F</span>
                        <input type="number" placeholder="Min" value={minPrice} onChange={e => setMinPrice(e.target.value)} className="bg-transparent w-12 text-[10px] font-black outline-none dark:text-white text-center placeholder:text-slate-400" />
                        <span className="text-slate-300">-</span>
                        <input type="number" placeholder="Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} className="bg-transparent w-12 text-[10px] font-black outline-none dark:text-white text-center placeholder:text-slate-400" />
                    </div>
                </div>
            </div>

            {/* Main Products Grid/List Display area */}
            {loading ? (
                <div className="flex flex-col items-center justify-center p-20 bg-white dark:bg-[#141414] rounded-[2.5rem] border border-slate-100 dark:border-neutral-800">
                    <Loader size={48} className="animate-spin text-primary mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Synchronisation avec Supabase...
                    </p>
                </div>
            ) : filteredAndSortedProducts.length === 0 ? (
                <EmptyState 
                    type="products" 
                    title={products.length === 0 ? "Aucun produit publié" : "Aucun résultat"} 
                    description={products.length === 0 ? "Votre catalogue est vide. Créez un nouveau produit pour commencer la vente." : "Ajustez vos filtres de recherche ou réinitialisez-les."}
                    actionLabel={products.length === 0 ? "Créer un produit" : undefined}
                    onAction={products.length === 0 ? () => {
                        setEditingId(null);
                        setFormData(initialFormState);
                        setShowModal(true);
                    } : undefined}
                />
            ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 w-full">
                    {filteredAndSortedProducts.map(p => (
                        <ProductCard 
                            key={p.id}
                            product={p}
                            isSelected={selectedIds.includes(p.id)}
                            onSelect={toggleSelect}
                            onEdit={handleEditProduct}
                            onDuplicate={handleDuplicateProduct}
                            onDelete={(id, e) => {
                                e.stopPropagation();
                                setIdsToDelete([id]);
                                setShowDeleteModal(true);
                            }}
                        />
                    ))}
                </div>
            ) : (
                /* Sleek list list table display with elegant rows */
                <div className="bg-white dark:bg-[#161616] rounded-[2rem] border border-slate-100 dark:border-neutral-850 overflow-hidden shadow-sm w-full">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm border-collapse">
                            <thead className="bg-slate-50 dark:bg-[#1f1f1f] text-slate-400 dark:text-neutral-400 font-black uppercase text-[9px] tracking-wider border-b dark:border-neutral-800">
                                <tr>
                                    <th className="p-5 w-12">
                                        <button onClick={toggleSelectAll} className="p-1 text-slate-350 hover:text-primary transition-colors">
                                            {selectedIds.length === filteredAndSortedProducts.length && filteredAndSortedProducts.length > 0 ? (
                                                <CheckSquare size={16} className="text-primary"/>
                                            ) : (
                                                <Square size={16}/>
                                            )}
                                        </button>
                                    </th>
                                    <th className="p-5">Produit</th>
                                    <th className="p-5">Catégorie</th>
                                    <th className="p-5">Prix Public</th>
                                    <th className="p-5 text-center">Stock</th>
                                    <th className="p-5">Performance</th>
                                    <th className="p-5">Statut</th>
                                    <th className="p-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-neutral-850">
                                {filteredAndSortedProducts.map(p => {
                                    const isSelected = selectedIds.includes(p.id);
                                    return (
                                        <tr 
                                            key={p.id} 
                                            className={`hover:bg-slate-50/50 dark:hover:bg-neutral-800/20 transition cursor-pointer ${isSelected ? 'bg-primary/5' : ''}`} 
                                            onClick={() => handleEditProduct(p)}
                                        >
                                            <td className="p-5" onClick={e => e.stopPropagation()}>
                                                <button onClick={(e) => toggleSelect(p.id, e)} className={isSelected ? 'text-primary' : 'text-slate-300'}>
                                                    {isSelected ? <CheckSquare size={16}/> : <Square size={16}/>}
                                                </button>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex items-center gap-4">
                                                    <img src={p.image || 'https://via.placeholder.com/80'} className="w-12 h-12 rounded-xl object-contain bg-slate-50 text-xs border border-slate-100" />
                                                    <div className="min-w-0">
                                                        <p className="font-extrabold text-slate-900 dark:text-white uppercase tracking-tight truncate text-xs">
                                                            {p.name}
                                                        </p>
                                                        <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono tracking-wider">
                                                            {p.sku || 'Pas de SKU'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <span className="text-[9px] font-black uppercase px-2.5 py-1 bg-slate-100 dark:bg-neutral-800 rounded text-slate-500">
                                                    {p.category}
                                                </span>
                                            </td>
                                            <td className="p-5 font-black text-slate-900 dark:text-white tracking-tight">
                                                {p.price.toLocaleString()} F
                                            </td>
                                            <td className="p-5 text-center">
                                                <span className={`font-black uppercase text-[11px] ${p.stock <= 5 ? 'text-rose-500 animate-pulse' : 'text-slate-800 dark:text-neutral-200'}`}>
                                                    {p.stock === 0 ? 'RUPTURE' : `${p.stock} pcs`}
                                                </span>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex items-center gap-3 text-slate-400 text-[10px] font-mono">
                                                    <span className="flex items-center gap-1">
                                                        <Eye size={12}/> {p.views || 0}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <ShoppingCart size={12}/> {p.sales || 0}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <span className={`px-2.5 py-1 rounded text-[9px] font-black tracking-widest uppercase ${
                                                    p.status === 'active' 
                                                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/10' 
                                                        : 'bg-slate-100 text-slate-600 dark:bg-neutral-800'
                                                }`}>
                                                    {p.status === 'active' ? 'ACTIF' : 'BROUILLON'}
                                                </span>
                                            </td>
                                            <td className="p-5 text-right" onClick={e => e.stopPropagation()}>
                                                <div className="flex justify-end gap-1.5">
                                                    <button onClick={() => handleEditProduct(p)} className="p-2bg-slate-50 hover:bg-slate-100 dark:bg-neutral-800 dark:hover:bg-neutral-755 rounded-xl text-primary transition">
                                                        <Edit3 size={14}/>
                                                    </button>
                                                    <button onClick={(e) => handleDuplicateProduct(p, e)} className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-neutral-800 dark:hover:bg-neutral-755 rounded-xl text-sky-500 transition">
                                                        <Copy size={14}/>
                                                    </button>
                                                    <button onClick={() => { setIdsToDelete([p.id]); setShowDeleteModal(true); }} className="p-2 bg-slate-50 hover:bg-slate-100 dark:bg-neutral-800 dark:hover:bg-neutral-755 rounded-xl text-rose-500 transition">
                                                        <Trash2 size={14}/>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Pagination controls */}
            <div className="flex items-center justify-center gap-4 py-4">
                <button 
                    onClick={() => setPage(p => Math.max(0, p - 1))} 
                    disabled={page === 0} 
                    className="px-5 py-3 bg-white dark:bg-[#1a1a1a] border border-slate-100 dark:border-neutral-800 rounded-2xl text-[10px] font-black uppercase tracking-widest disabled:opacity-30 hover:bg-slate-50 transition shadow-sm text-slate-650"
                >
                    ← Précédent
                </button>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Page {page + 1}
                </span>
                <button 
                    onClick={() => setPage(p => p + 1)} 
                    disabled={products.length < PAGE_SIZE} 
                    className="px-5 py-3 bg-white dark:bg-[#1a1a1a] border border-slate-100 dark:border-neutral-800 rounded-2xl text-[10px] font-black uppercase tracking-widest disabled:opacity-30 hover:bg-slate-50 transition shadow-sm text-slate-650"
                >
                    Suivant →
                </button>
            </div>

            {/* Floating Selection mass actions drawer bottom */}
            {selectedIds.length > 0 && (
                <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[45] w-full max-w-4xl px-4 animate-slide-in-up">
                    <div className="bg-slate-900/95 dark:bg-black/95 text-white p-4 rounded-3xl shadow-2xl backdrop-blur-md flex flex-wrap items-center justify-between gap-4 border border-white/10 ring-4 ring-black/5">
                        <div className="flex items-center gap-4 px-4 border-r border-white/10">
                            <button onClick={() => setSelectedIds([])} className="p-2 hover:bg-white/10 rounded-xl transition text-slate-300">
                                <X size={18}/>
                            </button>
                            <div>
                                <p className="text-[9px] font-black text-primary uppercase tracking-widest leading-none mb-1">
                                    Sélection massive
                                </p>
                                <h4 className="text-lg font-black italic tracking-tighter leading-none">
                                    {selectedIds.length} Produit(s)
                                </h4>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 flex-1 justify-center">
                            <button 
                                onClick={() => handleBulkStatus('active')}
                                disabled={bulkLoading}
                                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition shadow-lg disabled:opacity-50"
                            >
                                <Check size={14}/> Activer
                            </button>
                            <button 
                                onClick={() => handleBulkStatus('draft')}
                                disabled={bulkLoading}
                                className="flex items-center gap-2 px-5 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition shadow-lg disabled:opacity-50"
                            >
                                <Ban size={14}/> Brouillon
                            </button>
                            <button 
                                onClick={() => handleExport(selectedIds)}
                                className="flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition shadow-lg"
                            >
                                <Download size={14}/> Exporter JSON
                            </button>
                        </div>

                        <div className="px-4">
                            <button 
                                onClick={() => {setIdsToDelete(selectedIds); setShowDeleteModal(true);}}
                                className="flex items-center gap-2 px-7 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition shadow-xl"
                            >
                                <Trash2 size={14}/> Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <AIProductModal 
                isOpen={showAIModal} 
                onClose={() => setShowAIModal(false)} 
                onSuccess={handleAISuccess} 
                showToast={showToast}
            />

            {/* Import JSON/CSV popup modal */}
            {showImportModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-[#1a1a1a] w-full max-w-md rounded-[2.5rem] shadow-2xl p-8 border border-slate-100 dark:border-neutral-800">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-black uppercase italic tracking-tighter dark:text-white">
                                Importation massive
                            </h2>
                            <button onClick={() => setShowImportModal(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-full transition">
                                <X size={20}/>
                            </button>
                        </div>
                        <div className="space-y-5">
                            <div className="bg-sky-50 dark:bg-sky-950/20 p-4.5 rounded-2xl border border-sky-100 dark:border-sky-900/30 flex gap-4">
                                <Info className="text-sky-600 shrink-0 mt-0.5" size={18}/>
                                <p className="text-[10px] text-sky-700 dark:text-sky-300 leading-relaxed font-bold uppercase tracking-wider">
                                    FORMATS ACCEPTÉS : <strong>JSON MALIBA</strong> OU <strong>CSV</strong> (name, price, stock requis obligatoirement).
                                </p>
                            </div>
                            <label className="flex flex-col items-center justify-center h-44 border-4 border-dashed border-slate-100 dark:border-neutral-800 rounded-[2rem] cursor-pointer hover:bg-primary/5 hover:border-primary/20 transition group">
                                <div className="flex flex-col items-center gap-2 text-center p-4">
                                    <FileJson size={36} className="text-slate-350 dark:text-neutral-600 group-hover:scale-110 transition duration-500" />
                                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400">
                                        Sélectionner votre fichier CSV ou JSON
                                    </span>
                                </div>
                                <input type="file" ref={importInputRef} className="hidden" accept=".csv,.json" onChange={handleImportCSV} />
                            </label>
                            {importing && (
                                <div className="flex items-center justify-center gap-2.5 text-primary font-black uppercase text-[9px] tracking-wider py-2">
                                    <Loader size={12} className="animate-spin" /> 
                                    Analyse et injection en cours...
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Permanent deletion verification check popup modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white dark:bg-[#1a1a1a] w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 text-center border border-slate-100 dark:border-neutral-800">
                        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner">
                            <AlertOctagon size={32}/>
                        </div>
                        <h2 className="text-xl font-black uppercase italic tracking-tighter text-rose-600 mb-1">
                            Confirmer la suppression
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-neutral-400 mb-6 font-bold uppercase tracking-wider leading-relaxed">
                            Vous allez effacer définitivement <span className="font-black text-slate-800 dark:text-white">{idsToDelete.length} produit(s)</span> du catalogue.
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setShowDeleteModal(false)} 
                                className="flex-1 py-3.5 bg-slate-100 dark:bg-neutral-800 text-slate-500 dark:text-neutral-350 rounded-xl font-black uppercase text-[10px] tracking-wider hover:bg-slate-250 transition"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={confirmDelete} 
                                disabled={deleting} 
                                className="flex-1 py-3.5 bg-rose-600 text-white rounded-xl font-black uppercase text-[10px] tracking-wider shadow-lg shadow-rose-200 dark:shadow-none transition flex items-center justify-center gap-1.5"
                            >
                                {deleting ? <Loader size={14} className="animate-spin"/> : <Trash2 size={14}/>} 
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Mega product Add/Edit Popup Canvas with detailed tabs */}
            {showModal && (
                <div className="fixed inset-0 bg-black/85 z-[100] flex items-center justify-center p-2 sm:p-4 backdrop-blur-md animate-fade-in overflow-hidden">
                    <div className="bg-white dark:bg-[#1a1a1a] w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[96vh] border border-slate-100 dark:border-neutral-800 relative">
                        {/* Modal Header */}
                        <div className="p-6 border-b border-slate-150/45 dark:border-neutral-800/80 flex justify-between items-center bg-white dark:bg-[#1a1a1a] sticky top-0 z-10">
                            <div className="flex items-center gap-3">
                                <span className="p-2 bg-primary/10 rounded-xl text-primary flex items-center justify-center">
                                    <Package size={18} />
                                </span>
                                <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                                    {editingId ? "Modifier l'article" : "Créer un nouvel article"}
                                </h2>
                            </div>
                            <button 
                                onClick={() => setShowModal(false)} 
                                className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-full transition"
                            >
                                <X size={20}/>
                            </button>
                        </div>

                        {/* Modal Tabs Navigator */}
                        <div className="overflow-x-auto scrollbar-none bg-slate-50/50 dark:bg-neutral-900/30 border-b shrink-0">
                            <div className="flex gap-1.5 p-2 min-w-max">
                                {[
                                    { id: 'general', label: 'Spécifications générales', icon: <Package size={13}/> }, 
                                    { id: 'price', label: 'Prix & promotions', icon: <DollarSign size={13}/> }, 
                                    { id: 'variants', label: 'Coloris & variantes', icon: <Palette size={13}/> }, 
                                    { id: 'media', label: 'Galerie Médias', icon: <ImageIcon size={13}/> }, 
                                    { id: 'shipping', label: 'Expédition & colis', icon: <Truck size={13}/> }
                                ].map(t => (
                                    <button 
                                        key={t.id} 
                                        onClick={() => setActiveTab(t.id as any)} 
                                        className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-2 ${
                                            activeTab === t.id 
                                                ? 'bg-primary text-white shadow-md' 
                                                : 'text-slate-400 hover:text-slate-700 dark:hover:text-white'
                                        }`}
                                    >
                                        {t.icon} 
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Modal Scroll Content Panel */}
                        <div className="p-6 md:p-8 overflow-y-auto flex-1 bg-white dark:bg-[#1a1a1a] custom-scrollbar">
                            {activeTab === 'general' && (
                                <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block ml-1">Nom commercial du produit</label>
                                            <input 
                                                className="w-full border border-slate-200 dark:border-neutral-800 rounded-2xl p-4.5 outline-none focus:border-primary dark:bg-[#131313] dark:text-white font-bold transition-all shadow-sm text-base" 
                                                value={formData.name} 
                                                onChange={e => setFormData({...formData, name: e.target.value})} 
                                                placeholder="Ex: Basket Running Nike Pro..." 
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block ml-1">code sku / référence unique</label>
                                            <input 
                                                className="w-full border border-slate-200 dark:border-neutral-800 rounded-2xl p-4.5 outline-none focus:border-primary dark:bg-[#131313] dark:text-white font-bold transition-all shadow-sm text-base" 
                                                value={formData.sku} 
                                                onChange={e => setFormData({...formData, sku: e.target.value})} 
                                                placeholder="CODE-MALIBA-123" 
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block ml-1">Catégorie du catalogue</label>
                                            <select 
                                                className="w-full border border-slate-200 dark:border-neutral-800 rounded-2xl p-4.5 dark:bg-[#131313] dark:text-white font-bold outline-none cursor-pointer appearance-none shadow-sm" 
                                                value={formData.category} 
                                                onChange={e => setFormData({...formData, category: e.target.value})}
                                            >
                                                <option value="">Sélectionner une catégorie...</option>
                                                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block ml-1">Visibilité boutique</label>
                                            <select 
                                                className="w-full border border-slate-200 dark:border-neutral-800 rounded-2xl p-4.5 dark:bg-[#131313] dark:text-white font-bold outline-none cursor-pointer shadow-sm" 
                                                value={formData.status} 
                                                onChange={e => setFormData({...formData, status: e.target.value})}
                                            >
                                                <option value="active">Actif (Publié immédiatement)</option>
                                                <option value="draft">Brouillon (Invisible)</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Description rich text editor visual / HTML views */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block ml-1">Présentation & description enrichie</label>
                                        
                                        <div className="border border-slate-200 dark:border-neutral-800 rounded-2xl bg-white dark:bg-[#141414] shadow-sm relative overflow-hidden">
                                            {selectedMedia && !isHtmlView && (
                                                <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 bg-neutral-900 text-white p-1 rounded-xl shadow-2xl flex items-center gap-1 border border-neutral-800">
                                                    <button onClick={() => updateMediaStyle('width', '25%')} className="p-2 hover:bg-white/15 rounded-lg" title="Petit (25%)"><Minimize2 size={13}/></button>
                                                    <button onClick={() => updateMediaStyle('width', '50%')} className="p-2 hover:bg-white/15 rounded-lg" title="Moyen (50%)"><Maximize2 size={13} className="scale-75"/></button>
                                                    <button onClick={() => updateMediaStyle('width', '100%')} className="p-2 hover:bg-white/15 rounded-lg" title="Plein (100%)"><Maximize2 size={13}/></button>
                                                    <div className="w-px h-4 bg-white/20 mx-1"></div>
                                                    <button onClick={() => updateMediaStyle('float', 'left')} className="p-2 hover:bg-white/15 rounded-lg" title="Gauche"><AlignLeft size={13}/></button>
                                                    <button onClick={() => updateMediaStyle('float', 'none')} className="p-2 hover:bg-white/15 rounded-lg" title="Centre"><AlignCenter size={13}/></button>
                                                    <button onClick={() => updateMediaStyle('float', 'right')} className="p-2 hover:bg-white/15 rounded-lg" title="Droite"><AlignRight size={13}/></button>
                                                    <div className="w-px h-4 bg-white/20 mx-1"></div>
                                                    <button onClick={deleteSelectedMedia} className="p-2 hover:bg-red-500 rounded-lg text-red-350 hover:text-white" title="Supprimer"><Trash2 size={13}/></button>
                                                </div>
                                            )}

                                            <div className="flex flex-wrap items-center gap-1 p-2 border-b border-slate-100 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900 text-slate-700 dark:text-neutral-300">
                                                <button type="button" onClick={generateAIDescription} disabled={aiGenerating} className="p-2 hover:bg-purple-100 hover:text-purple-600 dark:hover:bg-purple-950/30 rounded-xl transition-colors" title="Générer de la description avec l'intelligence artificielle Maliba">
                                                    {aiGenerating ? <Loader size={14} className="animate-spin text-purple-600"/> : <Sparkles size={14} className="text-purple-500 hover:animate-pulse" />}
                                                </button>
                                                <div className="h-4 w-px bg-slate-200 dark:bg-neutral-800 mx-1"></div>
                                                <button type="button" onClick={toggleHtmlView} className={`p-1.5 rounded-xl transition-colors ${isHtmlView ? 'bg-primary/10 text-primary' : 'hover:bg-slate-100 dark:hover:bg-neutral-800'}`} title={isHtmlView ? "Vue Visuelle" : "Vue Code Source HTML"}><Code size={14} /></button>
                                                <div className="h-4 w-px bg-slate-200 dark:bg-neutral-800 mx-1"></div>
                                                <select value={blockType} onChange={handleBlockTypeChange} className="bg-transparent border-none text-[10px] font-black uppercase tracking-wider cursor-pointer outline-none w-24">
                                                    <option value="p">Paragraphe</option>
                                                    <option value="h1">Titre 1</option>
                                                    <option value="h2">Titre 2</option>
                                                    <option value="h3">Titre 3</option>
                                                    <option value="h4">Titre 4</option>
                                                </select>
                                                <button type="button" onClick={() => executeCommand('bold')} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition"><Bold size={14} /></button>
                                                <button type="button" onClick={() => executeCommand('italic')} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition"><Italic size={14} /></button>
                                                <button type="button" onClick={() => executeCommand('underline')} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition"><Underline size={14} /></button>
                                                <button type="button" onClick={triggerColorPicker} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition"><Baseline size={14} /></button>
                                                <input type="color" ref={colorInputRef} className="hidden" onChange={handleColorChange} />
                                                <div className="h-4 w-px bg-slate-200 dark:bg-neutral-800 mx-1"></div>
                                                <button type="button" onClick={() => executeCommand('justifyLeft')} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition"><AlignLeft size={14} /></button>
                                                <button type="button" onClick={() => executeCommand('justifyCenter')} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition"><AlignCenter size={14} /></button>
                                                <button type="button" onClick={() => executeCommand('justifyRight')} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition"><AlignRight size={14} /></button>
                                                <div className="h-4 w-px bg-slate-200 dark:bg-neutral-800 mx-1"></div>
                                                <button type="button" onClick={() => executeCommand('insertUnorderedList')} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition"><ListIcon size={14} /></button>
                                                <div className="h-4 w-px bg-slate-200 dark:bg-neutral-800 mx-1"></div>
                                                <button type="button" onClick={handleLink} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition"><LinkIcon size={14} /></button>
                                                <button type="button" onClick={handleMediaClick} className="p-2 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition flex items-center gap-1">{mediaUploading ? <Loader size={14} className="animate-spin" /> : <ImageIcon size={14} />}</button>
                                                <input type="file" ref={descriptionFileRef} className="hidden" accept="image/*,video/*" onChange={handleDescriptionFileUpload} />
                                            </div>

                                            {isHtmlView ? (
                                                <textarea 
                                                    value={formData.description} 
                                                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} 
                                                    className="w-full min-h-[250px] p-4.5 outline-none text-xs bg-slate-50 dark:bg-neutral-900 font-mono text-slate-700 dark:text-neutral-300 resize-y" 
                                                    placeholder="Code HTML ou texte simple..." 
                                                />
                                            ) : (
                                                <div 
                                                    ref={editorRef} 
                                                    contentEditable 
                                                    onInput={handleContentChange} 
                                                    onClick={handleEditorClick} 
                                                    className="w-full min-h-[250px] p-5 outline-none text-xs bg-white dark:bg-[#151515] dark:text-white leading-relaxed resize-y font-sans prose dark:prose-invert max-w-none" 
                                                    style={{ minHeight: '250px', overflowY: 'auto' }} 
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'price' && (
                                <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="bg-slate-50 dark:bg-neutral-900/40 p-6 rounded-3xl border border-slate-100 dark:border-neutral-800 relative overflow-hidden">
                                            <label className="text-[10px] font-black text-slate-400 uppercase mb-3 block tracking-widest">Prix de vente public (FCFA)</label>
                                            <div className="relative flex items-end">
                                                <input 
                                                    type="number" 
                                                    className="w-full bg-transparent p-0 font-black text-4xl dark:text-white outline-none tracking-tight" 
                                                    value={formData.price} 
                                                    onChange={e => setFormData({...formData, price: e.target.value})} 
                                                    placeholder="0"
                                                />
                                                <span className="text-sm font-black text-slate-300 dark:text-neutral-600 ml-2 uppercase">F</span>
                                            </div>
                                        </div>
                                        
                                        <div className="bg-slate-50 dark:bg-neutral-900/40 p-6 rounded-3xl border border-slate-100 dark:border-neutral-800 relative overflow-hidden">
                                            <label className="text-[10px] font-black text-slate-400 uppercase mb-3 block tracking-widest">Stock Global initial</label>
                                            <div className="relative flex items-end">
                                                <input 
                                                    type="number" 
                                                    className="w-full bg-transparent p-0 font-black text-4xl dark:text-white outline-none tracking-tight" 
                                                    value={formData.stock} 
                                                    onChange={e => setFormData({...formData, stock: e.target.value})} 
                                                    placeholder="1"
                                                />
                                                <span className="text-sm font-black text-slate-300 dark:text-neutral-600 ml-2 uppercase">unités</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cost Price */}
                                    <div className="bg-slate-50 dark:bg-neutral-900/45 p-6 rounded-3xl border border-slate-100 dark:border-neutral-800/80 max-w-md">
                                        <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block tracking-widest">Coût d'achat de l'article (FCFA)</label>
                                        <div className="relative flex items-center">
                                            <input 
                                                type="number" 
                                                className="w-full bg-transparent font-extrabold text-xl outline-none text-slate-800 dark:text-white" 
                                                value={formData.cost_price || ''} 
                                                onChange={e => setFormData({...formData, cost_price: e.target.value})} 
                                                placeholder="0" 
                                            />
                                            <span className="text-xs font-black text-slate-30强 ml-2 uppercase">F FCFA</span>
                                        </div>
                                        <p className="text-[9px] text-slate-400 mt-1 uppercase font-bold">Pour calculer vos marges réelles de bénéfices dans les rapports de vente.</p>
                                    </div>

                                    {/* Promotion configuration container wrapper */}
                                    <div className={`p-6 md:p-8 rounded-[2rem] border transition-all duration-300 flex flex-col gap-6 ${formData.is_promo ? 'bg-rose-500/[0.02] border-rose-200 dark:border-rose-950/40' : 'bg-slate-50/50 border-slate-100 dark:bg-neutral-900/20 dark:border-neutral-800'}`}>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <Zap className={formData.is_promo ? 'text-rose-500 fill-rose-500' : 'text-slate-300'} size={28}/>
                                                <div>
                                                    <h4 className="text-base font-black uppercase text-slate-900 dark:text-white tracking-tight">Activez des promotions de soldes</h4>
                                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wide">Planifiez vos remises de prix dans le temps pour doper vos ventes</p>
                                                </div>
                                            </div>
                                            <button onClick={() => setFormData({...formData, is_promo: !formData.is_promo})} className="transition duration-250 transform active:scale-90 scale-110">
                                                {formData.is_promo ? <ToggleRight size={44} className="text-rose-500"/> : <ToggleLeft size={44} className="text-slate-300"/>}
                                            </button>
                                        </div>

                                        {formData.is_promo && (
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-fade-in border-t border-rose-100/40 dark:border-rose-950/30 pt-6">
                                                <div>
                                                    <label className="text-[9px] font-black text-rose-600 uppercase mb-2 block tracking-wider">Prix soldé exceptionnel (F)</label>
                                                    <input type="number" className="w-full bg-white dark:bg-[#131313] border border-rose-200 dark:border-orange-950 rounded-xl p-4 font-black text-lg text-rose-600 outline-none" value={formData.discount_price || ''} onChange={e => setFormData({...formData, discount_price: e.target.value})} />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-black text-slate-400 uppercase mb-2 block tracking-wider flex items-center gap-1.5"><Calendar size={11}/> Date Début</label>
                                                    <input type="date" className="w-full bg-white dark:bg-[#131313] border border-slate-200 dark:border-neutral-800 rounded-xl p-4 font-bold outline-none dark:text-white" value={formData.sale_start || ''} onChange={e => setFormData({...formData, sale_start: e.target.value})} />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-black text-slate-400 uppercase mb-2 block tracking-wider flex items-center gap-1.5"><Calendar size={11}/> Date Fin</label>
                                                    <input type="date" className="w-full bg-white dark:bg-[#131313] border border-slate-200 dark:border-neutral-800 rounded-xl p-4 font-bold outline-none dark:text-white" value={formData.sale_end || ''} onChange={e => setFormData({...formData, sale_end: e.target.value})} />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'variants' && (
                                <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
                                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b pb-4 dark:border-neutral-800">
                                        <div>
                                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                                                Déclinaisons de variantes de couleurs & tailles
                                            </h3>
                                        </div>
                                        <button 
                                            onClick={() => setFormData({ ...formData, variants: [...(formData.variants || []), { id: `id-${Math.random().toString(36).substr(2, 9)}`, color: '', colorCode: '#101010', image: '', sizes: [{ id: `id-${Math.random().toString(36).substr(2, 9)}`, name: '', price: formData.price || 0, promo_price: '', stock: 1 }] }] })} 
                                            className="bg-primary text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider shadow-lg flex items-center gap-2 hover:brightness-110 transition active:scale-95"
                                        >
                                            <Plus size={14} strokeWidth={3}/> Nouveau Coloris
                                        </button>
                                    </div>
                                    
                                    <div className="space-y-8">
                                        {(formData.variants || []).map((variant: any, vIdx: number) => (
                                            <div key={variant.id} className="bg-slate-50/50 dark:bg-neutral-900/10 border border-slate-100 dark:border-neutral-850 rounded-[2rem] p-6 space-y-6 relative group/v">
                                                <div className="flex flex-col md:flex-row gap-5 items-center">
                                                    <div className="w-10 h-10 bg-slate-950 text-white rounded-xl flex items-center justify-center font-black italic text-sm shrink-0">
                                                        #{vIdx + 1}
                                                    </div>
                                                    
                                                    {/* Variant Image Selector */}
                                                    <div className="relative group/vimg shrink-0 cursor-pointer">
                                                        <div className="w-14 h-14 rounded-xl border border-dashed border-slate-200 dark:border-neutral-700 flex items-center justify-center bg-white dark:bg-neutral-800 overflow-hidden p-1 shadow-inner relative">
                                                            {variant.image ? (
                                                                <img src={variant.image} className="w-full h-full object-contain" />
                                                            ) : (
                                                                <ImagePlus className="text-slate-300" size={18}/>
                                                            )}
                                                        </div>
                                                        <input 
                                                            type="file" 
                                                            className="absolute inset-0 opacity-0 cursor-pointer" 
                                                            accept="image/*" 
                                                            onChange={async (e) => { 
                                                                const file = e.target.files?.[0]; 
                                                                if (!file) return; 
                                                                const preview = createAndCacheObjectURL(file);
                                                                setFormData((prev:any) => ({...prev, variants: prev.variants.map((v:any) => v.id === variant.id ? {...v, image: preview} : v)}));
                                                                const url = await uploadToSupabase(file); 
                                                                if (url) {
                                                                    setFormData((prev:any) => {
                                                                        const updatedVariants = prev.variants.map((v:any) => v.id === variant.id ? {...v, image: url} : v);
                                                                        return {...prev, variants: updatedVariants};
                                                                    });
                                                                } else {
                                                                    try {
                                                                        const b64 = await fileToBase64(file);
                                                                        setFormData((prev:any) => {
                                                                            const updatedVariants = prev.variants.map((v:any) => v.id === variant.id ? {...v, image: b64} : v);
                                                                            return {...prev, variants: updatedVariants};
                                                                        });
                                                                    } catch (err) {
                                                                        console.error(err);
                                                                    }
                                                                }
                                                            }} 
                                                        />
                                                    </div>
                                                    
                                                    <input 
                                                        className="flex-1 w-full bg-white dark:bg-[#131313] border border-slate-200 dark:border-neutral-800 rounded-xl p-4.5 text-xs font-bold dark:text-white outline-none focus:ring-1 focus:ring-primary shadow-sm" 
                                                        placeholder="Appellation Couleur (ex: Rouge Pourpre...)" 
                                                        value={variant.color} 
                                                        onChange={e => setFormData({...formData, variants: formData.variants.map((v:any) => v.id === variant.id ? {...v, color: e.target.value} : v)})} 
                                                    />
                                                    
                                                    {/* Variant color input */}
                                                    <div className="flex items-center gap-2 bg-white dark:bg-[#131313] px-3 py-2 rounded-xl border border-slate-100 dark:border-neutral-800 shadow-sm shrink-0">
                                                        <input 
                                                            type="color" 
                                                            className="w-8 h-8 rounded-lg cursor-pointer border-none bg-transparent" 
                                                            value={variant.colorCode} 
                                                            onChange={e => setFormData({...formData, variants: formData.variants.map((v:any) => v.id === variant.id ? {...v, colorCode: e.target.value} : v)})} 
                                                        />
                                                        <span className="text-[9px] font-black uppercase text-slate-400 font-mono">{variant.colorCode}</span>
                                                    </div>

                                                    <div className="flex gap-1.5 shrink-0">
                                                        <button 
                                                            onClick={() => duplicateVariant(variant)} 
                                                            className="p-3 text-primary bg-primary/10 rounded-xl hover:bg-primary hover:text-white transition shadow-sm" 
                                                            title="Dupliquer cette variante"
                                                        >
                                                            <Layers3 size={16}/>
                                                        </button>
                                                        <button 
                                                            onClick={() => setFormData({...formData, variants: formData.variants.filter((v:any) => v.id !== variant.id)})} 
                                                            className="p-3 text-rose-500 bg-rose-50 dark:bg-rose-950/20 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-900/30 transition shadow-sm"
                                                        >
                                                            <Trash2 size={16}/>
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Variant Sizes selection rows list */}
                                                <div className="space-y-3 pl-4 border-l border-slate-100 dark:border-neutral-800">
                                                    {(variant.sizes || []).map((size: any) => (
                                                        <div key={size.id} className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end bg-white dark:bg-neutral-[#151515] p-4.5 rounded-2xl relative border border-slate-100 dark:border-neutral-850">
                                                            <div>
                                                                <label className="text-[8px] font-black uppercase text-slate-400 mb-1.5 block tracking-wider">Taille ou format</label>
                                                                <input className="w-full bg-slate-50 dark:bg-neutral-800 border border-slate-100 dark:border-neutral-700 rounded-lg p-3 text-xs font-black dark:text-white" placeholder="S, M, L, 42..." value={size.name || ''} onChange={e => { const newV = formData.variants.map((v:any) => v.id === variant.id ? {...v, sizes: (v.sizes || []).map((s:any) => s.id === size.id ? {...s, name: e.target.value} : s)} : v); setFormData({...formData, variants: newV}); }} />
                                                            </div>
                                                            <div>
                                                                <label className="text-[8px] font-black uppercase text-slate-400 mb-1.5 block tracking-wider">Prix spécifique (F)</label>
                                                                <input type="number" className="w-full bg-slate-50 dark:bg-neutral-800 border border-slate-100 dark:border-neutral-700 rounded-lg p-3 text-xs font-black dark:text-white" value={size.price || 0} onChange={e => { const newV = formData.variants.map((v:any) => v.id === variant.id ? {...v, sizes: (v.sizes || []).map((s:any) => s.id === size.id ? {...s, price: parseFloat(e.target.value) || 0} : s)} : v); setFormData({...formData, variants: newV}); }} />
                                                            </div>
                                                            <div>
                                                                <label className="text-[8px] font-black uppercase text-rose-500 mb-1.5 block tracking-wider">Prix promo soldé</label>
                                                                <input type="number" className="w-full bg-slate-50 dark:bg-neutral-800 border border-slate-100 dark:border-neutral-700 rounded-lg p-3 text-xs font-black text-rose-500 placeholder-rose-300" placeholder="Optionnel" value={size.promo_price || ''} onChange={e => { const newV = formData.variants.map((v:any) => v.id === variant.id ? {...v, sizes: (v.sizes || []).map((s:any) => s.id === size.id ? {...s, promo_price: e.target.value ? parseFloat(e.target.value) : ''} : s)} : v); setFormData({...formData, variants: newV}); }} />
                                                            </div>
                                                            <div className="relative">
                                                                <label className="text-[8px] font-black uppercase text-slate-400 mb-1.5 block tracking-wider">Quantité en stock</label>
                                                                <input type="number" className="w-full bg-slate-50 dark:bg-neutral-800 border border-slate-100 dark:border-neutral-700 rounded-lg p-3 text-xs font-black dark:text-white" value={size.stock || 0} onChange={e => { const newV = formData.variants.map((v:any) => v.id === variant.id ? {...v, sizes: (v.sizes || []).map((s:any) => s.id === size.id ? {...s, stock: parseInt(e.target.value) || 0} : s)} : v); setFormData({...formData, variants: newV}); }} />
                                                                
                                                                <button 
                                                                    onClick={() => { const newV = formData.variants.map((v:any) => v.id === variant.id ? {...v, sizes: (v.sizes || []).filter((s:any) => s.id !== size.id)} : v); setFormData({...formData, variants: newV}); }} 
                                                                    className="absolute -top-1 right-0 p-1.5 bg-rose-500 text-white rounded hover:bg-rose-600 shadow-md transition-shadow"
                                                                >
                                                                    <X size={10}/>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <button 
                                                        onClick={() => setFormData({...formData, variants: formData.variants.map((v:any) => v.id === variant.id ? { ...v, sizes: [...(v.sizes || []), { id: `id-${Math.random().toString(36).substr(2, 9)}`, name: '', price: (v.sizes && v.sizes[0]?.price) || formData.price || 0, promo_price: '', stock: 1 }] } : v)})} 
                                                        className="text-[9px] font-black text-primary uppercase flex items-center gap-1.5 hover:underline tracking-wider py-1.5"
                                                    >
                                                        <Plus size={12} strokeWidth={3}/> Ajouter une autre dimension / taille
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'media' && (
                                <div className="space-y-10 animate-fade-in max-w-4xl mx-auto">
                                    <div className="space-y-4 text-center">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Photo principale de couverture du produit</label>
                                        <div 
                                            className="border-3 border-dashed border-slate-200 dark:border-neutral-800 rounded-[2rem] p-6 cursor-pointer hover:bg-primary/5 hover:border-primary transition-all relative aspect-[14/8] w-full max-w-2xl mx-auto flex flex-col items-center justify-center overflow-hidden bg-slate-50 dark:bg-neutral-900 shadow-inner group" 
                                            onClick={() => mainImageRef.current?.click()}
                                        >
                                            {formData.image ? (
                                                <img src={formData.image} className="w-full h-full object-contain" />
                                            ) : (
                                                <div className="flex flex-col items-center gap-3 text-slate-300">
                                                    <div className="p-5 bg-white dark:bg-[#1a1a1a] rounded-full shadow-sm group-hover:scale-105 transition duration-350">
                                                        <ImageIcon size={36}/>
                                                    </div>
                                                    <p className="text-xs font-black uppercase tracking-wider text-slate-400">
                                                        Glissez ou chargez une photo de couverture
                                                    </p>
                                                </div>
                                            )}
                                            <input type="file" ref={mainImageRef} className="hidden" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if(f) { const preview = createAndCacheObjectURL(f); setFormData((prev:any) => ({...prev, image: preview})); const url = await uploadToSupabase(f); if(url) { setFormData((prev:any) => ({...prev, image: url})); } else { try { const b64 = await fileToBase64(f); setFormData((prev:any) => ({...prev, image: b64})); } catch(err) { console.error(err); } } } }}/>
                                        </div>
                                    </div>
                                    
                                    {/* Secondary gallery images */}
                                    <div className="space-y-4 pt-4 border-t dark:border-neutral-800">
                                        <h3 className="text-center text-[9px] font-black text-slate-400 uppercase tracking-widest block">Galerie photo secondaire (Vues alternatives)</h3>
                                        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-4">
                                            {(formData.images || []).map((img: string, i: number) => (
                                                <div key={i} className="aspect-square rounded-[1.5rem] border border-slate-100 dark:border-neutral-800 overflow-hidden relative group bg-white p-1.5 flex items-center justify-center">
                                                    <img src={img} className="w-full h-full object-contain" />
                                                    <button onClick={() => setFormData({...formData, images: (formData.images || []).filter((_:any,idx:any) => idx !== i)})} className="absolute top-1.5 right-1.5 p-1.5 bg-rose-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition shadow-md">
                                                        <X size={12}/>
                                                    </button>
                                                </div>
                                            ))}
                                            <div 
                                                onClick={() => galleryInputRef.current?.click()} 
                                                className="aspect-square rounded-[1.5rem] border-3 border-dashed border-slate-200 dark:border-neutral-800 flex flex-col items-center justify-center text-slate-350 cursor-pointer hover:bg-primary/5 hover:border-primary transition p-2 bg-slate-50 dark:bg-neutral-900 group"
                                            >
                                                <div className="flex flex-col items-center gap-1 group-hover:scale-105 transition">
                                                    <Plus size={18} strokeWidth={3}/>
                                                    <span className="text-[8px] font-black uppercase tracking-wider">Ajouter</span>
                                                </div>
                                                <input type="file" ref={galleryInputRef} className="hidden" multiple accept="image/*" onChange={async (e) => { 
                                                    const files = Array.from(e.target.files || []); 
                                                    const previews = files.map(f => createAndCacheObjectURL(f)); 
                                                    setFormData((prev:any) => ({...prev, images: [...(prev.images || []), ...previews]})); 
                                                    
                                                    const urls = await Promise.all(
                                                        files.map(async (file) => {
                                                            const url = await uploadToSupabase(file);
                                                            if (url) return url;
                                                            try {
                                                                return await fileToBase64(file);
                                                            } catch (err) {
                                                                console.error(err);
                                                                return null;
                                                            }
                                                        })
                                                    );
                                                    const validUrls = urls.filter(u => u !== null) as string[];
                                                    setFormData((prev:any) => ({
                                                        ...prev, 
                                                        images: [...(prev.images || []).filter((i: string) => !previews.includes(i)), ...validUrls]
                                                    })); 
                                                }}/>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'shipping' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto pt-6 animate-fade-in">
                                    <div className="bg-slate-50 dark:bg-[#151515] p-8 rounded-3xl border border-slate-100 dark:border-neutral-850 text-center space-y-3">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Poids net du colis (KG)</label>
                                        <div className="relative flex items-center justify-center">
                                            <input type="text" className="w-full bg-transparent font-black text-4xl dark:text-white outline-none text-center tracking-tight" value={formData.weight || ''} onChange={e => setFormData({...formData, weight: e.target.value})} placeholder="0.5"/>
                                            <span className="absolute right-6 font-extrabold text-[#0ea5e9]">kg</span>
                                        </div>
                                    </div>
                                    
                                    <div className="bg-slate-50 dark:bg-[#151515] p-8 rounded-3xl border border-slate-100 dark:border-neutral-850 text-center space-y-3">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Dimensions du carton (L X L X H CM)</label>
                                        <div className="relative flex items-center justify-center h-16">
                                            <input type="text" className="w-full bg-transparent font-black text-2xl dark:text-white outline-none text-center tracking-tight" value={formData.dimensions || ''} onChange={e => setFormData({...formData, dimensions: e.target.value})} placeholder="25 x 15 x 10"/>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Modal Action footer */}
                        <div className="p-6 border-t border-slate-150/45 dark:border-neutral-800/80 flex justify-end gap-3 bg-white dark:bg-[#1a1a1a] sticky bottom-0 z-10">
                            <button 
                                onClick={() => setShowModal(false)} 
                                className="px-6 py-4.5 text-slate-500 hover:text-slate-900 dark:text-neutral-400 dark:hover:text-white font-black uppercase text-[10px] tracking-wider rounded-2xl hover:bg-slate-50 dark:hover:bg-neutral-850 transition-all mr-auto sm:mr-0"
                            >
                                Annuler
                            </button>
                            <button 
                                onClick={handleSave} 
                                disabled={saving} 
                                className="bg-primary text-white px-12 py-4.5 rounded-2xl font-black uppercase text-[10px] tracking-wider shadow-xl shadow-primary/25 hover:brightness-110 transition flex items-center justify-center gap-2 transform active:scale-95"
                            >
                                {saving ? <Loader size={14} className="animate-spin"/> : <Save size={14}/>} 
                                Enregistrer les modifications
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            <style>{`
                @keyframes slideInUp {
                    from { transform: translate(-50%, 100px); opacity: 0; }
                    to { transform: translate(-50%, 0); opacity: 1; }
                }
                .animate-slide-in-up {
                    animation: slideInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            `}</style>
        </div>
    );
};
