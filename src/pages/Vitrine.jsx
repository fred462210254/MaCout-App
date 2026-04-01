import React, { useState } from 'react';
import { Camera, Plus } from 'lucide-react';

const Vitrine = () => {
  const [creations, setCreations] = useState([]);

  const handlePhotoCapture = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newPhotos = [];
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setCreations(old => [...old, reader.result]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  return (
    <div className="page-container">
      <header className="header flex-between">
        <div>
          <h1>Ma Vitrine</h1>
          <p>Portfolio de l'atelier</p>
        </div>
        <label className="btn-icon" style={{ cursor: 'pointer' }}>
          <Plus size={24} color="var(--color-gold)" />
          <input type="file" accept="image/*" capture="environment" multiple onChange={handlePhotoCapture} style={{ display: 'none' }} />
        </label>
      </header>

      <div className="content-padding mt-4">
        {creations.length === 0 ? (
          <div className="empty-state">
            <Camera size={40} color="var(--color-gray)" style={{ margin: '0 auto 10px', display: 'block' }} />
            <p>Ajoutez des photos de votre téléphone de vos créations finies.</p>
          </div>
        ) : (
          <div className="vitrine-grid">
            {creations.map((imgBase64, index) => (
              <div key={index} className="vitrine-item">
                 <img src={imgBase64} alt={`Création ${index}`} loading="lazy" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Vitrine;
