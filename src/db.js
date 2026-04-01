import localforage from 'localforage';
import { supabase } from './supabaseClient';

// Instances IndexedDB locales
export const db = localforage.createInstance({
  name: "MetierCoutureDB",
  storeName: "data_atelier"
});

const syncWithCloud = async (key, data) => {
  if (!navigator.onLine) return; // Ne pas essayer si on sait qu'on est hors-ligne
  try {
    const { error } = await supabase
      .from(key)
      .upsert(data, { onConflict: 'id' });
    
    if (error) console.error(`Erreur de synchro Cloud (${key}):`, error.message);
  } catch (err) {
    console.warn("Échec de synchro Cloud (serveur injoignable).");
  }
};

// --- SYNCHRONISATION GLOBALE ---
export const syncAllData = async () => {
  if (!navigator.onLine) return;
  console.log("Démarrage de la synchronisation globale...");
  
  const tables = ['clients', 'orders', 'inventory', 'categories', 'models', 'settings'];
  for (const table of tables) {
    try {
      const data = await db.getItem(table);
      if (data) {
        // Pour settings, c'est un objet unique, pour les autres c'est un tableau
        const payload = table === 'settings' ? [data] : data;
        await syncWithCloud(table, payload);
      }
    } catch (err) {
      console.error(`Erreur synchro table ${table}:`, err);
    }
  }
  console.log("Synchronisation terminée.");
};

const deleteFromCloud = async (key, id) => {
  try {
    const { error } = await supabase
      .from(key)
      .delete()
      .eq('id', id);
    if (error) console.error(`Erreur de suppression Cloud (${key}):`, error.message);
  } catch (err) {
    console.warn("Mode hors-ligne détecté.");
  }
};

// --- CLIENTS ---
export const getClients = async () => {
  const clients = await db.getItem('clients');
  return clients || [];
};

export const saveClients = async (clients) => {
  await db.setItem('clients', clients);
  await syncWithCloud('clients', clients);
};

// --- COMMANDES ---
export const getOrders = async () => {
  const orders = await db.getItem('orders');
  return orders || [];
};

export const saveOrders = async (orders) => {
  await db.setItem('orders', orders);
  await syncWithCloud('orders', orders);
};

// --- STOCKS (INVENTAIRE) ---
export const getInventory = async () => {
  const items = await db.getItem('inventory');
  return items || [];
};

export const saveInventory = async (items) => {
  await db.setItem('inventory', items);
  await syncWithCloud('inventory', items);
};

// --- CATÉGORIES ---
export const getCategories = async () => {
  const categories = await db.getItem('categories');
  return categories || [];
};

export const saveCategories = async (categories) => {
  await db.setItem('categories', categories);
  await syncWithCloud('categories', categories);
};

// --- MODÈLES (CATALOGUE) ---
export const getModels = async () => {
  // 1. Charger modèles locaux
  let localModels = await db.getItem('models') || [];
  
  // 2. Récupérer les réglages pour l'ID d'atelier
  const settings = await getSettings();
  const atelier_id = settings?.atelier_id;

  // 3. AUTO-FIX : Si des modèles n'ont pas d'ID d'atelier, on leur attribue et on synchronise
  const needsUpdate = localModels.some(m => !m.is_global && !m.atelier_id);
  if (atelier_id && needsUpdate) {
    localModels = localModels.map(m => (!m.is_global && !m.atelier_id) ? { ...m, atelier_id } : m);
    await saveModels(localModels);
  }
  
  // 4. Charger modèles universels (Directement de Supabase car ils changent pour tout le monde)
  try {
    const { data: globalModels, error } = await supabase
      .from('models')
      .select('*')
      .eq('is_global', true);
    
    if (error) throw error;
    
    // Fusionner les listes (Universels en premier pour l'inspiration)
    return [...(globalModels || []), ...localModels];
  } catch (err) {
    console.warn("Synchro Modèles Universels échouée.");
    return localModels;
  }
};

export const saveModels = async (models) => {
  const settings = await getSettings();
  const atelier_id = settings?.atelier_id;
  
  // On ne sauvegarde localement que ce qui n'est pas global
  // Et on attache l'atelier_id pour le cloud
  const localOnlyWithId = models
    .filter(m => !m.is_global)
    .map(m => ({ ...m, atelier_id }));
    
  await db.setItem('models', localOnlyWithId);
  await syncWithCloud('models', localOnlyWithId);
};

export const saveGlobalModel = async (model) => {
  // Uniquement utilisé par l'admin (MeromeFred)
  await syncWithCloud('models', [model]);
};

export const deleteModelById = async (id, isGlobal) => {
  if (isGlobal) {
    // Seul l'admin devrait pouvoir supprimer un modèle global
    await deleteFromCloud('models', id);
  } else {
    const models = await db.getItem('models') || [];
    const updated = models.filter(m => m.id !== id);
    await db.setItem('models', updated);
    await deleteFromCloud('models', id);
  }
};

// --- RÉGLAGES (ATELIER) ---
export const getSettings = async () => {
  const settings = await db.getItem('settings');
  if (!settings) {
    const defaultSettings = { 
      atelier_nom: 'MaCout Atelier', 
      atelier_adresse: 'Cotonou, Bénin', 
      atelier_logo: null,
      atelier_phone: '',
      atelier_pin: '787898',
      atelier_secret_question: 'Nom de votre premier maître couturier',
      atelier_secret_answer: '',
      atelier_id: `atelier_${Math.random().toString(36).substr(2, 9)}`
    };
    await saveSettings(defaultSettings);
    return defaultSettings;
  }
  // S'assurer qu'un ID existe (pour les anciens utilisateurs)
  if (!settings.atelier_id) {
    settings.atelier_id = `atelier_${Math.random().toString(36).substr(2, 9)}`;
    await saveSettings(settings);
  }
  if (!settings.atelier_pin) {
    settings.atelier_pin = '787898';
    await saveSettings(settings);
  }
  return settings;
};

export const saveSettings = async (settings) => {
  const config = { ...settings, id: 'main_config' };
  await db.setItem('settings', config);
  await syncWithCloud('settings', [config]);
};

// --- FONCTIONS DE PARTAGE PUBLIC ---
export const getSharedModel = async (id) => {
  const { data, error } = await supabase
    .from('models')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
};

export const getSharedCatalogue = async (atelierId) => {
  const { data, error } = await supabase
    .from('models')
    .select('*')
    .eq('atelier_id', atelierId)
    .eq('is_global', false);
  if (error) throw error;
  return data;
};

export const getAtelierInfo = async (atelierId) => {
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .eq('atelier_id', atelierId)
    .single();
  // On ne throw pas d'erreur ici pour permettre un affichage même sans config exacte
  return data || null;
};
