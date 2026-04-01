import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories, saveCategories, saveGlobalModel, getModels, deleteModelById } from '../db';
import { ArrowLeft, Save, Camera, Plus, X, Star, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [credentials, setCredentials] = useState({ user: '', code: '' });
  
  const [categories, setCategories] = useState([]);
  const [globalModels, setGlobalModels] = useState([]);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    id: `global_${Date.now()}`,
    nom: '',
    categorie_id: '',
    categorie_nom: '',
    images: [],
    is_global: true,
    creator_id: 'MeromeFred'
  });

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const fetchData = async () => {
    const cats = await getCategories();
    const allModels = await getModels();
    setCategories(cats);
    setGlobalModels(allModels.filter(m => m.is_global));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (credentials.user === 'MeromeFred' && credentials.code === '787898') {
      setIsAdmin(true);
    } else {
      alert("Identifiants incorrects, réservé au créateur MaCout.");
    }
  };

  const handleInputChange = (e) => {
    const field = e.target.name;
    const value = e.target.value;
    if (field === 'categorie_id') {
      const selectedCat = categories.find(c => c.id === value);
      setFormData({ ...formData, [field]: value, categorie_nom: selectedCat ? selectedCat.nom : '' });
    } else {
      setFormData({ ...formData, [field]: value });
    }
  };

  const handlePhotoCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, images: [...formData.images, reader.result] });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.images.length === 0) return alert("Photo obligatoire");
    await saveGlobalModel(formData);
    setFormData({
      id: `global_${Date.now()}`,
      nom: '',
      categorie_id: '',
      categorie_nom: '',
      images: [],
      is_global: true,
      creator_id: 'MeromeFred'
    });
    alert("Modèle Universel Publié ! ⭐");
    fetchData();
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Supprimer définitivement ce modèle universel pour tout le monde ?")) {
      await deleteModelById(id, true);
      setGlobalModels(globalModels.filter(m => m.id !== id));
    }
  };

  if (!isAdmin) {
    return (
      <div className="page-container premium-bg" style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <form onSubmit={handleLogin} className="card" style={{ width: '90%', maxWidth: 350, border: '1px solid var(--color-gold)' }}>
          <div style={{ textAlign: 'center', marginBottom: 30 }}>
             <Star size={48} color="var(--color-gold)" style={{ margin: '0 auto 10px' }} />
             <h1 className="text-gold" style={{ fontSize: 20 }}>Espace Créateur</h1>
             <p style={{ color: 'var(--color-gray)', fontSize: 12 }}>Accès réservé à MeromeFred</p>
          </div>
          <div className="input-group">
            <label>Utilisateur</label>
            <input type="text" value={credentials.user} onChange={(e) => setCredentials({...credentials, user: e.target.value})} required />
          </div>
          <div className="input-group">
            <label>Code Secret</label>
            <input type="password" value={credentials.code} onChange={(e) => setCredentials({...credentials, code: e.target.value})} required />
          </div>
          <button type="submit" className="btn-primary mt-4">Se Connecter</button>
          <button type="button" className="btn-secondary mt-2" onClick={() => navigate(-1)}>Retour</button>
        </form>
      </div>
    );
  }

  return (
    <div className="page-container premium-bg" style={{ paddingBottom: '90px' }}>
      <header className="header flex-between">
        <button className="btn-icon" onClick={() => navigate(-1)}><ArrowLeft size={24} color="var(--color-gold)" /></button>
        <h1 className="text-gold" style={{ fontSize: 18 }}>Tendances MaCout</h1>
        <button className="btn-icon" onClick={() => setShowForm(!showForm)} style={{ background: 'var(--color-gold)' }}>
          {showForm ? <X size={24} color="black" /> : <Plus size={24} color="black" />}
        </button>
      </header>

      <div className="content-padding mt-3">
        {showForm && (
          <form onSubmit={handleSubmit} className="card mb-4" style={{ background: 'rgba(212,175,55,0.05)', border: '1px solid var(--color-gold)' }}>
            <h3 style={{ marginBottom: 15, color: 'var(--color-gold)' }}>Publier une Inspiration Globale</h3>
            <div className="input-group">
              <label>Nom du Modèle</label>
              <input type="text" name="nom" value={formData.nom} onChange={handleInputChange} required />
            </div>
            <div className="input-group">
              <label>Catégorie</label>
              <select name="categorie_id" value={formData.categorie_id} onChange={handleInputChange} className="custom-select" required>
                <option value="">Choisir</option>
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.nom}</option>)}
              </select>
            </div>
            <label className="photo-upload-zone mt-3">
              {formData.images.length > 0 ? (
                <img src={formData.images[0]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <Camera size={24} color="var(--color-gold)" />
                  <p style={{ fontSize: 10, color: 'var(--color-gold)' }}>Ajouter Image</p>
                </div>
              )}
              <input type="file" onChange={handlePhotoCapture} style={{ display: 'none' }} />
            </label>
            <button type="submit" className="btn-primary mt-4">Diffuser à tous les ateliers</button>
          </form>
        )}

        <h3 className="section-title">Modèles Universels En Ligne ({globalModels.length})</h3>
        <div className="grid mt-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 15 }}>
           {globalModels.map(m => (
             <div key={m.id} className="card" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
                <img src={m.images[0]} style={{ width: '100%', height: 120, objectFit: 'cover' }} />
                <div style={{ padding: 10 }}>
                   <strong style={{ fontSize: 12, display: 'block' }}>{m.nom}</strong>
                   <span style={{ fontSize: 10, color: 'var(--color-gold)' }}>{m.categorie_nom}</span>
                </div>
                <button 
                  onClick={() => handleDelete(m.id)}
                  style={{ position: 'absolute', top: 5, right: 5, background: '#FF5252', border: 'none', borderRadius: 4, padding: 5 }}
                >
                  <Trash2 size={14} color="white" />
                </button>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
