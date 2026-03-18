import React, { useState, useRef } from 'react';
import useEditorStore from '../../hooks/useEditorStore';
import { v4 as uuidv4 } from 'uuid';

export const TexturePanel = () => {
  const [isMinimized, setIsMinimized] = useState(false);
  const { terrain, brush, setBrush } = useEditorStore();
  const fileInputRef = useRef();

  const colors = [
    { name: 'Grama', value: '#3a9e3a' },
    { name: 'Terra', value: '#8b5a2b' },
    { name: 'Pedra', value: '#6b6b6b' },
    { name: 'Areia', value: '#dbb87c' },
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const newTexture = {
        id: uuidv4(),
        name: file.name,
        url,
        color: '#cccccc',
      };
      useEditorStore.getState().addTexture(newTexture);
      setBrush({ textureId: newTexture.id, mode: 'stamp' });
    }
  };

  return (
    <div style={{
      background: 'rgba(30,30,30,0.95)',
      color: 'white',
      padding: '15px',
      width: '250px',
      borderRadius: '8px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h4>Pincel</h4>
        <button onClick={() => setIsMinimized(!isMinimized)}>
          {isMinimized ? '+' : '−'}
        </button>
      </div>

      {!isMinimized && (
        <>
          <div style={{ marginBottom: 10 }}>
            <label>Modo:</label>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              <button
                onClick={() => setBrush({ mode: 'height' })}
                style={{
                  flex: 1,
                  background: brush.mode === 'height' ? '#007bff' : '#555',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  padding: 8,
                  cursor: 'pointer',
                }}
              >
                Escultura
              </button>
              <button
                onClick={() => setBrush({ mode: 'color' })}
                style={{
                  flex: 1,
                  background: brush.mode === 'color' ? '#007bff' : '#555',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  padding: 8,
                  cursor: 'pointer',
                }}
              >
                Cores
              </button>
              <button
                onClick={() => setBrush({ mode: 'stamp' })}
                style={{
                  flex: 1,
                  background: brush.mode === 'stamp' ? '#007bff' : '#555',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  padding: 8,
                  cursor: 'pointer',
                }}
              >
                Stamp
              </button>
            </div>
          </div>

          {brush.mode === 'color' && (
            <div>
              <label>Cores:</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
                {colors.map(c => (
                  <button
                    key={c.value}
                    onClick={() => setBrush({ color: c.value })}
                    style={{
                      padding: 10,
                      background: c.value,
                      color: 'white',
                      border: brush.color === c.value ? '2px solid white' : 'none',
                      borderRadius: 4,
                      cursor: 'pointer',
                      textShadow: '1px 1px 2px black',
                    }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(brush.mode === 'stamp') && (
            <>
              <div style={{ marginBottom: 10 }}>
                <button
                  onClick={() => fileInputRef.current.click()}
                  style={{
                    width: '100%',
                    padding: 8,
                    background: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: 4,
                    cursor: 'pointer',
                  }}
                >
                  + Carregar Textura
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
              </div>

              <div>
                <label>Texturas:</label>
                <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                  {terrain.textures.map(tex => (
                    <button
                      key={tex.id}
                      onClick={() => {
                        console.log('🎯 Selecionada textura:', tex.id, tex.name);
                        setBrush({ textureId: tex.id });
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        width: '100%',
                        padding: 5,
                        background: brush.textureId === tex.id ? '#007bff' : '#444',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer',
                        marginBottom: 5,
                      }}
                    >
                      <div style={{
                        width: 30,
                        height: 30,
                        background: `url(${tex.url}) center/cover`,
                        border: '1px solid white',
                      }} />
                      <span>{tex.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};