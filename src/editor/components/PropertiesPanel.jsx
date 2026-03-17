import { useState } from 'react';
import useEditorStore from '../../hooks/useEditorStore';

export const PropertiesPanel = () => {
  const [isMinimized, setIsMinimized] = useState(false);
  const selectedObjectId = useEditorStore(state => state.selectedObjectId);
  const objects = useEditorStore(state => state.objects);
  const updateObject = useEditorStore(state => state.updateObject);
  const removeObject = useEditorStore(state => state.removeObject);
  const duplicateObject = useEditorStore(state => state.duplicateObject);
  const transformMode = useEditorStore(state => state.transformMode);
  const setTransformMode = useEditorStore(state => state.setTransformMode);

  const selected = objects.find(obj => obj.id === selectedObjectId);

  return (
    <div style={{
      background: 'rgba(30,30,30,0.9)',
      color: 'white',
      padding: '10px',
      width: '250px',
      borderRadius: '8px',
    }}>
      {/* Cabeçalho com título e botão minimizar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: isMinimized ? '0' : '10px',
        cursor: 'pointer',
      }}>
        <h3 style={{ margin: 0, fontSize: '16px' }}>Propriedades</h3>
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
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
          }}
        >
          {isMinimized ? '+' : '−'}
        </button>
      </div>

      {/* Conteúdo do painel (visível apenas se não minimizado) */}
      {!isMinimized && (
        <>
          {/* Botões de modo */}
          <div style={{ display: 'flex', gap: '5px', marginBottom: '15px' }}>
            <button
              onClick={() => setTransformMode('translate')}
              style={{
                flex: 1,
                background: transformMode === 'translate' ? '#007bff' : '#555',
                color: 'white',
                border: 'none',
                padding: '5px',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Mover
            </button>
            <button
              onClick={() => setTransformMode('rotate')}
              style={{
                flex: 1,
                background: transformMode === 'rotate' ? '#007bff' : '#555',
                color: 'white',
                border: 'none',
                padding: '5px',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Rotacionar
            </button>
            <button
              onClick={() => setTransformMode('scale')}
              style={{
                flex: 1,
                background: transformMode === 'scale' ? '#007bff' : '#555',
                color: 'white',
                border: 'none',
                padding: '5px',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Escalar
            </button>
          </div>

          {!selected && <p style={{ margin: '10px 0', color: '#ccc' }}>Nenhum objeto selecionado.</p>}

          {selected && (
            <>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>Nome:</label>
              <input
                type="text"
                value={selected.name || ''}
                onChange={(e) => updateObject(selected.id, { name: e.target.value })}
                style={{ width: '100%', marginBottom: '10px', padding: '4px', borderRadius: '4px', border: '1px solid #555', background: '#444', color: 'white' }}
              />

              <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>Posição X:</label>
              <input
                type="number"
                value={selected.position[0]}
                onChange={(e) => updateObject(selected.id, { position: [parseFloat(e.target.value), selected.position[1], selected.position[2]] })}
                style={{ width: '100%', marginBottom: '5px', padding: '4px', borderRadius: '4px', border: '1px solid #555', background: '#444', color: 'white' }}
              />
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>Posição Y:</label>
              <input
                type="number"
                value={selected.position[1]}
                onChange={(e) => updateObject(selected.id, { position: [selected.position[0], parseFloat(e.target.value), selected.position[2]] })}
                style={{ width: '100%', marginBottom: '5px', padding: '4px', borderRadius: '4px', border: '1px solid #555', background: '#444', color: 'white' }}
              />
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>Posição Z:</label>
              <input
                type="number"
                value={selected.position[2]}
                onChange={(e) => updateObject(selected.id, { position: [selected.position[0], selected.position[1], parseFloat(e.target.value)] })}
                style={{ width: '100%', marginBottom: '10px', padding: '4px', borderRadius: '4px', border: '1px solid #555', background: '#444', color: 'white' }}
              />

              <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>Rotação X (rad):</label>
              <input
                type="number"
                step="0.1"
                value={selected.rotation[0]}
                onChange={(e) => updateObject(selected.id, { rotation: [parseFloat(e.target.value), selected.rotation[1], selected.rotation[2]] })}
                style={{ width: '100%', marginBottom: '5px', padding: '4px', borderRadius: '4px', border: '1px solid #555', background: '#444', color: 'white' }}
              />
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>Rotação Y (rad):</label>
              <input
                type="number"
                step="0.1"
                value={selected.rotation[1]}
                onChange={(e) => updateObject(selected.id, { rotation: [selected.rotation[0], parseFloat(e.target.value), selected.rotation[2]] })}
                style={{ width: '100%', marginBottom: '5px', padding: '4px', borderRadius: '4px', border: '1px solid #555', background: '#444', color: 'white' }}
              />
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>Rotação Z (rad):</label>
              <input
                type="number"
                step="0.1"
                value={selected.rotation[2]}
                onChange={(e) => updateObject(selected.id, { rotation: [selected.rotation[0], selected.rotation[1], parseFloat(e.target.value)] })}
                style={{ width: '100%', marginBottom: '10px', padding: '4px', borderRadius: '4px', border: '1px solid #555', background: '#444', color: 'white' }}
              />

              <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>Escala X:</label>
              <input
                type="number"
                step="0.1"
                value={selected.scale[0]}
                onChange={(e) => updateObject(selected.id, { scale: [parseFloat(e.target.value), selected.scale[1], selected.scale[2]] })}
                style={{ width: '100%', marginBottom: '5px', padding: '4px', borderRadius: '4px', border: '1px solid #555', background: '#444', color: 'white' }}
              />
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>Escala Y:</label>
              <input
                type="number"
                step="0.1"
                value={selected.scale[1]}
                onChange={(e) => updateObject(selected.id, { scale: [selected.scale[0], parseFloat(e.target.value), selected.scale[2]] })}
                style={{ width: '100%', marginBottom: '5px', padding: '4px', borderRadius: '4px', border: '1px solid #555', background: '#444', color: 'white' }}
              />
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '12px' }}>Escala Z:</label>
              <input
                type="number"
                step="0.1"
                value={selected.scale[2]}
                onChange={(e) => updateObject(selected.id, { scale: [selected.scale[0], selected.scale[1], parseFloat(e.target.value)] })}
                style={{ width: '100%', marginBottom: '10px', padding: '4px', borderRadius: '4px', border: '1px solid #555', background: '#444', color: 'white' }}
              />

              <button
        onClick={() => duplicateObject(selected.id)}
        style={{
          flex: 1,
          padding: '8px',
          background: '#17a2b8',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        Duplicar
      </button> 

              <button
                onClick={() => removeObject(selected.id)}
                style={{
                  width: '100%',
                  padding: '8px',
                  background: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  marginTop: '10px',
                }}
              >
                Remover Objeto
              </button>


                      

            </>
            
          )}
        </>
      )}
    </div>
  );
};