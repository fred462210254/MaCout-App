import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getModels, getCategories, deleteModelById, getSettings } from '../db';
import { Heart, Plus, Trash2, Image as ImageIcon, X, ChevronLeft, ChevronRight, Star, Share2, MessageCircle, Facebook, Copy } from 'lucide-react';

const Catalogue = () => {
  const navigate = useNavigate();
  const [activeCat, setActiveCat] = useState('Tous');
  const [categories, setCategories] = useState(['Tous']);
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [atelierId, setAtelierId] = useState(null);
  
  const [selectedModel, setSelectedModel] = useState(null);
  const [sharingModel, setSharingModel] = useState(null);
  const [currentImgIdx, setCurrentImgIdx] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      const dbCats = await getCategories();
      const dbModels = await getModels();
      const settings = await getSettings();
      setAtelierId(settings?.atelier_id);
      const catNames = ['Tous', ...dbCats.map(c => c.nom)];
      setCategories(catNames);
      setModels(dbModels);
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleShareModelClick = (e, modele) => {
    e.stopPropagation();
    setSharingModel(modele);
  };

  const executeShare = async (platform) => {
    if (!sharingModel) return;
    const url = `${window.location.origin}${window.location.pathname}#/share/model/${sharingModel.id}`;
    const text = `Modèle : ${sharingModel.nom}\nCatégorie : ${sharingModel.categorie_nom}\n\nDécouvrez ce modèle chez MaCout !`;

    if (platform === 'whatsapp') {
      // Tentative de partage direct de TOUTES les images (Mobile)
      try {
        if (navigator.share && sharingModel.images.length > 0) {
          const filePromises = sharingModel.images.map(async (imgBase64, index) => {
            const res = await fetch(imgBase64);
            const blob = await res.blob();
            return new File([blob], `${sharingModel.nom}_${index + 1}.jpg`, { type: 'image/jpeg' });
          });
          
          const files = await Promise.all(filePromises);
          
          if (navigator.canShare && navigator.canShare({ files })) {
            await navigator.share({
              files: files,
              title: sharingModel.nom,
              text: `${text} \n\nVoir en ligne : ${url}`,
            });
            setSharingModel(null);
            return;
          }
        }
      } catch (err) { console.log("Partage multi-fichiers non supporté", err); }
      
      // Fallback lien WhatsApp si le partage de fichiers échoue
      window.open(`https://wa.me/?text=${encodeURIComponent(text + "\n\nLien : " + url)}`, '_blank');
    } 
    else if (platform === 'facebook') {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
    } 
    else if (platform === 'copy') {
      navigator.clipboard.writeText(url);
      alert("Lien copié !");
    }
    
    setSharingModel(null);
  };

  const handleShareCatalogue = async () => {
    if (!atelierId) return alert("ID d'atelier introuvable.");
    const settings = await getSettings();
    const atelierNom = settings?.atelier_nom || "Mon Atelier";
    const url = `${window.location.origin}${window.location.pathname}#/share/catalogue/${atelierId}`;
    const text = `Bienvenue chez ${atelierNom} !\nDécouvrez l'ensemble de mes créations et modèles dans mon catalogue numérique.`;
    
    if (navigator.share) {
      try {
        const shareData = {
          title: atelierNom,
          text: text,
          url: url
        };
        
        // Si un logo existe, on peut essayer de le partager aussi
        if (settings.atelier_logo) {
          const res = await fetch(settings.atelier_logo);
          const blob = await res.blob();
          const file = new File([blob], 'logo.jpg', { type: 'image/jpeg' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            shareData.files = [file];
          }
        }
        
        await navigator.share(shareData);
      } catch (err) {
        console.log("Erreur partage catalogue", err);
      }
    } else {
      navigator.clipboard.writeText(url);
      alert("Lien du catalogue copié !");
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm("Supprimer ce modèle du catalogue ?")) {
      await deleteModelById(id, false);
      setModels(models.filter(m => m.id !== id));
    }
  };

  const openDetail = (modele) => {
    setSelectedModel(modele);
    setCurrentImgIdx(0);
  };

  const nextImg = (e) => {
    e.stopPropagation();
    if (selectedModel?.images) {
      setCurrentImgIdx((prev) => (prev + 1) % selectedModel.images.length);
    }
  };

  const prevImg = (e) => {
    e.stopPropagation();
    if (selectedModel?.images) {
      setCurrentImgIdx((prev) => (prev - 1 + selectedModel.images.length) % selectedModel.images.length);
    }
  };

  const displayModels = activeCat === 'Tous' 
    ? models 
    : models.filter(m => m.categorie_nom === activeCat);

  return (
    <div className="page-container premium-bg" style={{ paddingBottom: '110px' }}>
      <header className="header flex-between">
        <div>
          <h1 className="text-gold">Modèles</h1>
          <p style={{ color: 'var(--color-gray)', fontSize: 12 }}>Tendances & Inspirations</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-icon" onClick={handleShareCatalogue} style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid var(--color-gold)' }} title="Partager mon catalogue">
            <Share2 size={22} color="var(--color-gold)" />
          </button>
          <button className="btn-icon" onClick={() => navigate('/catalogue/new')} style={{ background: 'var(--color-gold)', border: 'none' }}>
            <Plus size={24} color="black" />
          </button>
        </div>
      </header>
      
      <div className="content-padding mt-3">
        <div className="category-pills" style={{ display: 'flex', overflowX: 'auto', gap: 10, paddingBottom: 10, scrollbarWidth: 'none' }}>
          {categories.map(cat => (
             <span key={cat} className={`pill ${activeCat === cat ? 'active' : ''}`} onClick={() => setActiveCat(cat)} style={{ whiteSpace: 'nowrap', cursor: 'pointer' }}>
               {cat}
             </span>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', marginTop: 50, color: 'var(--color-gray)' }}>Chargement...</div>
        ) : displayModels.length === 0 ? (
          <div className="card mt-4" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <ImageIcon size={48} color="var(--color-gray)" style={{ margin: '0 auto 15px', opacity: 0.3 }} />
            <p>Aucun modèle ici.</p>
          </div>
        ) : (
          <div className="catalogue-grid mt-4" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }}>
            {displayModels.map(modele => (
              <div key={modele.id} className="modele-card card" style={{ padding: 0, overflow: 'hidden' }} onClick={() => openDetail(modele)}>
                <div style={{ position: 'relative', height: '350px' }}>
                  <img src={modele.images[0]} alt={modele.nom} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  {modele.is_global && (
                    <div style={{ position: 'absolute', top: 15, left: 15, background: 'rgba(0,0,0,0.6)', padding: '5px 10px', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 5, border: '1px solid var(--color-gold)' }}>
                      <Star size={12} fill="var(--color-gold)" color="var(--color-gold)" />
                      <span style={{ fontSize: 10, color: 'var(--color-gold)', fontWeight: 'bold' }}>TENDANCE MACOUT</span>
                    </div>
                  )}
                  {modele.images.length > 1 && (
                    <div style={{ position: 'absolute', bottom: 10, right: 10, background: 'rgba(0,0,0,0.6)', padding: '2px 8px', borderRadius: 10, fontSize: 10, color: 'white' }}>
                      +{modele.images.length - 1} photos
                    </div>
                  )}
                  {!modele.is_global && (
                    <button onClick={(e) => handleDelete(e, modele.id)} style={{ position: 'absolute', top: 15, right: 15, background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Trash2 size={18} color="#FF5252" />
                    </button>
                  )}
                </div>
                <div className="modele-info flex-between" style={{ padding: 15 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18, color: 'white' }}>{modele.nom}</h3>
                    <span style={{ fontSize: 13, color: 'var(--color-gold)' }}>{modele.categorie_nom}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-icon" onClick={(e) => handleShareModelClick(e, modele)} style={{ width: 38, height: 38 }}>
                      <Share2 size={18} color="var(--color-gold)" />
                    </button>
                    <button className="btn-icon" style={{ width: 38, height: 38 }}>
                      <Heart size={18} color="var(--color-gold)" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ZOOM PLEIN ÉCRAN */}
      {selectedModel && (
        <div 
          className="zoom-overlay" 
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'black', zIndex: 9999, display: 'flex', flexDirection: 'column' }}
          onClick={() => setSelectedModel(null)}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '20px', zIndex: 10 }}>
            <div>
              <h2 style={{ fontSize: 18, margin: 0, color: 'white' }}>{selectedModel.nom}</h2>
              <span style={{ fontSize: 12, color: 'var(--color-gold)' }}>{selectedModel.categorie_nom}</span>
            </div>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setSelectedModel(null)}>
              <X size={32} color="white" />
            </button>
          </div>

          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <img 
              src={selectedModel.images[currentImgIdx]} 
              alt="Zoom" 
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} 
              onClick={(e) => e.stopPropagation()}
            />
            {selectedModel.images.length > 1 && (
              <>
                <button onClick={prevImg} style={{ position: 'absolute', left: 10, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 50, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronLeft size={32} color="white" />
                </button>
                <button onClick={nextImg} style={{ position: 'absolute', right: 10, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 50, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronRight size={32} color="white" />
                </button>
              </>
            )}
          </div>

          {selectedModel.images.length > 1 && (
            <div style={{ padding: '20px', display: 'flex', justifyContent: 'center', gap: 8 }}>
              {selectedModel.images.map((_, idx) => (
                <div key={idx} style={{ width: 8, height: 8, borderRadius: '50%', background: currentImgIdx === idx ? 'var(--color-gold)' : 'rgba(255,255,255,0.2)' }} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODALE DE CHOIX DE PARTAGE */}
      {sharingModel && (
        <div className="share-modal-backdrop" onClick={() => setSharingModel(null)}>
          <div className="share-modal" onClick={e => e.stopPropagation()}>
            <div className="flex-between" style={{ marginBottom: 20 }}>
              <h3 style={{ margin: 0, color: 'white', fontSize: 18 }}>Partager le modèle</h3>
              <button 
                onClick={() => setSharingModel(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={24} color="var(--color-gray)" />
              </button>
            </div>
            
            <p style={{ color: 'var(--color-gray)', fontSize: 13, marginBottom: 20 }}>
              Choisissez comment vous souhaitez diffuser ce modèle.
            </p>

            <div className="share-grid">
              <button className="share-option" onClick={() => executeShare('whatsapp')}>
                <div className="share-icon-wrapper" style={{ borderColor: '#25D366' }}>
                  <MessageCircle size={30} color="#25D366" />
                </div>
                <span className="share-label">WhatsApp</span>
              </button>
              
              <button className="share-option" onClick={() => executeShare('facebook')}>
                <div className="share-icon-wrapper" style={{ borderColor: '#1877F2' }}>
                  <Facebook size={30} color="#1877F2" />
                </div>
                <span className="share-label">Facebook</span>
              </button>

              <button className="share-option" onClick={() => executeShare('copy')}>
                <div className="share-icon-wrapper" style={{ borderColor: 'var(--color-gold)' }}>
                  <Copy size={26} color="var(--color-gold)" />
                </div>
                <span className="share-label">Copier Lien</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Catalogue;
