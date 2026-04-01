import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getClients, getOrders, getSettings, getInventory } from '../db';
import { Users, BookText, CirclePlus, Image as ImageIcon, ChevronRight, FileText, X, Share2 } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ clients: 0, orders: 0, vitrine: 0, totalUnpaid: 0 });
  const [lastOrder, setLastOrder] = useState(null);
  const [clients, setClients] = useState([]);
  const [atelier, setAtelier] = useState({
    atelier_nom: 'MaCout Atelier',
    atelier_adresse: 'Cotonou, Bénin',
    atelier_logo: ''
  });
  
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

  const heroImages = [
    {
      url: "/IMAGE/Gemini_Generated_Image_gb2mszgb2mszgb2m (1).png",
      title: "HAUTE COUTURE\nSUR MESURE",
      subtitle: "L'ÉLÉGANCE À CHAQUE POINT"
    },
    {
      url: "/IMAGE/Gemini_Generated_Image_m6ai5km6ai5km6ai (1).png",
      title: "COLLECTION\nTRADITIONNELLE",
      subtitle: "VOS MODÈLES UNIVERSELS"
    },
    {
      url: "/IMAGE/Gemini_Generated_Image_t0ql5et0ql5et0ql (1).png",
      title: "FINITIONS\nCRISTALLINES",
      subtitle: "LE DÉTAIL QUI FAIT LA DIFFÉRENCE"
    },
    {
      url: "/IMAGE/Gemini_Generated_Image_ur6aelur6aelur6a (1).png",
      title: "CRÉATIONS\nPRESTIGE",
      subtitle: "VOTRE ATELIER, VOTRE STYLE"
    }
  ];

  useEffect(() => {
    const loadData = async () => {
      const allClients = await getClients();
      const orders = await getOrders();
      const settings = await getSettings();
      const inventory = await getInventory();
      
      setClients(allClients);
      setAtelier(settings);
      
      const unpaid = orders.reduce((acc, order) => {
        return acc + (parseFloat(order.prixTotal || 0) - parseFloat(order.acompte || 0));
      }, 0);

      setStats({ 
        clients: allClients.length, 
        orders: orders.length, 
        vitrine: inventory.length,
        totalUnpaid: unpaid
      });
      if (orders.length > 0) setLastOrder(orders[orders.length - 1]);
    };
    loadData();

    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const getClientName = (id) => {
    const c = clients.find(cl => cl.id === id);
    return c ? c.nom : 'Client inconnu';
  };

  const shareReceipt = (order) => {
    const client = clients.find(cl => cl.id === order.clientId);
    const reste = parseFloat(order.prixTotal) - parseFloat(order.acompte);
    const text = encodeURIComponent(
      `*-- REÇU ${atelier.atelier_nom || 'MACOUT'} --*\n` +
      `---------------------------\n` +
      `*Client:* ${client ? client.nom : 'Cher client'}\n` +
      `*Date:* ${new Date().toLocaleDateString()}\n` +
      `---------------------------\n` +
      `*Total:* ${order.prixTotal} CFA\n` +
      `*Acompte:* ${order.acompte} CFA\n` +
      `*Reste à payer:* ${reste} CFA\n` +
      `---------------------------\n` +
      `*Livraison prévue:* ${order.dateLivraison}\n\n` +
      `Merci pour votre confiance ! ✨`
    );
    window.location.href = `whatsapp://send?text=${text}`;
  };

  const sendReminder = (order) => {
    const client = clients.find(cl => cl.id === order.clientId);
    const reste = parseFloat(order.prixTotal) - parseFloat(order.acompte);
    const text = encodeURIComponent(
      `Bonjour ${client ? client.nom : 'cher client'}, c'est l'atelier ${atelier.atelier_nom || 'MaCout'}.\n\n` +
      `Nous revenons vers vous concernant votre commande.\n` +
      `Votre tenue est en cours de finition et sera bientôt prête pour l'essayage !\n\n` +
      (reste > 0 ? `Rappel du solde à prévoir : ${reste} CFA` : ``) +
      `À très bientôt à l'atelier. ✨`
    );
    window.location.href = `whatsapp://send?text=${text}`;
  };

  return (
    <div className="page-container premium-bg" style={{ paddingBottom: '100px' }}>
      
      <div style={{ textAlign: 'center', padding: '20px 0 10px' }}>
        <h1 className="text-gold" style={{ fontSize: 18, margin: 0 }}>{atelier.atelier_nom}</h1>
      </div>

      {/* HERO SECTION WITH CAROUSEL LOGIC */}
      <div className="hero-banner">
        {heroImages.map((img, idx) => (
          <img 
            key={idx}
            src={img.url} 
            alt="Hero" 
            style={{ 
              position: 'absolute', 
              top: 0, 
              left: 0, 
              opacity: currentHeroIndex === idx ? 0.7 : 0,
              transition: 'opacity 1s ease-in-out'
            }} 
          />
        ))}
        <div className="hero-content">
          <h2 className="hero-title" style={{ whiteSpace: 'pre-line' }}>{heroImages[currentHeroIndex].title}</h2>
          <p className="hero-subtitle">
            {heroImages[currentHeroIndex].subtitle} | 
            <span 
              onClick={() => navigate('/catalogue')} 
              style={{ textDecoration: 'underline', cursor: 'pointer', marginLeft: 8, fontWeight: 'bold' }}
            >
              Explorer
            </span>
          </p>
          <div style={{ display: 'flex', gap: 5, justifyContent: 'center', marginTop: 15 }}>
            {heroImages.map((_, idx) => (
              <div key={idx} style={{ 
                width: currentHeroIndex === idx ? 20 : 6, 
                height: 4, 
                background: currentHeroIndex === idx ? 'var(--color-gold)' : 'rgba(255,255,255,0.3)', 
                borderRadius: 2,
                transition: 'all 0.3s'
              }}></div>
            ))}
          </div>
        </div>
      </div>

      <div className="status-section">
        <div className="status-title">Statut de l'Atelier</div>
        <div className="stats-premium-grid">
          <div className="stat-premium-item">
            <div className="stat-premium-label">Clients</div>
            <div className="stat-premium-value">{stats.clients}</div>
          </div>
          <div className="stat-premium-item">
            <div className="stat-premium-label">Commandes</div>
            <div className="stat-premium-value">{stats.orders}</div>
          </div>
          <div className="stat-premium-item" style={{ border: 'none' }}>
            <div className="stat-premium-label">À Recevoir</div>
            <div className="stat-premium-value" style={{ fontSize: 14 }}>{stats.totalUnpaid.toLocaleString()} <span style={{ fontSize: 10 }}>CFA</span></div>
          </div>
        </div>
      </div>

      <div className="action-menu-premium">
        <Link to="/clients" className="round-action-item">
          <div className="round-btn-premium"><Users size={24} color="var(--color-white)" /></div>
          <span className="round-label">Clients</span>
        </Link>
        <Link to="/catalogue" className="round-action-item">
          <div className="round-btn-premium"><BookText size={24} color="var(--color-white)" /></div>
          <span className="round-label">Catalogue</span>
        </Link>
        <Link to="/commandes/new" className="round-action-item">
          <div className="round-btn-premium"><CirclePlus size={24} color="var(--color-white)" /></div>
          <span className="round-label">Commande</span>
        </Link>
        <Link to="/vitrine" className="round-action-item">
          <div className="round-btn-premium"><ImageIcon size={24} color="var(--color-white)" /></div>
          <span className="round-label">Vitrine</span>
        </Link>
      </div>

      <div className="activity-card-premium">
        <div className="activity-header-premium">Clientèle & Finances</div>
        {lastOrder ? (
          <>
            <div className="premium-activity-item">
              <div className="activity-dot"></div>
              <div className="activity-content-premium">
                <div className="activity-client-premium">{getClientName(lastOrder.clientId)}</div>
                <div className="activity-detail-premium">Dernière commande : {lastOrder.statut} • {lastOrder.dateLivraison}</div>
              </div>
              <button className="btn-icon" style={{ background: 'transparent', border: 'none' }} onClick={() => setSelectedOrder(lastOrder)}>
                <FileText size={20} color="var(--color-gold)" />
              </button>
            </div>
            <div className="activity-finance-premium">
              <div className="solde-premium">Solde : {(parseFloat(lastOrder.prixTotal) - parseFloat(lastOrder.acompte)).toLocaleString()} CFA</div>
              <button 
                onClick={() => sendReminder(lastOrder)}
                style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid var(--color-gold)', borderRadius: 15, padding: '4px 10px', fontSize: 10, color: 'var(--color-gold)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}
              >
                <Share2 size={12} /> RAPPEL WHATSAPP
              </button>
            </div>
          </>
        ) : (
          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--color-gray)' }}>Aucune activité récente</p>
        )}
      </div>

      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 350, border: '1px solid var(--color-gold)' }}>
            <div className="flex-between mb-4">
              <span className="pill" style={{ background: 'var(--color-gold)', color: 'black', fontWeight: 'bold' }}>REÇU OFFICIEL</span>
              <X size={20} onClick={() => setSelectedOrder(null)} style={{ cursor: 'pointer' }} />
            </div>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ width: 60, height: 60, background: 'var(--color-gold)', borderRadius: '50%', margin: '0 auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'black', fontSize: 24, fontWeight: 'bold' }}>
                {atelier.atelier_nom?.charAt(0) || 'M'}
              </div>
              <h2 style={{ margin: 0, fontSize: 18, color: 'var(--color-gold)', textTransform: 'uppercase' }}>{atelier.atelier_nom}</h2>
              <p style={{ fontSize: 11, color: 'var(--color-gray)' }}>{atelier.atelier_adresse}</p>
            </div>
            <div style={{ textAlign: 'left', background: 'rgba(255,255,255,0.03)', padding: 15, borderRadius: 10, border: '1px solid rgba(212,175,55,0.1)' }}>
              <p style={{ fontSize: 13, marginBottom: 10 }}><strong>Client:</strong> {getClientName(selectedOrder.clientId)}</p>
              <div className="flex-between mb-2"><span style={{ fontSize: 13, color: 'var(--color-gray)' }}>Prix Total</span><span>{selectedOrder.prixTotal} CFA</span></div>
              <div className="flex-between mb-2"><span style={{ fontSize: 13, color: 'var(--color-gray)' }}>Acompte Payé</span><span>{selectedOrder.acompte} CFA</span></div>
              <hr style={{ border: 'none', borderTop: '1px dashed var(--color-gold)', opacity: 0.3, margin: '10px 0' }} />
              <div className="flex-between"><strong style={{ fontSize: 14, color: 'var(--color-gold)' }}>RESTE À PAYER</strong><strong style={{ fontSize: 18, color: 'var(--color-gold)' }}>{(parseFloat(selectedOrder.prixTotal) - parseFloat(selectedOrder.acompte)).toLocaleString()} CFA</strong></div>
            </div>
            <button className="btn-primary mt-4" style={{ background: 'var(--color-gold)', color: 'black' }} onClick={() => shareReceipt(selectedOrder)}><Share2 size={18} />Envoyer le Reçu WhatsApp</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
