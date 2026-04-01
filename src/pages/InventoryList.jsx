import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getInventory, saveInventory } from '../db';
import { ArrowLeft, Box, CirclePlus, CircleMinus, Trash2, Package } from 'lucide-react';

const InventoryList = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ nom: '', quantite: 1, type: 'Tissu' });

  useEffect(() => {
    const loadItems = async () => {
      const data = await getInventory();
      setItems(data);
    };
    loadItems();
  }, []);

  const updateQuantity = async (index, delta) => {
    const newItems = [...items];
    newItems[index].quantite += delta;
    if (newItems[index].quantite < 0) newItems[index].quantite = 0;
    setItems(newItems);
    await saveInventory(newItems);
  };

  const deleteItem = async (index) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
    await saveInventory(newItems);
  };

  const addItem = async (e) => {
    e.preventDefault();
    const newItems = [...items, { ...newItem, id: Date.now().toString(), quantite: parseInt(newItem.quantite) }];
    setItems(newItems);
    await saveInventory(newItems);
    setNewItem({ nom: '', quantite: 1, type: 'Tissu' });
    setShowAddForm(false);
  };

  return (
    <div className="page-container">
      <header className="header flex-between">
        <button className="btn-icon" onClick={() => navigate('/')}>
          <ArrowLeft size={24} color="var(--color-gold)" />
        </button>
        <h1>Gestion du Stock</h1>
        <div style={{ width: 44 }}></div>
      </header>

      <div className="content-padding mt-3">
        <button className="btn-primary mb-4" onClick={() => setShowAddForm(!showAddForm)}>
          <CirclePlus size={20} />
          {showAddForm ? 'Annuler' : 'Ajouter un article'}
        </button>

        {showAddForm && (
          <form className="card mb-4" onSubmit={addItem}>
            <div className="input-group">
              <label>Nom de l'article (ex: Bouton Or, Tissu Batik)</label>
              <input type="text" value={newItem.nom} required onChange={(e) => setNewItem({ ...newItem, nom: e.target.value })} />
            </div>
            <div className="input-group">
              <label>Type</label>
              <select value={newItem.type} onChange={(e) => setNewItem({ ...newItem, type: e.target.value })}>
                <option value="Tissu">Tissu</option>
                <option value="Fourniture">Fourniture (Boutons, zip...)</option>
              </select>
            </div>
            <div className="input-group">
              <label>Quantité initiale (Morceaux)</label>
              <input type="number" value={newItem.quantite} required onChange={(e) => setNewItem({ ...newItem, quantite: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary mt-3">Confirmer l'ajout</button>
          </form>
        )}

        {items.length === 0 ? (
          <div className="empty-state mt-5">
            <p style={{ color: 'var(--color-gray)' }}>Aucun article en stock.</p>
          </div>
        ) : (
          items.map((item, index) => (
            <div key={item.id} className="card mb-3">
              <div className="flex-between">
                <div>
                  <h3 style={{ fontSize: 18, color: 'var(--color-gold)' }}>{item.nom}</h3>
                  <p style={{ fontSize: 12, color: 'var(--color-gray)' }}>{item.type}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 24, fontWeight: 'bold', color: 'var(--color-white)' }}>{item.quantite}</p>
                  <p style={{ fontSize: 11, color: 'var(--color-gray)' }}>Morceaux</p>
                </div>
              </div>
              <div className="flex-between mt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 10 }}>
                <div className="flex" style={{ gap: 15 }}>
                  <button className="btn-icon" onClick={() => updateQuantity(index, -1)}>
                    <CircleMinus size={22} color="var(--color-gray)" />
                  </button>
                  <button className="btn-icon" onClick={() => updateQuantity(index, 1)}>
                    <CirclePlus size={22} color="var(--color-gold)" />
                  </button>
                </div>
                <button className="btn-icon" onClick={() => deleteItem(index)}>
                  <Trash2 size={18} color="#FF5252" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default InventoryList;
