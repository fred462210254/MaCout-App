import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Home, Users, BookOpen, Wallet, UserCircle, WifiOff, RefreshCw } from 'lucide-react';
import { syncAllData } from '../db';

const AppLayout = () => {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = React.useState(false);

  React.useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      setIsSyncing(true);
      await syncAllData();
      setTimeout(() => setIsSyncing(false), 3000);
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="app-layout">
      {/* Indicateur de Connexion */}
      {!isOnline && (
        <div style={{ background: '#FF5252', color: 'white', padding: '8px', textAlign: 'center', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, zIndex: 10000 }}>
          <WifiOff size={16} />
          <span>Mode Hors-ligne : Vos modifications sont enregistrées localement.</span>
        </div>
      )}
      
      {isSyncing && isOnline && (
        <div style={{ background: 'var(--color-gold)', color: 'black', padding: '8px', textAlign: 'center', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, zIndex: 10000, fontWeight: 'bold' }}>
          <RefreshCw size={16} className="animate-spin" />
          <span>Synchronisation avec le Cloud...</span>
        </div>
      )}

      {/* Zone de contenu défilante */}
      <main className="main-content-scrollable">
        <Outlet />
      </main>
      
      {/* Barre de navigation Premium en bas */}
      <nav className="bottom-nav" style={{ borderTop: '1px solid var(--color-gold)' }}>
        <NavLink to="/" end className={({isActive}) => isActive ? "nav-item nav-premium-active" : "nav-item"}>
          <Home size={22} />
          <span>Accueil</span>
        </NavLink>
        <NavLink to="/clients" className={({isActive}) => isActive ? "nav-item nav-premium-active" : "nav-item"}>
          <Users size={22} />
          <span>Clients</span>
        </NavLink>
        <NavLink to="/catalogue" className={({isActive}) => isActive ? "nav-item nav-premium-active" : "nav-item"}>
          <BookOpen size={22} />
          <span>Modèles</span>
        </NavLink>
        <NavLink to="/stats" className={({isActive}) => isActive ? "nav-item nav-premium-active" : "nav-item"}>
          <Wallet size={22} />
          <span>Finances</span>
        </NavLink>
        <NavLink to="/settings" className={({isActive}) => isActive ? "nav-item nav-premium-active" : "nav-item"}>
          <div style={{ position: 'relative' }}>
            <UserCircle size={22} />
            <div style={{ position: 'absolute', top: -5, right: -5, width: 8, height: 8, background: 'var(--color-gold)', borderRadius: '50%', border: '2px solid black' }}></div>
          </div>
          <span style={{ fontSize: 9, color: 'var(--color-gold)', fontWeight: 'bold' }}>Premium Actif</span>
        </NavLink>
      </nav>
    </div>
  );
};

export default AppLayout;
