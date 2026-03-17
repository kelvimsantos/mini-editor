import React, { useMemo, useRef, useEffect, useCallback, useState } from 'react';
import * as THREE from 'three';
import useEditorStore from '../../hooks/useEditorStore';

export const Terrain = () => {
  const { size, resolution, heightmap: savedHeightmap } = useEditorStore(state => state.terrain);
  const brush = useEditorStore(state => state.brush);
  const setTerrain = useEditorStore(state => state.setTerrain);
  const setTerrainMeshRef = useEditorStore(state => state.setTerrainMeshRef);
  const meshRef = useRef();
  const isPainting = useRef(false);
  const rafId = useRef();

  // Estado local para edição rápida
  const [localHeightmap, setLocalHeightmap] = useState(() => {
    const vertexCount = (resolution + 1) * (resolution + 1);
    if (savedHeightmap && savedHeightmap.length === vertexCount) {
      return savedHeightmap;
    }
    return new Array(vertexCount).fill(0);
  });

  // Sincroniza com o store apenas quando a pintura para
  const syncWithStore = useCallback(() => {
    setTerrain({ heightmap: localHeightmap });
  }, [localHeightmap, setTerrain]);

  // Atualiza o localHeightmap quando o savedHeightmap muda (importação)
  useEffect(() => {
    const vertexCount = (resolution + 1) * (resolution + 1);
    if (savedHeightmap && savedHeightmap.length === vertexCount) {
      setLocalHeightmap(savedHeightmap);
    }
  }, [savedHeightmap, resolution]);

  // Gera a geometria baseada no LOCAL HEIGHTMAP (rápido)
  const geometry = useMemo(() => {
    console.log('Reconstruindo geometria...');
    const width = resolution;
    const height = resolution;
    const vertices = [];
    const colors = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    const step = size / resolution;

    for (let y = 0; y <= height; y++) {
      for (let x = 0; x <= width; x++) {
        const px = (x - width / 2) * step;
        const pz = (y - height / 2) * step;
        const idx = y * (width + 1) + x;
        const py = localHeightmap[idx] || 0;

        vertices.push(px, py, pz);
        uvs.push(x / width, y / height);

        // EFEITO VISUAL - Cores baseadas na altura
        const r = 0.2 + py * 0.15;
        const g = 0.5 + py * 0.2;
        const b = 0.3 - py * 0.1;
        colors.push(r, g, b);

        normals.push(0, 1, 0);
      }
    }

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const a = x + y * (width + 1);
        const b = x + 1 + y * (width + 1);
        const c = x + 1 + (y + 1) * (width + 1);
        const d = x + (y + 1) * (width + 1);
        indices.push(a, b, c);
        indices.push(c, d, a);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    return geo;
  }, [size, resolution, localHeightmap]);

  // Registra a malha no store
  useEffect(() => {
    if (meshRef.current) {
      setTerrainMeshRef(meshRef.current);
    }
    return () => setTerrainMeshRef(null);
  }, [setTerrainMeshRef]);

  // Função de brush OTIMIZADA (atualiza apenas os atributos, não a geometria)
  const applyBrushAtPoint = (point) => {
    if (!meshRef.current || !brush.enabled) return;

    const geometry = meshRef.current.geometry;
    const positionAttr = geometry.attributes.position;
    const colorAttr = geometry.attributes.color;
    const positionsArray = positionAttr.array;
    const colorsArray = colorAttr.array;
    const numVertices = positionAttr.count;

    const radius = brush.radius;
    const strength = brush.strength;
    const sign = brush.sign;

    // Cria uma cópia para não modificar o estado durante a iteração
    const newHeightmap = [...localHeightmap];
    let modified = false;

    for (let i = 0; i < numVertices; i++) {
      const ix = i * 3;
      const vx = positionsArray[ix];
      const vz = positionsArray[ix + 2];

      const dx = vx - point.x;
      const dz = vz - point.z;
      const dist = Math.sqrt(dx * dx + dz * dz);

      if (dist < radius) {
        const falloff = 1 - dist / radius;
        const delta = sign * strength * falloff;
        newHeightmap[i] = (newHeightmap[i] || 0) + delta;
        modified = true;

        // Atualização DIRETA da geometria para feedback instantâneo
        const py = newHeightmap[i];
        positionsArray[ix + 1] = py;
        colorsArray[ix] = 0.2 + py * 0.15;
        colorsArray[ix + 1] = 0.5 + py * 0.2;
        colorsArray[ix + 2] = 0.3 - py * 0.1;
      }
    }

    if (modified) {
      // Sinaliza que os atributos foram atualizados
      positionAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;
      geometry.computeVertexNormals();

      // Atualiza o estado local (isso NÃO vai reconstruir a geometria imediatamente)
      setLocalHeightmap(newHeightmap);

      // Se não estiver mais pintando, sincroniza com o store
      if (!isPainting.current) {
        syncWithStore();
      }
    }
  };

  const handlePointerDown = (e) => {
    e.stopPropagation();
    if (!brush.enabled) return;
    isPainting.current = true;
    applyBrushAtPoint(e.point);
  };

  const handlePointerMove = (e) => {
    if (!isPainting.current || !brush.enabled) return;
    // Usa requestAnimationFrame para throttling e performance
    if (rafId.current) cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(() => {
      applyBrushAtPoint(e.point);
    });
  };

  const handlePointerUp = () => {
    isPainting.current = false;
    if (rafId.current) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
    // Sincroniza com o store ao final da pintura
    syncWithStore();
  };

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / -0.1, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <meshStandardMaterial
        vertexColors
        side={THREE.DoubleSide}
        emissive="#112211"
      />
    </mesh>
  );
};