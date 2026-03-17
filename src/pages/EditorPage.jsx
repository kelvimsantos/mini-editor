import { EditorCanvas } from '../editor/components/EditorCanvas';
import { ObjectList } from '../editor/components/ObjectList';
import { PropertiesPanel } from '../editor/components/PropertiesPanel';
import { TerrainTools } from '../editor/components/TerrainTools';
import { Toolbar } from '../editor/components/Toolbar'; // importe a Toolbar
import useEditorStore from '../hooks/useEditorStore';
import { useRef } from 'react';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

export const EditorPage = () => {
  const addObject = useEditorStore(state => state.addObject);
  const exportScene = useEditorStore(state => state.exportScene);
  const importScene = useEditorStore(state => state.importScene);
  const terrainMeshRef = useEditorStore(state => state.terrainMeshRef);
  const ui = useEditorStore(state => state.ui);

  const exportProject = useEditorStore(state => state.exportProject);
  const importProject = useEditorStore(state => state.importProject);

  const fileInputRef = useRef();
  const projectFileInputRef = useRef();

  const availableModels = [
    '/models/pine_tree.glb',
    '/models/palm_tree.glb',
    '/models/tree2.glb',
    '/models/tree3.glb',
    '/models/tree4.glb',
    '/models/rock-low1.glb',
  ];


  const handleExportObjectsOnly = () => {
  const json = exportObjectsOnly();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'objects.json';
  a.click();
  URL.revokeObjectURL(url);
};




  const handleExportGameJSON = () => {
    const json = exportScene();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scene.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportTerrainGLB = () => {
    if (!terrainMeshRef) {
      alert('Terreno não encontrado ou não renderizado.');
      return;
    }

    const exporter = new GLTFExporter();
    exporter.parse(
      terrainMeshRef,
      (gltf) => {
        const blob = new Blob([gltf], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'terrain.glb';
        a.click();
        URL.revokeObjectURL(url);
      },
      (error) => {
        console.error('Erro ao exportar GLB:', error);
        alert('Erro ao exportar GLB.');
      },
      { binary: true }
    );
  };

  const handleSaveProject = () => {
    const json = exportProject();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'project.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadProject = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => importProject(event.target.result);
      reader.readAsText(file);
    }
  };

  const handleImportJSON = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => importScene(event.target.result);
      reader.readAsText(file);
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <EditorCanvas />
      <ObjectList />
      <Toolbar /> {/* Barra de ferramentas principal */}

      {/* Container flex para os painéis do lado direito */}
      <div style={{
        position: 'absolute',
        top: 60, // mais abaixo para não sobrepor a toolbar
        right: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        zIndex: 100,
        maxHeight: 'calc(100vh - 80px)',
        overflowY: 'auto',
        pointerEvents: 'auto',
      }}>
        {/* Painel de adicionar objetos - condicional */}
        {ui.showObjectsPanel && (
          <div style={{
            background: 'rgba(30,30,30,0.95)',
            color: 'white',
            padding: '15px',
            width: '250px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
          }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '16px' }}>Adicionar Objeto</h3>
            {availableModels.map(model => (
              <button
                key={model}
                onClick={() => addObject(model)}
                style={{
                  display: 'block',
                  width: '100%',
                  margin: '5px 0',
                  padding: '8px',
                  background: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                {model.split('/').pop()}
              </button>
            ))}
          </div>
        )}

        {/* Painel de Projeto - condicional */}
        {ui.showProjectPanel && (
          <div style={{
            background: 'rgba(30,30,30,0.95)',
            color: 'white',
            padding: '15px',
            width: '250px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
          }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '16px' }}>Projeto (Edição)</h3>
            <button
              onClick={handleSaveProject}
              style={{
                width: '100%',
                marginBottom: '5px',
                padding: '8px',
                background: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              💾 Salvar Projeto
            </button>
            <button
              onClick={() => projectFileInputRef.current.click()}
              style={{
                width: '100%',
                padding: '8px',
                background: '#ffc107',
                color: 'black',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              📂 Carregar Projeto
            </button>
            <input
              type="file"
              ref={projectFileInputRef}
              onChange={handleLoadProject}
              accept=".json"
              style={{ display: 'none' }}
            />
          </div>
        )}

        {/* Painel de Exportação - condicional */}
        {ui.showExportPanel && (
          <div style={{
            background: 'rgba(30,30,30,0.95)',
            color: 'white',
            padding: '15px',
            width: '250px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
          }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '16px' }}>Exportar para o Jogo</h3>
            <button
              onClick={handleExportTerrainGLB}
              style={{
                width: '100%',
                marginBottom: '5px',
                padding: '8px',
                background: '#17a2b8',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              🌍 Terreno (GLB)
            </button>
            <button
              onClick={handleExportGameJSON}
              style={{
                width: '100%',
                marginBottom: '5px',
                padding: '8px',
                background: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              📦 Cena (JSON)
            </button>

       
          <button
            onClick={handleExportObjectsOnly}
            style={{
              width: '100%',
              marginBottom: '5px',
              padding: '8px',
              background: '#6f42c1', // roxo
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            📦 Apenas Objetos (JSON)
          </button>

            <h4 style={{ margin: '10px 0 5px', fontSize: '14px' }}>Importar (legado)</h4>
            <button
              onClick={() => fileInputRef.current.click()}
              style={{
                width: '100%',
                padding: '8px',
                background: '#ffc107',
                color: 'black',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Importar Cena (JSON)
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportJSON}
              accept=".json"
              style={{ display: 'none' }}
            />
          </div>
        )}

        {/* Painel de propriedades dos objetos - condicional */}
        {ui.showPropertiesPanel && <PropertiesPanel />}

        {/* Painel de ferramentas do terreno - condicional */}
        {ui.showTerrainTools && <TerrainTools />}
      </div>
    </div>
  );
};