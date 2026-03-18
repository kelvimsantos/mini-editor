import React, { useState } from 'react';
import useEditorStore from '../../hooks/useEditorStore';

export const PaintTools = () => {
  const [isMinimized, setIsMinimized] = useState(false);
  const brush = useEditorStore(state => state.brush);
  const setBrush = useEditorStore(state => state.setBrush);
  const terrain = useEditorStore(state => state.terrain);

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
        <h3 style={{ margin: 0, fontSize: '16px' }}>
          {terrain.paintMode === 'height' ? 'Escultura' : 'Pintura'}
        </h3>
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

          {terrain.paintMode === 'height' && (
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
          )}
        </>
      )}
    </div>
  );
};