import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories, saveCategories, getModels, saveModels } from '../db';
import { ArrowLeft, Save, Camera, Plus, X } from 'lucide-react';

const ModelForm = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  
  const [formData, setFormData] = useState({
    id: Date.now().toString(),
    nom: '',
    categorie_id: '',
    categorie_nom: '',
    images: [] // Tableau de base64
  });

  useEffect(() => {
    const fetchData = async () => {
      const dbCats = await getCategories();
      setCategories(dbCats);
      if (dbCats.length > 0) {
        setFormData(prev => ({ 
          ...prev, 
          categorie_id: dbCats[0].id, 
          categorie_nom: dbCats[0].nom 
        }));
      }
    };
    fetchData();
  }, []);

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

  const handleAddCategory = async () => {
    if (!newCategoryName) return;
    const newCat = { id: `cat_${Date.now()}`, nom: newCategoryName };
    const updatedCats = [...categories, newCat];
    await saveCategories(updatedCats);
    setCategories(updatedCats);
    setFormData({ ...formData, categorie_id: newCat.id, categorie_nom: newCat.nom });
    setNewCategoryName('');
    setShowNewCategory(false);
  };

  const handlePhotoCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ 
          ...formData, 
          images: [...formData.images, reader.result] 
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (idx) => {
    setFormData({ 
      ...formData, 
      images: formData.images.filter((_, i) => i !== idx) 
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.images.length === 0) {
      alert("Veuillez ajouter au moins une photo du modèle");
      return;
    }
    if (!formData.categorie_id) {
       alert("Veuillez choisir une catégorie");
       return;
    }
    const existingModels = await getModels();
    existingModels.unshift(formData);
    await saveModels(existingModels);
    navigate('/catalogue');
  };

  return (
    <div className="page-container" style={{ paddingBottom: '90px' }}>
      <header className="header flex-between">
        <button className="btn-icon" onClick={() => navigate(-1)}>
          <ArrowLeft size={24} color="var(--color-gold)" />
        </button>
        <h1>Nouveau Modèle</h1>
        <div style={{ width: 44 }}></div>
      </header>

      <div className="content-padding mt-3">
        <form onSubmit={handleSubmit} className="card">
          
          <div className="input-group">
            <label>Nom du Modèle</label>
            <input 
              type="text" 
              name="nom" 
              value={formData.nom} 
              onChange={handleInputChange} 
              required 
              placeholder="Ex: Agbada Brodé Royal" 
            />
          </div>

          <div className="input-group">
            <label>Catégorie</label>
            <div className="flex" style={{ gap: 10 }}>
              <select 
                name="categorie_id" 
                value={formData.categorie_id} 
                onChange={handleInputChange} 
                className="custom-select"
                style={{ flex: 1 }}
              >
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nom}</option>
                ))}
              </select>
              <button 
                type="button" 
                className="btn-icon" 
                onClick={() => setShowNewCategory(true)}
                style={{ background: 'var(--color-gold)', borderRadius: 8, width: 48, height: 48 }}
              >
                <Plus size={24} color="black" />
              </button>
            </div>
          </div>

          {showNewCategory && (
            <div className="card mt-2" style={{ background: 'rgba(212,175,55,0.05)', border: '1px dashed var(--color-gold)' }}>
              <label style={{ fontSize: 12 }}>Nom de la nouvelle catégorie</label>
              <div className="flex mt-2" style={{ gap: 10 }}>
                <input 
                  type="text" 
                  value={newCategoryName} 
                  onChange={(e) => setNewCategoryName(e.target.value)} 
                  placeholder="Ex: Enfants" 
                  style={{ flex: 1 }}
                />
                <button type="button" className="btn-primary" onClick={handleAddCategory} style={{ width: 'auto', padding: '0 15px' }}>OK</button>
                <button type="button" className="btn-icon" onClick={() => setShowNewCategory(false)}>
                  <X size={20} color="#FF5252" />
                </button>
              </div>
            </div>
          )}

          <div className="input-group mt-4">
            <label>Photos du Modèle ({formData.images.length})</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginTop: 10 }}>
              {formData.images.map((img, idx) => (
                <div key={idx} style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', height: 120 }}>
                  <img src={img} alt="Aperçu" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button 
                    type="button" 
                    onClick={() => removeImage(idx)}
                    style={{ position: 'absolute', top: 5, right: 5, background: '#FF5252', border: 'none', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <X size={14} color="white" />
                  </button>
                </div>
              ))}
              <label className="photo-upload-zone" style={{ height: 120, margin: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', border: '2px dashed var(--color-gold)' }}>
                <Camera size={24} color="var(--color-gold)" />
                <span style={{ fontSize: 10, color: 'var(--color-gold)', marginTop: 5 }}>Ajouter Photo</span>
                <input type="file" accept="image/*" capture="environment" onChange={handlePhotoCapture} style={{ display: 'none' }} />
              </label>
            </div>
          </div>

          <button type="submit" className="btn-primary mt-4">
            <Save size={20} />
            Publier dans le Catalogue
          </button>
        </form>
      </div>
    </div>
  );
};

export default ModelForm;
