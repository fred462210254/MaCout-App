import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSettings } from '../db';
import { ShieldAlert, LogIn, BookOpen, Star, ChevronRight, X } from 'lucide-react';

const Welcome = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const data = await getSettings();
      setSettings(data);
    };
    fetchData();
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    const correctPin = settings?.atelier_pin || '787898';
    
    if (pin === correctPin) {
      localStorage.setItem('macout_unlocked', 'true');
      localStorage.setItem('macout_unlock_time', Date.now().toString());
      navigate('/');
      window.location.reload(); 
    } else {
      setError("Code incorrect. Demandez au couturier.");
      setPin('');
    }
  };

  return (
    <div className="page-container premium-bg" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      
      {/* Background Decor */}
      <div style={{ position: 'absolute', top: '10%', opacity: 0.1, pointerEvents: 'none' }}>
        <Star size={120} color="var(--color-gold)" />
      </div>

      <div className="content-padding" style={{ textAlign: 'center', width: '100%', maxWidth: 400, zIndex: 2 }}>
        {/* Atelier Visual Identity */}
        {settings?.atelier_logo ? (
          <img src={settings.atelier_logo} alt="Logo" style={{ width: 120, height: 120, borderRadius: '50%', border: '3px solid var(--color-gold)', margin: '0 auto 20px', objectFit: 'cover', boxShadow: '0 0 30px rgba(212,175,55,0.3)' }} />
        ) : (
          <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'rgba(212,175,55,0.1)', border: '2px solid var(--color-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
             <Star size={40} color="var(--color-gold)" />
          </div>
        )}

        <h1 className="text-gold" style={{ fontSize: 28, marginBottom: 10 }}>{settings?.atelier_nom || "MaCout Pro"}</h1>
        <p style={{ color: 'var(--color-gray)', fontSize: 13, marginBottom: 40, letterSpacing: 1.5, textTransform: 'uppercase' }}>
          L'excellence en couture digitale
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          {/* Public Button */}
          <button 
            className="btn-primary" 
            style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid var(--color-gold)', color: 'var(--color-gold)' }}
            onClick={() => navigate(`/share/catalogue/${settings?.atelier_id}`)}
          >
            <BookOpen size={20} />
            Découvrir le Catalogue
            <ChevronRight size={18} style={{ marginLeft: 'auto' }} />
          </button>

          {/* Pro Access Button */}
          <button 
            className="btn-primary mt-2" 
            onClick={() => setShowPinModal(true)}
            style={{ background: 'linear-gradient(135deg, #222, #000)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <ShieldAlert size={20} color="var(--color-gold)" />
            Accès Professionnel
          </button>
        </div>
      </div>

      <footer style={{ position: 'absolute', bottom: 30, color: 'var(--color-gray)', fontSize: 11 }}>
        © 2026 MaCout • Digitalizing Excellence
      </footer>

      {/* PIN MODAL */}
      {showPinModal && (
        <div className="modal-overlay" style={{ backdropFilter: 'blur(15px)' }}>
          <div className="card" style={{ width: '90%', maxWidth: 350, border: '1px solid var(--color-gold)', position: 'relative' }}>
            <button onClick={() => setShowPinModal(false)} style={{ position: 'absolute', top: 15, right: 15, background: 'none', border: 'none' }}>
              <X size={24} color="var(--color-gray)" />
            </button>
            
            <div style={{ textAlign: 'center', marginBottom: 25 }}>
              <LogIn size={40} color="var(--color-gold)" style={{ margin: '0 auto 10px' }} />
              <h2 style={{ color: 'white' }}>Identification</h2>
              <p style={{ fontSize: 12, color: 'var(--color-gray)' }}>Saisissez votre code secret</p>
            </div>

            <form onSubmit={handleLogin}>
              <div className="input-group">
                <input 
                  type="password" 
                  value={pin} 
                  onChange={(e) => { 
                    setPin(e.target.value);
                    setError('');
                  }} 
                  autoComplete="off"
                  autoFocus 
                  required 
                  style={{ textAlign: 'center', fontSize: 24, letterSpacing: 8 }}
                  placeholder="••••••"
                />
              </div>
              
              {error && <p style={{ color: '#FF5252', fontSize: 12, textAlign: 'center', marginBottom: 15 }}>{error}</p>}
              
              <button type="submit" className="btn-primary mt-2">DÉVERROUILLER</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Welcome;
