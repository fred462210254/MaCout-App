import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrders } from '../db';
import { ArrowLeft, TrendingUp, Wallet, Clock, CircleAlert } from 'lucide-react';

const Stats = () => {
  const navigate = useNavigate();
  const [finance, setFinance] = useState({
    totalCa: 0,
    encaisse: 0,
    reste: 0,
    commandesEnCours: 0
  });

  useEffect(() => {
    const loadStats = async () => {
      const orders = await getOrders();
      let totalCa = 0;
      let encaisse = 0;
      let enCours = 0;

      orders.forEach(order => {
        const prix = parseFloat(order.prixTotal || 0);
        const acompte = parseFloat(order.acompte || 0);
        totalCa += prix;
        encaisse += acompte;
        if (order.statut !== 'Livré') enCours++;
      });

      setFinance({
        totalCa,
        encaisse,
        reste: totalCa - encaisse,
        commandesEnCours: enCours
      });
    };
    loadStats();
  }, []);

  return (
    <div className="page-container">
      <header className="header flex-between">
        <button className="btn-icon" onClick={() => navigate('/')}>
          <ArrowLeft size={24} color="var(--color-gold)" />
        </button>
        <h1>Statistiques Pro</h1>
        <div style={{ width: 44 }}></div>
      </header>

      <div className="content-padding mt-4">
        <div className="card mb-4" style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.2) 0%, rgba(0,0,0,0) 100%)' }}>
          <div className="flex" style={{ gap: 10, alignItems: 'center' }}>
            <TrendingUp color="var(--color-gold)" />
            <span style={{ color: 'var(--color-gray)', fontSize: 14 }}>Chiffre d'Affaires Total</span>
          </div>
          <h2 style={{ fontSize: 32, margin: '10px 0', color: 'var(--color-white)' }}>{finance.totalCa.toLocaleString()} CFA</h2>
        </div>

        <div className="stats-grid">
          <div className="card stat-card" style={{ borderLeft: '4px solid #4CAF50' }}>
            <div className="flex" style={{ gap: 8, alignItems: 'center', marginBottom: 5 }}>
              <Wallet size={16} color="#4CAF50" />
              <span style={{ fontSize: 12, color: 'var(--color-gray)' }}>Encaissé</span>
            </div>
            <p style={{ fontSize: 18, fontWeight: 'bold' }}>{finance.encaisse.toLocaleString()} CFA</p>
          </div>

          <div className="card stat-card" style={{ borderLeft: finance.reste > 0 ? '4px solid #FF5252' : '4px solid var(--color-gold)' }}>
            <div className="flex" style={{ gap: 8, alignItems: 'center', marginBottom: 5 }}>
              <Clock size={16} color={finance.reste > 0 ? "#FF5252" : "var(--color-gold)"} />
              <span style={{ fontSize: 12, color: 'var(--color-gray)' }}>Reste à percevoir</span>
            </div>
            <p style={{ fontSize: 18, fontWeight: 'bold', color: finance.reste > 0 ? "#FF5252" : "inherit" }}>
              {finance.reste.toLocaleString()} CFA
            </p>
          </div>
        </div>

        <div className="card mt-4">
          <div className="flex-between">
            <div className="flex" style={{ gap: 10, alignItems: 'center' }}>
               <CircleAlert size={20} color="var(--color-gray)" />
               <span style={{ fontSize: 14 }}>Travail en cours</span>
            </div>
            <strong style={{ fontSize: 20 }}>{finance.commandesEnCours} vestes/robes</strong>
          </div>
        </div>

        <p className="mt-5" style={{ color: 'var(--color-gray)', fontSize: 12, textAlign: 'center' }}>
          Ces statistiques sont basées sur vos commandes enregistrées.
        </p>
      </div>
    </div>
  );
};

export default Stats;
