import React, { useMemo, useRef, useEffect, useCallback, useState } from 'react';
import * as THREE from 'three';
import useEditorStore from '../../hooks/useEditorStore';

export const Terrain = () => {
  const {
    size,
    resolution,
    heightmap: savedHeightmap,
    textures,
  } = useEditorStore((state) => state.terrain);

  const brush = useEditorStore((state) => state.brush);
  const setTerrain = useEditorStore((state) => state.setTerrain);
  const setTerrainMeshRef = useEditorStore((state) => state.setTerrainMeshRef);

  const meshRef = useRef();
  const isPainting = useRef(false);
  const rafId = useRef();

  // 🎨 CANVAS (para pintura)
  const textureCanvas = useRef(document.createElement('canvas'));
  const textureCtx = useRef(null);
  const [canvasTexture, setCanvasTexture] = useState(null);

  useEffect(() => {
    const canvas = textureCanvas.current;
    canvas.width = 1024;
    canvas.height = 1024;

    const ctx = canvas.getContext('2d');
    textureCtx.current = ctx;

    ctx.fillStyle = '#3a9e3a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;

    setCanvasTexture(tex);
  }, []);

  // Texturas para stamp
  const [loadedTextures, setLoadedTextures] = useState([]);
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    Promise.all(
      textures.map(tex =>
        new Promise(resolve => {
          loader.load(tex.url, resolve, undefined, () => resolve(null));
        })
      )
    ).then(setLoadedTextures);
  }, [textures]);

  // HEIGHTMAP
  const [localHeightmap, setLocalHeightmap] = useState(() => {
    const vertexCount = (resolution + 1) * (resolution + 1);
    if (savedHeightmap && savedHeightmap.length === vertexCount) return savedHeightmap;
    return new Array(vertexCount).fill(0);
  });

  const syncWithStore = useCallback(() => {
    setTerrain({ heightmap: localHeightmap });
  }, [localHeightmap, setTerrain]);

  useEffect(() => {
    const vertexCount = (resolution + 1) * (resolution + 1);
    if (savedHeightmap && savedHeightmap.length === vertexCount) {
      setLocalHeightmap(savedHeightmap);
    }
  }, [savedHeightmap, resolution]);

  // GEOMETRIA (com cores)
  const geometry = useMemo(() => {
    const width = resolution;
    const height = resolution;
    const vertices = [];
    const uvs = [];
    const colors = [];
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

        // Cor baseada na altura (gradiente verde)
        const r = 0.2 + py * 0.15;
        const g = 0.5 + py * 0.2;
        const b = 0.3 - py * 0.1;
        colors.push(r, g, b);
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
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    return geo;
  }, [size, resolution]); // sem localHeightmap – altura será atualizada separadamente

  // Atualiza altura e cores durante escultura
  useEffect(() => {
    if (!meshRef.current) return;

    const geom = meshRef.current.geometry;
    const posAttr = geom.attributes.position;
    const colorAttr = geom.attributes.color;
    const positions = posAttr.array;
    const colors = colorAttr.array;

    const step = size / resolution;
    const width = resolution;

    for (let i = 0; i < positions.length / 3; i++) {
      const ix = i * 3;
      const yIdx = Math.floor(i / (width + 1));
      const xIdx = i % (width + 1);

      const px = (xIdx - width / 2) * step;
      const pz = (yIdx - width / 2) * step;
      const py = localHeightmap[i] || 0;

      positions[ix] = px;
      positions[ix + 1] = py;
      positions[ix + 2] = pz;

      // Atualiza cor com base na altura
      const r = 0.2 + py * 0.15;
      const g = 0.5 + py * 0.2;
      const b = 0.3 - py * 0.1;
      colors[ix] = r;
      colors[ix + 1] = g;
      colors[ix + 2] = b;
    }

    posAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;
    geom.computeVertexNormals();
  }, [localHeightmap, size, resolution]);

  // MATERIAL (textura + cores)
  const material = useMemo(() => {
    if (!canvasTexture) return null;

    return new THREE.MeshStandardMaterial({
      map: canvasTexture,
      vertexColors: true, // ativa o uso das cores dos vértices
      side: THREE.DoubleSide,
    });
  }, [canvasTexture]);

  useEffect(() => {
    if (meshRef.current) setTerrainMeshRef(meshRef.current);
    return () => setTerrainMeshRef(null);
  }, [setTerrainMeshRef]);

  // 🎯 BRUSH
  const applyBrushAtPoint = (point) => {
    if (!meshRef.current || !brush.enabled) return;

    const geom = meshRef.current.geometry;
    const posAttr = geom.attributes.position;
    const uvAttr = geom.attributes.uv;

    const positions = posAttr.array;
    const numVerts = posAttr.count;

    const radius = brush.radius;
    const strength = brush.strength;
    const sign = brush.sign;

    const ctx = textureCtx.current;
    const canvas = textureCanvas.current;

    // HEIGHT (escultura)
    if (brush.mode === 'height') {
      const newHeights = [...localHeightmap];

      for (let i = 0; i < numVerts; i++) {
        const ix = i * 3;
        const vx = positions[ix];
        const vz = positions[ix + 2];

        const dx = vx - point.x;
        const dz = vz - point.z;
        const dist = Math.sqrt(dx * dx + dz * dz);

        if (dist < radius) {
          const falloff = 1 - dist / radius;
          newHeights[i] += sign * strength * falloff;
          // a atualização visual ocorrerá via useEffect acima
        }
      }

      setLocalHeightmap(newHeights);
    }

    // 🎨 COLOR (pinta no canvas)
    if (brush.mode === 'color') {
      for (let i = 0; i < numVerts; i++) {
        const ix = i * 3;
        const vx = positions[ix];
        const vz = positions[ix + 2];

        const dx = vx - point.x;
        const dz = vz - point.z;
        const dist = Math.sqrt(dx * dx + dz * dz);

        if (dist < radius) {
          const ux = uvAttr.getX(i);
          const uy = uvAttr.getY(i);

          const px = ux * canvas.width;
          const py = (1 - uy) * canvas.height;

          const sizePx = radius * 50;

          ctx.save();
          ctx.globalAlpha = 1.0;
          ctx.beginPath();
          ctx.arc(px, py, sizePx, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = brush.color;
          ctx.fillRect(px - sizePx, py - sizePx, sizePx * 2, sizePx * 2);
          ctx.restore();
        }
      }

      canvasTexture.needsUpdate = true;
    }

    // 🧱 STAMP (aplica textura no canvas)
    if (brush.mode === 'stamp') {
      const texIndex = textures.findIndex(t => t.id === brush.textureId);
      const texture = loadedTextures[texIndex];
      if (!texture || !texture.image) return;

      for (let i = 0; i < numVerts; i++) {
        const ix = i * 3;
        const vx = positions[ix];
        const vz = positions[ix + 2];

        const dx = vx - point.x;
        const dz = vz - point.z;
        const dist = Math.sqrt(dx * dx + dz * dz);

        if (dist < radius) {
          const ux = uvAttr.getX(i);
          const uy = uvAttr.getY(i);

          const px = ux * canvas.width;
          const py = (1 - uy) * canvas.height;

          const sizePx = radius * 50;

          ctx.save();
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.arc(px, py, sizePx, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(
            texture.image,
            px - sizePx,
            py - sizePx,
            sizePx * 2,
            sizePx * 2
          );
          ctx.restore();
        }
      }

      canvasTexture.needsUpdate = true;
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

    if (brush.mode === 'height') syncWithStore();
  };

  if (!material) return null;

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      rotation={[-Math.PI / -0.1, 0, 0]}
      receiveShadow
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    />
  );
};