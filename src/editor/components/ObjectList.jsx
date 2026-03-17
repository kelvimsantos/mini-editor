// editor/components/ObjectList.jsx
import useEditorStore from '../../hooks/useEditorStore';

export const ObjectList = () => {
  const objects = useEditorStore(state => state.objects);
  const selectedId = useEditorStore(state => state.selectedObjectId);
  const setSelectedId = useEditorStore(state => state.setSelectedObjectId);
  const removeObject = useEditorStore(state => state.removeObject);

  return (
    <div style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(0,0,0,0.7)', color: 'white', padding: 10, borderRadius: 8, maxHeight: '300px', overflowY: 'auto' }}>
      <h3>Objetos na cena</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {objects.map(obj => (
          <li key={obj.id} style={{ cursor: 'pointer', margin: '5px 0', padding: '5px', background: selectedId === obj.id ? '#444' : 'transparent' }}>
            <span onClick={() => setSelectedId(obj.id)}>{obj.name || obj.modelPath.split('/').pop()}</span>
            <button onClick={() => removeObject(obj.id)} style={{ marginLeft: 10, background: 'red', color: 'white', border: 'none', borderRadius: 4 }}>X</button>
          </li>
        ))}
      </ul>
    </div>
  );
};