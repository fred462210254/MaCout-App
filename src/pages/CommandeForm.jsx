import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClients, saveOrders, getOrders } from '../db';
import { ArrowLeft, Camera, Save, Search, User, X } from 'lucide-react';

const CommandeForm = () => {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedClientName, setSelectedClientName] = useState('');
  const dropdownRef = useRef(null);

  const [formData, setFormData] = useState({
    id: Date.now().toString(),
    clientId: '',
    photoTissu: '',
    prixTotal: '',
    acompte: '',
    dateLivraison: '',
    statut: 'En coupe'
  });

  useEffect(() => {
    const fetchClients = async () => {
      const data = await getClients();
      setClients(data);
    };
    fetchClients();

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const results = clients.filter(c => 
      c.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.telephone.includes(searchTerm)
    );
    setFilteredClients(results);
  }, [searchTerm, clients]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const selectClient = (client) => {
    setFormData({ ...formData, clientId: client.id });
    setSelectedClientName(client.nom);
    setSearchTerm('');
    setShowDropdown(false);
  };

  const handlePhotoCapture = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, photoTissu: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.clientId) {
      alert("Veuillez sélectionner un client");
      return;
    }
    const existingOrders = await getOrders();
    existingOrders.push(formData);
    await saveOrders(existingOrders);
    navigate('/');
  };

  const resteAPayer = (parseFloat(formData.prixTotal || 0) - parseFloat(formData.acompte || 0)).toFixed(0);

  return (
    <div className="page-container" style={{ paddingBottom: '90px' }}>
      <header className="header flex-between" style={{ paddingBottom: '10px' }}>
        <button className="btn-icon" onClick={() => navigate(-1)}>
          <ArrowLeft size={24} color="var(--color-gold)" />
        </button>
        <h1>Nouvelle Commande</h1>
        <div style={{ width: 44 }}></div>
      </header>

      <div className="content-padding mt-3">
        <form onSubmit={handleSubmit} className="card">
          
          {/* CLIENT SEARCHABLE SELECT */}
          <div className="input-group">
            <label>Client</label>
            <div className="searchable-select-container" ref={dropdownRef}>
              <div className="search-bar" style={{ marginBottom: 0, border: formData.clientId ? '1px solid var(--color-gold)' : '' }}>
                {formData.clientId ? (
                   <div className="flex-between" style={{ width: '100%' }}>
                     <div className="flex" style={{ gap: 10, alignItems: 'center' }}>
                       <User size={16} color="var(--color-gold)" />
                       <strong>{selectedClientName}</strong>
                     </div>
                     <X size={18} color="var(--color-gray)" style={{ cursor: 'pointer' }} onClick={() => setFormData({...formData, clientId: ''})} />
                   </div>
                ) : (
                  <>
                    <Search size={18} color="var(--color-gray)" />
                    <input 
                      type="text" 
                      placeholder="Rechercher client..." 
                      value={searchTerm}
                      onFocus={() => setShowDropdown(true)}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{ background: 'none', border: 'none', color: 'white', width: '100%' }}
                    />
                  </>
                )}
              </div>

              {showDropdown && !formData.clientId && (
                <div className="search-results-dropdown">
                  {filteredClients.length === 0 ? (
                    <div style={{ padding: 15, textAlign: 'center', fontSize: 12, color: 'var(--color-gray)' }}>
                      Aucun client trouvé
                    </div>
                  ) : (
                    filteredClients.map(c => (
                      <div key={c.id} className="search-result-item" onClick={() => selectClient(c)}>
                        <div>
                          <strong>{c.nom}</strong>
                          <br />
                          <span>{c.telephone}</span>
                        </div>
                        <User size={14} color="var(--color-gray)" />
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="input-group">
            <label>Photo du tissu</label>
            <label className="photo-upload-zone">
              {formData.photoTissu ? (
                <img src={formData.photoTissu} alt="Tissu" className="preview-image" />
              ) : (
                <div className="upload-placeholder">
                  <Camera size={32} color="var(--color-gray)" />
                  <span>Prendre une photo (ou Galerie)</span>
                </div>
              )}
              <input type="file" accept="image/*" capture="environment" onChange={handlePhotoCapture} style={{ display: 'none' }} />
            </label>
          </div>

          <div className="mesures-grid">
            <div className="input-group">
              <label>Prix Total (CFA)</label>
              <input type="number" name="prixTotal" value={formData.prixTotal} onChange={handleInputChange} required placeholder="Ex: 15000" />
            </div>
            <div className="input-group">
              <label>Acompte payé (CFA)</label>
              <input type="number" name="acompte" value={formData.acompte} onChange={handleInputChange} required placeholder="Ex: 5000" />
            </div>
          </div>

          <div className="montant-restant">
            <span>Reste à payer :</span>
            <strong>{resteAPayer > 0 ? resteAPayer : 0} CFA</strong>
          </div>

          <div className="input-group mt-3">
            <label>Date de Livraison Prévue</label>
            <input type="date" name="dateLivraison" value={formData.dateLivraison} onChange={handleInputChange} required />
          </div>

          <button type="submit" className="btn-primary mt-4">
            <Save size={20} />
            Valider la Commande
          </button>
        </form>
      </div>
    </div>
  );
};

export default CommandeForm;
