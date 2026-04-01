import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClients } from '../db';
import { UserPlus, Search, MessageCircle, X, Ruler, User } from 'lucide-react';

const ClientsList = () => {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchClients = async () => {
      const data = await getClients();
      setClients(data);
      setFilteredClients(data);
    };
    fetchClients();
  }, []);

  useEffect(() => {
    const results = clients.filter(client =>
      client.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.telephone.includes(searchTerm)
    );
    setFilteredClients(results);
  }, [searchTerm, clients]);

  const openWhatsApp = (e, phone, name) => {
    e.stopPropagation();
    const formattedPhone = phone.replace(/\s+/g, '');
    const message = encodeURIComponent(`Bonjour ${name}, c'est votre atelier de couture !`);
    window.location.href = `whatsapp://send?phone=${formattedPhone}&text=${message}`;
  };

  const sendPersonalizedReminder = (e, client) => {
    e.stopPropagation();
    const formattedPhone = client.telephone.replace(/\s+/g, '');
    const message = encodeURIComponent(
      `Bonjour ${client.nom}, c'est votre atelier de couture.\n\n` +
      `Votre commande progresse ! Nous serons bientôt prêts pour l'essayage.\n` +
      `À très bientôt à l'atelier. ✨`
    );
    window.location.href = `whatsapp://send?phone=${formattedPhone}&text=${message}`;
  };

  return (
    <div className="page-container">
      <header className="header flex-between">
        <div>
          <h1>Mes Clients</h1>
          <p>Le carnet de mesures digital.</p>
        </div>
        <button className="btn-icon" onClick={() => navigate('/clients/new')}>
          <UserPlus size={24} color="var(--color-gold)" />
        </button>
      </header>

      <div className="content-padding">
        <div className="search-bar mb-4">
          <Search size={18} color="var(--color-gray)" />
          <input 
            type="text" 
            placeholder="Rechercher un client..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredClients.length === 0 ? (
          <div className="empty-state mt-5">
            <p style={{ color: 'var(--color-gray)' }}>Aucun client trouvé.</p>
          </div>
        ) : (
          <div className="clients-list card" style={{ padding: '0 20px' }}>
            {filteredClients.map(client => (
              <div 
                key={client.id} 
                className="list-item" 
                onClick={() => setSelectedClient(client)}
              >
                <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                  {client.photo ? (
                    <img src={client.photo} alt={client.nom} className="client-list-avatar" />
                  ) : (
                    <div className="placeholder-avatar">
                      <User size={20} />
                    </div>
                  )}
                  <div className="list-item-info">
                    <strong>{client.nom}</strong>
                    <span>{client.genre} • {client.telephone}</span>
                  </div>
                </div>
                <button 
                  className="whatsapp-btn"
                  onClick={(e) => openWhatsApp(e, client.telephone, client.nom)}
                >
                  <MessageCircle size={20} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedClient && (
        <div className="modal-overlay" onClick={() => setSelectedClient(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '90%', maxHeight: '80vh', overflowY: 'auto' }}>
            <div className="flex-between mb-4">
              <h2 style={{ color: 'var(--color-gold)', margin: 0 }}>Détails Client</h2>
              <X size={24} onClick={() => setSelectedClient(null)} style={{ cursor: 'pointer', color: 'var(--color-gray)' }} />
            </div>
            
            <div className="flex-center mb-4">
               {selectedClient.photo ? (
                  <img src={selectedClient.photo} alt={selectedClient.nom} style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-gold)' }} />
               ) : (
                  <div className="placeholder-avatar" style={{ width: 120, height: 120 }}>
                     <User size={60} />
                  </div>
               )}
            </div>

            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, color: 'var(--color-white)' }}>{selectedClient.nom}</h3>
              <p style={{ fontSize: 13, color: 'var(--color-gray)' }}>{selectedClient.telephone} ({selectedClient.genre})</p>
            </div>

            <hr className="divider" />
            
            <div className="mesures-display mt-3">
              <div className="flex" style={{ gap: 10, alignItems: 'center', marginBottom: 15 }}>
                <Ruler size={20} color="var(--color-gold)" />
                <h3 style={{ fontSize: 16 }}>Ses Mesures (cm)</h3>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                {Object.entries(selectedClient.mesures || {}).map(([key, val]) => (
                  <div key={key} style={{ background: 'rgba(255,255,255,0.05)', padding: 10, borderRadius: 10, textAlign: 'left' }}>
                    <p style={{ fontSize: 11, color: 'var(--color-gray)', textTransform: 'capitalize' }}>{key.replace('_', ' ')}</p>
                    <p style={{ fontSize: 16, fontWeight: 'bold', color: 'var(--color-white)' }}>{val} cm</p>
                  </div>
                ))}
              </div>
              {(!selectedClient.mesures || Object.keys(selectedClient.mesures).length === 0) && (
                <p style={{ color: 'var(--color-gray)', fontSize: 14 }}>Aucune mesure enregistrée.</p>
              )}
            </div>
            
            <button 
              className="btn-primary mt-4" 
              style={{ background: '#25D366', color: 'white', border: 'none' }}
              onClick={(e) => sendPersonalizedReminder(e, selectedClient)}
            >
              <MessageCircle size={18} /> Rappel WhatsApp Essayage
            </button>
            
            <button className="btn-primary mt-3" onClick={() => setSelectedClient(null)}>
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientsList;
