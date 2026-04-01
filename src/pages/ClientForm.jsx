import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { saveClients, getClients } from '../db';
import { ArrowLeft, Save, CircleHelp, X, Camera, User } from 'lucide-react';

const ClientForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    id: Date.now().toString(),
    nom: '',
    telephone: '',
    genre: 'Homme',
    photo: '',
    mesures: {}
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [currentGuide, setCurrentGuide] = useState({ title: '', img: '' });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, photo: reader.result }); // Base64
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMesureChange = (e) => {
    setFormData({
      ...formData,
      mesures: { ...formData.mesures, [e.target.name]: e.target.value }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const existing = await getClients();
    existing.push(formData);
    await saveClients(existing);
    navigate('/clients');
  };

  const openGuide = (label, name) => {
    let imgSrc = "";
    if (name === 'epaules') imgSrc = "/brain/4e4c9344-46b4-4bc3-88ec-6453b10eb769/guide_mesure_epaule_homme_1774873225571.png";
    if (name === 'taille') imgSrc = "/brain/4e4c9344-46b4-4bc3-88ec-6453b10eb769/guide_mesure_taille_femme_1774873260746.png";
    setCurrentGuide({ title: label, img: imgSrc });
    setModalOpen(true);
  };

  const champsHomme = [
    { label: 'Epaules', name: 'epaules' },
    { label: 'Manche', name: 'manche' },
    { label: 'Poitrine', name: 'poitrine' },
    { label: 'Longueur Haut', name: 'longueur_haut' },
    { label: 'Ceinture', name: 'ceinture' },
    { label: 'Longueur Pantalon', name: 'longueur_pantalon' }
  ];

  const champsFemme = [
    { label: 'Epaules', name: 'epaules' },
    { label: 'Manche', name: 'manche' },
    { label: 'Poitrine', name: 'poitrine' },
    { label: 'Tour de Taille', name: 'taille' },
    { label: 'Bassin', name: 'bassin' },
    { label: 'Longueur Robe', name: 'longueur_robe' }
  ];

  const champsActuels = formData.genre === 'Homme' ? champsHomme : champsFemme;

  return (
    <div className="page-container" style={{ paddingBottom: '90px' }}>
      <header className="header flex-between">
        <button className="btn-icon" onClick={() => navigate(-1)}>
          <ArrowLeft size={24} color="var(--color-gold)" />
        </button>
        <h1>Nouveau Client</h1>
        <div style={{ width: 44 }}></div>
      </header>

      <div className="content-padding mt-3">
        <form onSubmit={handleSubmit} className="card">
          <h2 style={{ marginBottom: 15 }}>Profil</h2>
          
          <div className="flex-center mb-4">
             <label className="client-photo-upload">
                {formData.photo ? (
                  <img src={formData.photo} alt="Client" className="client-avatar-preview" />
                ) : (
                  <div className="avatar-placeholder">
                    <User size={32} color="var(--color-gray)" />
                    <div className="camera-badge"><Camera size={12} /></div>
                  </div>
                )}
                <input type="file" accept="image/*" capture="user" onChange={handlePhotoCapture} style={{ display: 'none' }} />
             </label>
          </div>

          <div className="input-group">
            <label>Nom & Prénom</label>
            <input type="text" name="nom" required placeholder="Ex: Jean Dupont" onChange={handleInputChange} />
          </div>
          <div className="input-group">
            <label>N° WhatsApp</label>
            <input type="tel" name="telephone" required placeholder="+229 97 00 00 00" onChange={handleInputChange} />
          </div>
          <div className="input-group">
            <label>Sexe</label>
            <div className="genre-toggle">
              <button type="button" className={`toggle-btn ${formData.genre === 'Homme' ? 'active' : ''}`} onClick={() => setFormData({ ...formData, genre: 'Homme', mesures: {} })}>Homme</button>
              <button type="button" className={`toggle-btn ${formData.genre === 'Femme' ? 'active' : ''}`} onClick={() => setFormData({ ...formData, genre: 'Femme', mesures: {} })}>Femme</button>
            </div>
          </div>
          
          <hr className="divider" />
          <h2 style={{ marginBottom: 15 }}>Carnet de Mesures</h2>
          <div className="mesures-grid">
            {champsActuels.map(champ => (
              <div key={champ.name} className="input-group">
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <label className="mesure-label">{champ.label}</label>
                  {(champ.name === 'epaules' || champ.name === 'taille') && (
                    <span className="help-icon" onClick={() => openGuide(champ.label, champ.name)}>
                      <CircleHelp size={12} />
                    </span>
                  )}
                </div>
                <div className="mesure-input-wrapper">
                  <input type="number" step="0.1" name={champ.name} placeholder="0" value={formData.mesures[champ.name] || ''} onChange={handleMesureChange} />
                  <span>cm</span>
                </div>
              </div>
            ))}
          </div>

          <button type="submit" className="btn-primary mt-4">
            <Save size={20} /> Enregistrer le client
          </button>
        </form>
      </div>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="flex-between">
              <h3>{currentGuide.title}</h3>
              <X size={20} className="close-btn" onClick={() => setModalOpen(false)} style={{ cursor: 'pointer', color: 'var(--color-gray)' }} />
            </div>
            {currentGuide.img ? (
              <img src={currentGuide.img} alt={currentGuide.title} className="guide-image" />
            ) : (
              <p style={{ color: 'var(--color-gray)', padding: '20px 0' }}>Guide bientôt disponible.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientForm;
