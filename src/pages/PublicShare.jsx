import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getSharedModel, getSharedCatalogue, getAtelierInfo } from '../db';
import { Share2, MessageCircle, MapPin, ChevronLeft, ChevronRight, X, ImageIcon, Phone } from 'lucide-react';

const PublicShare = () => {
  const { id, atelierId } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [model, setModel] = useState(null);
  const [catalogue, setCatalogue] = useState([]);
  const [atelier, setAtelier] = useState(null);
  
  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [zoomImg, setZoomImg] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        if (id) {
          // Partage d'un seul modèle
          const data = await getSharedModel(id);
          setModel(data);
          if (data?.atelier_id) {
            const atelierData = await getAtelierInfo(data.atelier_id);
            setAtelier(atelierData);
          }
        } else if (atelierId) {
          // Partage du catalogue complet
          const [catalogueData, atelierData] = await Promise.all([
            getSharedCatalogue(atelierId),
            getAtelierInfo(atelierId)
          ]);
          setCatalogue(catalogueData);
          setAtelier(atelierData);
        }
      } catch (err) {
        console.error("Erreur de chargement public:", err);
        setError("Impossible de charger les données. Le lien est peut-être expiré ou incorrect.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, atelierId]);

  const handleWhatsApp = (targetModel) => {
    if (!atelier?.atelier_phone && !atelier?.phone) {
       alert("Cet atelier n'a pas encore configuré son numéro WhatsApp.");
       return;
    }
    const phone = atelier.atelier_phone || atelier.phone;
    const cleanPhone = phone.replace(/\D/g, '');
    const message = encodeURIComponent(`Bonjour ! Je suis intéressé(e) par ce modèle : ${targetModel.nom} (Catégorie: ${targetModel.categorie_nom}). Est-il disponible ?`);
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  if (loading) {
    return (
      <div className="page-container premium-bg" style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="loader-gold"></div>
        <p style={{ marginTop: 20, color: 'var(--color-gold)' }}>Chargement de l'élégance...</p>
      </div>
    );
  }

  if (error || (!model && catalogue.length === 0)) {
    return (
      <div className="page-container premium-bg" style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 20 }}>
        <div className="card">
          <X size={48} color="#FF5252" style={{ margin: '0 auto 15px' }} />
          <h2 style={{ color: 'white' }}>Oups !</h2>
          <p style={{ color: 'var(--color-gray)' }}>{error || "Rien à afficher ici."}</p>
          <button className="btn-primary mt-4" onClick={() => navigate('/')}>Retour à l'accueil</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container premium-bg" style={{ minHeight: '100vh', paddingBottom: 40 }}>
      {/* Header avec Info Atelier */}
      <header className="header" style={{ textAlign: 'center', padding: '30px 20px', borderBottom: '1px solid rgba(212,175,55,0.3)' }}>
        {atelier?.atelier_logo ? (
          <img src={atelier.atelier_logo} alt="Logo" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-gold)', margin: '0 auto 15px' }} />
        ) : (
          <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--color-black-light)', border: '1px solid var(--color-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px' }}>
             <ImageIcon size={30} color="var(--color-gold)" />
          </div>
        )}
        <h1 className="text-gold" style={{ fontSize: 22, marginBottom: 5 }}>{atelier?.atelier_nom || "MaCout Atelier"}</h1>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 15, color: 'var(--color-gray)', fontSize: 13 }}>
          {atelier?.atelier_adresse && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={14} color="var(--color-gold)" /> {atelier.atelier_adresse}
            </span>
          )}
          {(atelier?.atelier_phone || atelier?.phone) && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Phone size={14} color="var(--color-gold)" /> {atelier.atelier_phone || atelier.phone}
            </span>
          )}
        </div>
      </header>

      <div className="content-padding mt-4">
        {model ? (
          /* VUE MODÈLE UNIQUE */
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ position: 'relative', height: '450px', background: '#000' }}>
              <img 
                src={model.images[selectedImgIdx]} 
                alt={model.nom} 
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onClick={() => setZoomImg(model.images[selectedImgIdx])}
              />
              {model.images.length > 1 && (
                <div style={{ position: 'absolute', bottom: 20, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 8 }}>
                  {model.images.map((_, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => setSelectedImgIdx(idx)}
                      style={{ width: 10, height: 10, borderRadius: '50%', cursor: 'pointer', background: selectedImgIdx === idx ? 'var(--color-gold)' : 'rgba(255,255,255,0.3)', border: '1px solid rgba(0,0,0,0.5)' }} 
                    />
                  ))}
                </div>
              )}
            </div>
            
            <div style={{ padding: 25 }}>
              <div className="flex-between">
                <div>
                  <span style={{ color: 'var(--color-gold)', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>{model.categorie_nom}</span>
                  <h2 style={{ fontSize: 24, margin: '5px 0', color: 'white' }}>{model.nom}</h2>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                   <button className="btn-icon" onClick={() => handleWhatsApp(model)} style={{ background: '#25D366', border: 'none' }}>
                     <MessageCircle size={24} color="white" />
                   </button>
                </div>
              </div>
              
              <p style={{ color: 'var(--color-gray)', marginTop: 15, lineHeight: '1.6' }}>
                Ce modèle exclusif a été réalisé par notre atelier. Pour toute commande ou personnalisation, n'hésitez pas à nous contacter directement.
              </p>
              
              <button className="btn-primary mt-4" onClick={() => handleWhatsApp(model)}>
                <MessageCircle size={20} />
                Commander ce modèle sur WhatsApp
              </button>
            </div>
          </div>
        ) : (
          /* VUE CATALOGUE COMPLET */
          <>
            <h3 className="section-title" style={{ textAlign: 'center', marginBottom: 25 }}>Notre Catalogue de Créations</h3>
            <div className="vitrine-grid">
              {catalogue.map(m => (
                <div key={m.id} className="vitrine-item card" style={{ padding: 0, position: 'relative' }} onClick={() => navigate(`/share/model/${m.id}`)}>
                  <img src={m.images[0]} alt={m.nom} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', background: 'linear-gradient(transparent, rgba(0,0,0,0.9))', padding: '15px 10px' }}>
                    <strong style={{ fontSize: 13, display: 'block', color: 'white' }}>{m.nom}</strong>
                    <span style={{ fontSize: 10, color: 'var(--color-gold)' }}>{m.categorie_nom}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <footer style={{ textAlign: 'center', marginTop: 50, padding: 20, color: 'var(--color-gray)', fontSize: 11 }}>
        <p>Propulsé par MaCout Pro • Excellence en Couture</p>
      </footer>

      {/* ZOOM MODAL */}
      {zoomImg && (
        <div className="zoom-overlay" onClick={() => setZoomImg(null)} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.95)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img src={zoomImg} style={{ maxWidth: '95%', maxHeight: '95%', objectFit: 'contain' }} />
          <button style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none' }}>
            <X size={32} color="white" />
          </button>
        </div>
      )}
    </div>
  );
};

export default PublicShare;
