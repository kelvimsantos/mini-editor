import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import useEditorStore from '../../hooks/useEditorStore';

const createBladeGeometry = (width, height, joints) => {
  // Cria um plano (folha de grama) já orientado verticalmente
  const geometry = new THREE.PlaneGeometry(width, height, 1, joints);
  geometry.translate(0, height / 2, 0);
  
  // Rotaciona para ficar em pé (em torno de X)
  geometry.rotateX(-Math.PI / 2);

  // Aplica curvatura suave
  const positions = geometry.attributes.position.array;
  const vertex = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  for (let i = 0; i < positions.length; i += 3) {
    vertex.set(positions[i], positions[i + 1], positions[i + 2]);
    const t = vertex.y / height; // altura normalizada (0 na base, 1 na ponta)
    // Curva para frente (em torno de X)
    quat.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.3 * t);
    vertex.applyQuaternion(quat);
    positions[i] = vertex.x;
    positions[i + 1] = vertex.y;
    positions[i + 2] = vertex.z;
  }

  geometry.computeVertexNormals();
  return geometry;
};

export const GrassSystem = () => {
  const {
    size,
    showGrass,
    grassDensity,
    grassWidth,
    grassHeight,
  } = useEditorStore((state) => state.terrain);

  const bladeGeo = useMemo(
    () => createBladeGeometry(grassWidth, grassHeight, 4),
    [grassWidth, grassHeight]
  );

  const instancedGeo = useMemo(() => {
    if (!showGrass) return null;

    const geo = new THREE.InstancedBufferGeometry();
    geo.index = bladeGeo.index;
    geo.attributes.position = bladeGeo.attributes.position;
    geo.attributes.uv = bladeGeo.attributes.uv;
    geo.attributes.normal = bladeGeo.attributes.normal;

    const offsets = [];
    const rotations = [];
    const scales = [];

    const density = grassDensity || 30000;

    for (let i = 0; i < density; i++) {
      const x = (Math.random() - 0.5) * size;
      const z = (Math.random() - 0.5) * size;
      offsets.push(x, 0, z);

      const angle = Math.random() * Math.PI * 2;
      rotations.push(Math.sin(angle), Math.cos(angle));

      const scale = 0.8 + Math.random() * 1.5;
      scales.push(scale);
    }

    geo.setAttribute(
      'offset',
      new THREE.InstancedBufferAttribute(new Float32Array(offsets), 3)
    );
    geo.setAttribute(
      'rotation',
      new THREE.InstancedBufferAttribute(new Float32Array(rotations), 2)
    );
    geo.setAttribute(
      'scale',
      new THREE.InstancedBufferAttribute(new Float32Array(scales), 1)
    );

    return geo;
  }, [bladeGeo, size, grassDensity, showGrass]);

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: 0x3a9e3a,
      emissive: 0x112211,
      side: THREE.DoubleSide,
    });
  }, []);

  if (!showGrass || !instancedGeo) return null;

  return (
    <instancedMesh
      ref={useRef()}
      args={[instancedGeo, material, instancedGeo.attributes.offset.count]}
      frustumCulled={false}
      castShadow
      receiveShadow
    />
  );
};