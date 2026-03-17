import React from 'react';
import useEditorStore from '../../hooks/useEditorStore';

export const Toolbar = () => {
  const ui = useEditorStore(state => state.ui);
  const toggleUIPanel = useEditorStore(state => state.toggleUIPanel);
  const addObject = useEditorStore(state => state.addObject);

  const addCube = () => {
    addObject('/models/cube.glb');
  };

  const buttonStyle = (isActive) => ({
    background: isActive ? '#007bff' : '#444',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    padding: '8px 12px',
    margin: '0 5px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 'bold',
  });

  return (
    <div style={{
      position: 'absolute',
      top: 10,
      left: 220,
      zIndex: 200,
      display: 'flex',
      gap: '5px',
      background: 'rgba(30,30,30,0.9)',
      padding: '8px',
      borderRadius: '8px',
      backdropFilter: 'blur(5px)',
      boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
    }}>
      <button
        style={buttonStyle(ui.showObjectsPanel)}
        onClick={() => toggleUIPanel('showObjectsPanel')}
        title="Mostrar/ocultar painel de objetos"
      >
        📦 Objetos
      </button>
      <button
        style={buttonStyle(ui.showProjectPanel)}
        onClick={() => toggleUIPanel('showProjectPanel')}
        title="Mostrar/ocultar painel de projeto"
      >
        💾 Projeto
      </button>
      <button
        style={buttonStyle(ui.showExportPanel)}
        onClick={() => toggleUIPanel('showExportPanel')}
        title="Mostrar/ocultar painel de exportação"
      >
        📤 Exportar
      </button>
      <button
        style={buttonStyle(ui.showPropertiesPanel)}
        onClick={() => toggleUIPanel('showPropertiesPanel')}
        title="Mostrar/ocultar propriedades"
      >
        ⚙️ Propriedades
      </button>
      <button
        style={buttonStyle(ui.showTerrainTools)}
        onClick={() => toggleUIPanel('showTerrainTools')}
        title="Mostrar/ocultar ferramentas de terreno"
      >
        ⛰️ Terreno
      </button>
      
      {/* Separador */}
      <div style={{ width: '1px', background: '#555', margin: '0 5px' }} />

      {/* Botão de adicionar cubo (atalho) */}
      <button
        onClick={addCube}
        style={{
          background: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          padding: '8px 12px',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: 'bold',
        }}
        title="Adicionar cubo"
      >
        ➕ Cubo
      </button>
    </div>
  );
};