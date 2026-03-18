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
    textures: [
      { id: 'grass', name: 'Grama', url: '/textures/grass.jpg', color: '#3a9e3a' },
      { id: 'rock', name: 'Rocha', url: '/textures/rock.jpg', color: '#6b6b6b' },
      { id: 'sand', name: 'Areia', url: '/textures/sand.jpg', color: '#dbb87c' },
    ],
    showGrass: false,
    grassDensity: 30000,
    grassWidth: 0.12,
    grassHeight: 1.0,
    windStrength: 0.3,
    windSpeed: 0.5,
  },
  terrainMeshRef: null,

  brush: {
    enabled: false,
    strength: 0.1,
    radius: 2,
    sign: 1,
    mode: 'height',   // 'height', 'color', 'stamp'
    color: '#3a9e3a',
    textureId: 'grass',
  },

  setUIVisible: (panel, visible) => set((state) => ({
    ui: { ...state.ui, [panel]: visible }
  })),

  toggleUIPanel: (panel) => set((state) => ({
    ui: { ...state.ui, [panel]: !state.ui[panel] }
  })),

  setTerrain: (updates) => set((state) => ({ terrain: { ...state.terrain, ...updates } })),
  setBrush: (updates) => set((state) => ({ brush: { ...state.brush, ...updates } })),
  setTerrainMeshRef: (ref) => set({ terrainMeshRef: ref }),

  addTexture: (texture) => set((state) => ({
    terrain: { ...state.terrain, textures: [...state.terrain.textures, texture] }
  })),

  removeTexture: (id) => set((state) => ({
    terrain: { ...state.terrain, textures: state.terrain.textures.filter(t => t.id !== id) }
  })),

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

  exportProject: () => {
    const state = get();
    return JSON.stringify({ terrain: state.terrain, objects: state.objects }, null, 2);
  },

  exportScene: () => {
    const state = get();
    return JSON.stringify({ objects: state.objects, terrainParams: state.terrain }, null, 2);
  },

  exportObjectsOnly: () => {
    const state = get();
    return JSON.stringify({ objects: state.objects }, null, 2);
  },

  importScene: (json) => {
    try {
      const data = JSON.parse(json);
      set({ objects: data.objects || [] });
    } catch (err) {
      alert('Arquivo inválido');
    }
  },

  importProject: (json) => {
    try {
      const data = JSON.parse(json);
      set({ terrain: data.terrain || { size: 20, resolution: 64 }, objects: data.objects || [] });
    } catch (err) {
      alert('Arquivo de projeto inválido');
    }
  },
}));

export default useEditorStore;