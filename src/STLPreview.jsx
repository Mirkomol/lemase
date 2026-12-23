/** @jsxImportSource ./i18n */
import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Plus, Minus, RotateCcw } from "lucide-react";

// Render the actual millimetre mesh from the downloadable archive.
function init(host) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.001, 40);
  host.appendChild(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minZoom = 0.5;
  controls.maxZoom = 4;
  const render = () => renderer.render(scene, camera);
  controls.addEventListener("change", render);
  const material = new T.MeshStandardMaterial({
    color: 0x7960fc,
    roughness: 0.54,
    side: T.DoubleSide,
  });
  const mesh = new T.Mesh(new T.BufferGeometry(), material);
  const grid = new T.GridHelper(8, 40, 0xb6b7de, 0xc6c7ec);
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  scene.add(mesh, grid, new T.HemisphereLight(0xffffff, 0xc5caff, 1.55));
  for (const [x, y, z, n] of [
    [-3, 6, 3, 2.6],
    [4, 3, -3, 1.35],
  ]) {
    const lamp = new T.DirectionalLight(0xffffff, n);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h);
    const a = w / h,
      limit = 1.31;
    camera.right = limit * Math.max(a, 1);
    camera.left = -camera.right;
    camera.top = limit * Math.max(1 / a, 1);
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    render();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  function reset() {
    camera.position.set(3.2, 4.4, 5.4);
    controls.target.set(0, 0, 0);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    controls.update();
    render();
  }
  return {
    reset,
    zoom(factor) {
      camera.zoom = T.MathUtils.clamp(camera.zoom * factor, 0.5, 4);
      camera.updateProjectionMatrix();
      render();
    },
    update(bytes) {
      const geo = new STLLoader().parse(
        bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength,
        ),
      );
      geo.rotateX(-Math.PI / 2);
      geo.center();
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      const factor = 1 / geo.boundingSphere.radius;
      mesh.scale.setScalar(factor);
      grid.position.y = geo.boundingBox.min.y * factor - 0.004;
      mesh.geometry.dispose();
      mesh.geometry = geo;
      reset();
      resize();
    },
    dispose() {
      observer.disconnect();
      controls.dispose();
      grid.dispose();
      mesh.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

export default function STLPreview({ bytes, fallback }) {
  const host = useRef(),
    scene = useRef();
  const [error, fail] = useState(false);
  useEffect(() => {
    try {
      scene.current = init(host.current);
    } catch {
      fail(true);
    }
    return () => scene.current?.dispose();
  }, []);
  useEffect(() => {
    try {
      scene.current?.update(bytes);
    } catch {
      fail(true);
    }
  }, [bytes]);
  return (
    <>
      <div className="mount" ref={host} />
      {error ? (
        <>
          {fallback}
          <span className="stl-error">3D ko‘rish uchun WebGL 2 kerak</span>
        </>
      ) : (
        <div className="tools">
          <button title="Yaqinlashish" onClick={() => scene.current.zoom(1.2)}>
            <Plus />
          </button>
          <button
            title="Uzoqlashish"
            onClick={() => scene.current.zoom(1 / 1.2)}
          >
            <Minus />
          </button>
          <button title="Asl holat" onClick={() => scene.current.reset()}>
            <RotateCcw />
          </button>
        </div>
      )}
    </>
  );
}
