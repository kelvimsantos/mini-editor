import React, { useState } from 'react';
import useEditorStore from '../../hooks/useEditorStore';

export const TerrainTools = () => {
  const [isMinimized, setIsMinimized] = useState(false);
  const brush = useEditorStore(state => state.brush);
  const setBrush = useEditorStore(state => state.setBrush);
  const terrain = useEditorStore(state => state.terrain);
  const setTerrain = useEditorStore(state => state.setTerrain);

  return (
    <div style={{
      background: 'rgba(30,30,30,0.9)',
      color: 'white',
      padding: '10px',
      width: '250px',
      borderRadius: '8px',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: isMinimized ? '0' : '10px',
        cursor: 'pointer',
      }}>
        <h3 style={{ margin: 0, fontSize: '16px' }}>Ferramentas de Terreno</h3>
        <button
          onClick={() => setIsMinimized(!isMinimized)}
          style={{
            background: '#555',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            width: '24px',
            height: '24px',
            cursor: 'pointer',
          }}
        >
          {isMinimized ? '+' : '−'}
        </button>
      </div>

      {!isMinimized && (
        <>
          <h4 style={{ margin: '5px 0', fontSize: '14px' }}>Escultura</h4>
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>
              <input
                type="checkbox"
                checked={brush.enabled}
                onChange={(e) => setBrush({ enabled: e.target.checked })}
              /> Modo Escultura
            </label>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Força: {brush.strength.toFixed(2)}</label>
            <input
              type="range"
              min="0.01"
              max="0.5"
              step="0.01"
              value={brush.strength}
              onChange={(e) => setBrush({ strength: parseFloat(e.target.value) })}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Raio: {brush.radius.toFixed(1)}</label>
            <input
              type="range"
              min="0.5"
              max="5"
              step="0.1"
              value={brush.radius}
              onChange={(e) => setBrush({ radius: parseFloat(e.target.value) })}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Direção</label>
            <button
              onClick={() => setBrush({ sign: 1 })}
              style={{
                background: brush.sign === 1 ? '#007bff' : '#555',
                color: 'white',
                border: 'none',
                padding: '5px 10px',
                marginRight: '5px',
                cursor: 'pointer',
              }}
            >
              Elevar (+)
            </button>
            <button
              onClick={() => setBrush({ sign: -1 })}
              style={{
                background: brush.sign === -1 ? '#007bff' : '#555',
                color: 'white',
                border: 'none',
                padding: '5px 10px',
                cursor: 'pointer',
              }}
            >
              Rebaixar (-)
            </button>
          </div>

          <hr style={{ margin: '15px 0', borderColor: '#555' }} />

          <h4 style={{ margin: '5px 0', fontSize: '14px' }}>Configurações</h4>
          
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Tamanho: {terrain.size}</label>
            <input
              type="range"
              min="5"
              max="50"
              step="1"
              value={terrain.size}
              onChange={(e) => setTerrain({ size: parseInt(e.target.value) })}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Resolução: {terrain.resolution}</label>
            <input
              type="range"
              min="8"
              max="128"
              step="8"
              value={terrain.resolution}
              onChange={(e) => setTerrain({ resolution: parseInt(e.target.value) })}
              style={{ width: '100%' }}
            />
            <p style={{ fontSize: '10px', color: '#aaa', marginTop: '5px' }}>
              Maior resolução = mais detalhe, porém mais pesado
            </p>
          </div>

          <button
            onClick={() => {
              if (window.confirm('Resetar o terreno para plano?')) {
                const vertexCount = (terrain.resolution + 1) * (terrain.resolution + 1);
                setTerrain({ heightmap: new Array(vertexCount).fill(0) });
              }
            }}
            style={{
              width: '100%',
              padding: '8px',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              marginTop: '5px',
            }}
          >
            Resetar Terreno
          </button>
        </>
      )}
    </div>
  );
};