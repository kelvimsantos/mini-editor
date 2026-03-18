import React, { useState } from 'react';
import useEditorStore from '../../hooks/useEditorStore';

export const GrassPanel = () => {
  const [isMinimized, setIsMinimized] = useState(false);
  const terrain = useEditorStore((state) => state.terrain);
  const setTerrain = useEditorStore((state) => state.setTerrain);

  return (
    <div
      style={{
        background: 'rgba(30,30,30,0.95)',
        color: 'white',
        padding: '15px',
        width: '250px',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: isMinimized ? '0' : '10px',
          cursor: 'pointer',
        }}
      >
        <h3 style={{ margin: 0, fontSize: '16px' }}>Grama 3D</h3>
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
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>
              <input
                type="checkbox"
                checked={terrain.showGrass}
                onChange={(e) => setTerrain({ showGrass: e.target.checked })}
              />{' '}
              Ativar Grama
            </label>
          </div>

          {terrain.showGrass && (
            <>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>
                  Densidade: {(terrain.grassDensity || 30000).toLocaleString()}
                </label>
                <input
                  type="range"
                  min="1000"
                  max="100000"
                  step="1000"
                  value={terrain.grassDensity || 30000}
                  onChange={(e) =>
                    setTerrain({ grassDensity: parseInt(e.target.value) })
                  }
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block', marginBottom: '5px' }}>
                  Altura: {terrain.grassHeight?.toFixed(2)}m
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={terrain.grassHeight || 1.0}
                  onChange={(e) =>
                    setTerrain({ grassHeight: parseFloat(e.target.value) })
                  }
                  style={{ width: '100%' }}
                />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};