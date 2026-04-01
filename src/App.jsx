import React from 'react';
import { HashRouter as BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import Dashboard from './pages/Dashboard';
import ClientsList from './pages/ClientsList';
import ClientForm from './pages/ClientForm';
import CommandeForm from './pages/CommandeForm';
import Stats from './pages/Stats';
import InventoryList from './pages/InventoryList';
import Settings from './pages/Settings';
import Catalogue from './pages/Catalogue';
import ModelForm from './pages/ModelForm';
import AdminDashboard from './pages/AdminDashboard';
import Vitrine from './pages/Vitrine';
import PublicShare from './pages/PublicShare';
import Welcome from './pages/Welcome';
import './index.css';

function App() {
  // --- SYSTÈME DE SÉCURITÉ ---
  const unlockCode = '787898';
  const sessionDuration = 7 * 24 * 60 * 60 * 1000; // 7 jours
  
  const checkUnlocked = () => {
    const isUnlocked = localStorage.getItem('macout_unlocked') === 'true';
    const lastUnlockTime = parseInt(localStorage.getItem('macout_unlock_time') || '0');
    
    // Si la session est expirée (7 jours), on reverrouille
    if (isUnlocked && (Date.now() - lastUnlockTime > sessionDuration)) {
      localStorage.removeItem('macout_unlocked');
      return false;
    }
    return isUnlocked;
  };

  const isUnlocked = checkUnlocked();

  return (
    <BrowserRouter>
      <Routes>
        {/* ESPACE PROFESSIONNEL (PROTÉGÉ) */}
        {isUnlocked ? (
          <>
            <Route path="/" element={<AppLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="clients" element={<ClientsList />} />
              <Route path="catalogue" element={<Catalogue />} />
              <Route path="vitrine" element={<Vitrine />} />
              <Route path="stats" element={<Stats />} />
              <Route path="stock" element={<InventoryList />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="/clients/new" element={<ClientForm />} />
            <Route path="/commandes/new" element={<CommandeForm />} />
            <Route path="/catalogue/new" element={<ModelForm />} />
            <Route path="/admin/models" element={<AdminDashboard />} />
          </>
        ) : (
          /* REDIRECTION SI VERROUILLÉ (Sauf partages) */
          <Route path="*" element={<Welcome />} />
        )}
        
        {/* ROUTES PUBLIQUES (TOUJOURS ACCESSIBLES) */}
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/share/model/:id" element={<PublicShare />} />
        <Route path="/share/catalogue/:atelierId" element={<PublicShare />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
