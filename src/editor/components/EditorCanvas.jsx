// editor/components/EditorCanvas.jsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, TransformControls, useGLTF } from '@react-three/drei';
import { useRef } from 'react';
import useEditorStore from '../../hooks/useEditorStore';
import { Terrain } from './Terrain';
const EditorObject = ({ obj, onRef }) => {
  const { id, modelPath, position, rotation, scale } = obj;
  const groupRef = useRef();

  // Notifica o pai quando a ref estiver disponível
  const setRef = (ref) => {
    if (ref) {
      onRef(id, ref);
    }
  };

  const { scene } = useGLTF(modelPath);

  return (
    <group
      ref={(node) => {
        groupRef.current = node;
        setRef(node);
      }}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      <primitive object={scene.clone()} />
    </group>
  );
};

export const EditorCanvas = () => {
  const objects = useEditorStore(state => state.objects);
  const selectedObjectId = useEditorStore(state => state.selectedObjectId);
  const updateObject = useEditorStore(state => state.updateObject);
  const transformMode = useEditorStore(state => state.transformMode);

  const objectRefs = useRef({});

  const setObjectRef = (id, ref) => {
    if (ref) {
      objectRefs.current[id] = ref;
    } else {
      delete objectRefs.current[id];
    }
  };

  return (
    <Canvas camera={{ position: [5, 5, 5], fov: 60 }} style={{ background: '#111' }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 5]} intensity={1} />
      <Grid
        args={[20, 20]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#6f6f6f"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#9f9f9f"
      />
      <Terrain />
      <mesh position={[0, 2, 0]}>
       
  <boxGeometry args={[1,1,1]} />
  <meshStandardMaterial color="red" />
</mesh>

  

      <OrbitControls makeDefault />

      {objects.map(obj => (
        <EditorObject
          key={obj.id}
          obj={obj}
          onRef={setObjectRef}
        />
      ))}

      {selectedObjectId && objectRefs.current[selectedObjectId] && (
        <TransformControls
          object={objectRefs.current[selectedObjectId]}
          mode={transformMode}
          onChange={() => {
            const ref = objectRefs.current[selectedObjectId];
            if (ref) {
              updateObject(selectedObjectId, {
                position: ref.position.toArray(),
                rotation: ref.rotation.toArray(),
                scale: ref.scale.toArray(),
              });
            }
          }}
        />
      )}
    </Canvas>
  );
};