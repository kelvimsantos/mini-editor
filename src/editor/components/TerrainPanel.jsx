import useEditorStore from '../../hooks/useEditorStore';

export const TerrainPanel = () => {
  const terrain = useEditorStore(state => state.terrain);
  const setTerrain = useEditorStore(state => state.setTerrain);

  return (
    <div style={{
      background: 'rgba(30,30,30,0.9)',
      color: 'white',
      padding: 15,
      width: 250,
      borderRadius: 8,
    }}>
      <h4>Terreno</h4>
      <label>Tamanho:</label>
      <input
        type="number"
        value={terrain.size}
        onChange={(e) => setTerrain({ size: parseFloat(e.target.value) })}
        style={{ width: '100%', marginBottom: 5 }}
      />
      <label>Resolução:</label>
      <input
        type="number"
        value={terrain.resolution}
        onChange={(e) => setTerrain({ resolution: parseInt(e.target.value) })}
        style={{ width: '100%', marginBottom: 5 }}
      />
      {/* Futuramente: botões para pintura, etc. */}
    </div>
  );
};