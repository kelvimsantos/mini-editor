import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

const useEditorStore = create((set, get) => ({
  objects: [],
  selectedObjectId: null,
  transformMode: 'translate',

  ui: {
    showObjectsPanel: true,
    showProjectPanel: true,
    showExportPanel: true,
    showPropertiesPanel: true,
    showTerrainTools: true,
  },

  terrain: {
    size: 20,
    resolution: 64,
    heightmap: [],
    textures: { grass: '/textures/grass.jpg', rock: '/textures/rock.jpg', sand: '/textures/sand.jpg' },
    splatMap: null,
  },
  terrainMeshRef: null,

  brush: { enabled: false, strength: 0.1, radius: 2, sign: 1 },

  setUIVisible: (panel, visible) => set((state) => ({
    ui: { ...state.ui, [panel]: visible }
  })),

  toggleUIPanel: (panel) => set((state) => ({
    ui: { ...state.ui, [panel]: !state.ui[panel] }
  })),

  setTerrain: (updates) => set((state) => ({ terrain: { ...state.terrain, ...updates } })),
  setBrush: (updates) => set((state) => ({ brush: { ...state.brush, ...updates } })),
  setTerrainMeshRef: (ref) => set({ terrainMeshRef: ref }),

  addObject: (modelPath) => set((state) => ({
    objects: [...state.objects, {
      id: uuidv4(),
      modelPath,
      name: `Objeto ${state.objects.length + 1}`,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
    }],
  })),

  updateObject: (id, updates) => set((state) => ({
    objects: state.objects.map(obj => obj.id === id ? { ...obj, ...updates } : obj),
  })),

  removeObject: (id) => set((state) => ({
    objects: state.objects.filter(obj => obj.id !== id),
    selectedObjectId: state.selectedObjectId === id ? null : state.selectedObjectId,
  })),

  duplicateObject: (id) => set((state) => {
    const original = state.objects.find(obj => obj.id === id);
    if (!original) return state;
    
    const newObject = {
      ...original,
      id: uuidv4(),
      name: `${original.name} (cópia)`,
      position: [
        original.position[0] + 0.5,
        original.position[1],
        original.position[2] + 0.5,
      ],
    };
    
    return { objects: [...state.objects, newObject] };
  }),

  setSelectedObjectId: (id) => set({ selectedObjectId: id }),
  setTransformMode: (mode) => set({ transformMode: mode }),

  // ✅ Exportar projeto completo (terreno + objetos)
  exportProject: () => {
    const state = get();
    return JSON.stringify({
      terrain: state.terrain,
      objects: state.objects,
    }, null, 2);
  },

  // ✅ Exportar cena para o jogo (objetos + terrainParams)
  exportScene: () => {
    const state = get();
    return JSON.stringify({
      objects: state.objects,
      terrainParams: state.terrain,
    }, null, 2);
  },

  // ✅ NOVO: Exportar APENAS objetos (sem terrainParams)
  exportObjectsOnly: () => {
    const state = get();
    return JSON.stringify({
      objects: state.objects,  // ← SOMENTE OBJETOS!
    }, null, 2);
  },

  // Importar cena (apenas objetos)
  importScene: (json) => {
    try {
      const data = JSON.parse(json);
      set({
        objects: data.objects || [],
      });
    } catch (err) {
      alert('Arquivo inválido');
    }
  },

  // Importar projeto completo
  importProject: (json) => {
    try {
      const data = JSON.parse(json);
      set({
        terrain: data.terrain || { size: 20, resolution: 64 },
        objects: data.objects || [],
      });
    } catch (err) {
      alert('Arquivo de projeto inválido');
    }
  },
}));

export default useEditorStore;