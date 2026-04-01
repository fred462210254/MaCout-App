import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSettings, saveSettings } from '../db';
import { Camera, Save, ArrowLeft, Building2, MapPin, CheckCircle2, Phone, Copy, Globe, Lock, LogOut } from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    atelier_nom: '',
    atelier_adresse: '',
    atelier_logo: '',
    atelier_phone: '',
    atelier_pin: '',
    atelier_secret_question: '',
    atelier_secret_answer: '',
    atelier_id: ''
  });
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const data = await getSettings();
      setSettings(data);
    };
    loadSettings();
  }, []);

  const handleInputChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
    setSaveSuccess(false);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings({ ...settings, atelier_logo: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await saveSettings(settings);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="page-container premium-bg" style={{ paddingBottom: '100px' }}>
      <header className="header flex-between">
        <button className="btn-icon" onClick={() => navigate(-1)}>
          <ArrowLeft size={24} color="var(--color-gold)" />
        </button>
        <h1 className="text-gold" style={{ fontSize: 18 }}>Réglages Profil</h1>
        <div style={{ width: 44 }}></div>
      </header>

      <div className="content-padding mt-3">
        <form onSubmit={handleSave} className="card">
          <div style={{ textAlign: 'center', marginBottom: 25 }}>
            <label className="photo-upload-zone" style={{ width: 100, height: 100, borderRadius: '50%', margin: '0 auto 15px', border: '2px solid var(--color-gold)' }}>
              {settings.atelier_logo ? (
                <img src={settings.atelier_logo} alt="Logo" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <Camera size={24} color="var(--color-gold)" />
                  <p style={{ fontSize: 10, color: 'var(--color-gold)' }}>Logo</p>
                </div>
              )}
              <input type="file" onChange={handleLogoUpload} style={{ display: 'none' }} />
            </label>
            <h2 style={{ fontSize: 16 }}>Identité de l'Atelier</h2>
          </div>

          <div className="input-group">
            <label><Building2 size={14} style={{ marginRight: 5 }} /> Nom de l'Atelier</label>
            <input type="text" name="atelier_nom" value={settings.atelier_nom} onChange={handleInputChange} required placeholder="Ex: MaCout Couture" />
          </div>

          <div className="input-group">
            <label><MapPin size={14} style={{ marginRight: 5 }} /> Adresse Complète</label>
            <input type="text" name="atelier_adresse" value={settings.atelier_adresse} onChange={handleInputChange} required placeholder="Ex: Cotonou, Rue 123" />
          </div>

          <div className="input-group">
            <label><Phone size={14} style={{ marginRight: 5 }} /> Numéro WhatsApp (avec indicatif)</label>
            <input type="text" name="atelier_phone" value={settings.atelier_phone} onChange={handleInputChange} placeholder="Ex: 22997000000" />
            <small style={{ color: 'var(--color-gray)', fontSize: 10, marginTop: 4 }}>Note: Sans le symbole +</small>
          </div>

          <div className="input-group">
            <label><Lock size={14} style={{ marginRight: 5 }} /> Code d'Accès Atelier (PIN)</label>
            <input type="password" name="atelier_pin" value={settings.atelier_pin} onChange={handleInputChange} placeholder="Ex: 787898" />
          </div>

          <div style={{ padding: '15px 0', borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: 10 }}>
            <h3 style={{ fontSize: 13, color: 'var(--color-gold)', marginBottom: 15, display: 'flex', alignItems: 'center' }}>
              <ShieldAlert size={16} style={{ marginRight: 8 }} /> SÉCURITÉ DE RÉCUPÉRATION
            </h3>
            
            <div className="input-group">
              <label>Question Secrète (Récupération)</label>
              <select 
                name="atelier_secret_question" 
                value={settings.atelier_secret_question} 
                onChange={handleInputChange}
                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', color: 'white', padding: 12, borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer' }}
              >
                <option value="Nom de votre premier maître couturier">Nom de votre premier maître couturier</option>
                <option value="Ville de naissance">Ville de naissance</option>
                <option value="Nom de votre premier atelier">Nom de votre premier atelier</option>
                <option value="Nom de votre plat béninois préféré">Nom de votre plat béninois préféré</option>
              </select>
            </div>

            <div className="input-group">
              <label>Réponse Secrète</label>
              <input 
                type="text" 
                name="atelier_secret_answer" 
                value={settings.atelier_secret_answer} 
                onChange={handleInputChange} 
                placeholder="Votre réponse confidentielle..." 
                required={!!settings.atelier_secret_question}
                autoComplete="off"
              />
              <small style={{ color: 'var(--color-gray)', fontSize: 10, marginTop: 4 }}>Note: Elle servira à retrouver votre code en cas d'oubli.</small>
            </div>
          </div>

          <button type="submit" className="btn-primary mt-4" style={{ background: saveSuccess ? '#4CAF50' : 'var(--color-gold)', color: 'black' }}>
            {saveSuccess ? <CheckCircle2 size={20} /> : <Save size={20} />}
            {saveSuccess ? "Modifications Enregistrées" : "Enregistrer les Réglages"}
          </button>
        </form>

        <button 
          onClick={() => {
            if (window.confirm("Voulez-vous verrouiller l'atelier ? Vous devrez ressaisir votre code.")) {
              localStorage.removeItem('macout_unlocked');
              localStorage.removeItem('macout_unlock_time');
              window.location.reload();
            }
          }}
          className="btn-primary mt-4" 
          style={{ background: 'transparent', border: '1px solid #FF5252', color: '#FF5252' }}
        >
          <LogOut size={20} />
          Se Déconnecter de l'Atelier
        </button>

        {settings.atelier_id && (
          <div className="card mt-4" style={{ border: '1px solid rgba(212,175,55,0.3)', background: 'linear-gradient(135deg, rgba(30,30,30,0.5) 0%, rgba(10,10,10,0.5) 100%)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 15 }}>
              <Globe size={20} color="var(--color-gold)" />
              <h3 style={{ margin: 0, fontSize: 16, color: 'white' }}>Votre Vitrine Publique</h3>
            </div>
            <p style={{ fontSize: 12, color: 'var(--color-gray)', marginBottom: 15 }}>
              Partagez ce lien avec vos clients pour qu'il puissent voir votre catalogue complet et vous contacter sur WhatsApp.
            </p>
            <div style={{ background: 'black', padding: 12, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid rgba(255,255,255,0.1)' }}>
              <code style={{ fontSize: 11, color: 'var(--color-gold)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: 10 }}>
                {`${window.location.origin}${window.location.pathname}#/share/catalogue/${settings.atelier_id}`}
              </code>
              <button 
                onClick={() => {
                  const url = `${window.location.origin}${window.location.pathname}#/share/catalogue/${settings.atelier_id}`;
                  navigator.clipboard.writeText(url);
                  alert("Lien du catalogue copié !");
                }}
                style={{ background: 'var(--color-gold)', border: 'none', borderRadius: 6, padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}
              >
                <Copy size={14} color="black" />
                <span style={{ fontSize: 10, fontWeight: 'bold', color: 'black' }}>COPIER</span>
              </button>
            </div>
          </div>
        )}

        <p style={{ textAlign: 'center', marginTop: 80, fontSize: 11, color: 'var(--color-gray)' }}>
          MaCout Pro v1.5.2 • Premium Edition
        </p>
      </div>
    </div>
  );
};

export default Settings;
