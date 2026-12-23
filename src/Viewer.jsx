/** @jsxImportSource ./i18n */
import React, { useState, useEffect, useRef } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  Play,
  Pause,
  X,
  Plus,
  Minus,
  RotateCcw,
  Expand,
  Shrink,
  Layers,
  Box,
} from "lucide-react";
import { createMotion } from "./motion";
import "./motion.css";
import { partNames } from "./projects";
export default function Viewer({ p, focus, pick, full }) {
  const [playing, play] = useState(false),
    [show, showPlayer] = useState(false),
    [rate, speed] = useState(1);
  const position = useRef(0),
    seekBar = useRef(null);
  function closePlayer() {
    play(false);
    showPlayer(false);
    position.current = 0;
    ops.current.stop?.();
  }
  function start() {
    pick("");
    split(false);
    showPlayer(true);
    play(true);
  }
  useEffect(() => {
    if (!show) return;
    const control = ops.current;
    let frame, last;
    function step(now) {
      if (last !== undefined)
        position.current =
          (position.current +
            (Math.min(now - last, 100) * rate) /
              (control.motion.seconds * 1000)) %
          1;
      last = now;
      control.draw(position.current);
      if (seekBar.current) seekBar.current.value = position.current;
      if (playing) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, show, rate]);
  const mount = useRef(),
    ops = useRef({}),
    [explode, split] = useState(false),
    [loaded, set] = useState(false),
    [large, resize] = useState(false);
  const active = useRef({});
  active.current = { focus, explode };
  useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape") resize(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  useEffect(() => {
    const host = mount.current;
    set(false);
    play(false);
    showPlayer(false);
    position.current = 0;
    let renderer,
      stopped = false,
      root;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      set("error");
      return;
    }
    const canvas = renderer.domElement;
    host.appendChild(canvas);
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(34, 1, 0.01, 200);
    const orbit = new OrbitControls(camera, canvas);
    const render = () => {
      if (root && !stopped) renderer.render(scene, camera);
    };
    orbit.enablePan = false;
    orbit.addEventListener("change", render);
    const gen = new T.PMREMGenerator(renderer),
      room = new RoomEnvironment(),
      env = gen.fromScene(room, 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.95;
    room.dispose();
    gen.dispose();
    const key = new T.DirectionalLight(0xfff8ee, 2.1);
    key.position.set(3, 6, 4);
    scene.add(key, new T.HemisphereLight(0xffffff, 0xabb4ff, 1));
    const dir = new T.Vector3(p.view[0], p.view[1], 1).normalize();
    const groups = [];
    let distance = 10;
    const reset = () => {
      camera.position.copy(dir).multiplyScalar(distance);
      orbit.target.set(0, 0, 0);
      orbit.update();
      render();
    };
    const bounds = () => {
      const w = host.clientWidth,
        h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (!root) return;
      const right = new T.Vector3().crossVectors(camera.up, dir).normalize(),
        up = new T.Vector3().crossVectors(dir, right);
      const v = new T.Vector3(),
        tan = Math.tan(T.MathUtils.degToRad(17));
      distance = 0;
      root.updateMatrixWorld();
      root.traverseVisible((o) => {
        if (o.isMesh) {
          const a = o.geometry.attributes.position,
            index = o.geometry.index;
          for (let i = 0; i < (index?.count ?? a.count); i += 3) {
            v.fromBufferAttribute(a, index ? index.getX(i) : i).applyMatrix4(
              o.matrixWorld,
            );
            distance = Math.max(
              distance,
              v.dot(dir) +
                Math.max(
                  Math.abs(v.dot(right)) / camera.aspect,
                  Math.abs(v.dot(up)),
                ) /
                  tan,
            );
          }
        }
      });
      distance *= 1.17;
      orbit.minDistance = distance * 0.28;
      orbit.maxDistance = distance * 3;
      reset();
    };
    const obs = new ResizeObserver(bounds);
    obs.observe(host);
    let isAnimated = false;
    function style() {
      const { focus, explode } = active.current;
      for (const { obj, origin, diff } of groups) {
        if (!isAnimated)
          obj.position.copy(origin).addScaledVector(diff, explode ? 1 : 0);
        const dim =
          focus &&
          groups.some((g) => g.obj.name === focus) &&
          obj.name !== focus;
        obj.traverse((o) => {
          if (o.isMesh) {
            const m = o.material;
            if (m.isMeshBasicMaterial && m.map) return;
            m.transparent = !!dim;
            m.opacity = dim ? 0.105 : 1;
            m.depthWrite = !dim;
            m.needsUpdate = true;
          }
        });
      }
      render();
    }
    let prior = false;
    ops.current = {
      style: () => {
        style();
        if (prior !== active.current.explode) {
          prior = active.current.explode;
          bounds();
        }
      },
      draw(t) {
        isAnimated = true;
        this.motion.seek(t);
        render();
      },
      stop() {
        isAnimated = false;
        this.motion?.stop();
        style();
      },
      reset,
      zoom: (factor) => {
        camera.position.multiplyScalar(factor);
        orbit.update();
        render();
      },
    };
    const dispose = (o) =>
      o.traverse((m) => {
        if (m.isMesh) {
          m.geometry.dispose();
          m.material.dispose();
        }
      });
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
      p.glb || "./models/" + (p.template || p.id) + ".glb",
      (g) => {
        if (stopped) {
          dispose(g.scene);
          return;
        }
        root = g.scene;
        scene.add(root);
        const bb = new T.Box3().setFromObject(root, true),
          center = bb.getCenter(new T.Vector3()),
          size = bb.getSize(new T.Vector3()).length();
        root.position.sub(center);
        if (p.glb && size > 0) {
          root.scale.multiplyScalar(4 / size);
          root.position.multiplyScalar(4 / size);
        }
        root.children.forEach((obj, i) => {
          const diff = new T.Box3()
            .setFromObject(obj, true)
            .getCenter(new T.Vector3());
          const offset = {
            frame: -0.16,
            power: -0.05,
            motors: -0.06,
            wheels: -0.14,
            control: 0.11,
            props: 0.22,
            sensor: 0.16,
            display: 0.13,
            camera: 0.12,
            upper: 0.05,
            lower: 0.15,
            claw: 0.07,
            green: 0.02,
            yellow: 0.07,
            red: 0.12,
          };
          diff.multiplyScalar(0.14 / root.scale.x);
          diff.y +=
            ((p.template || p.id) === "drone" && obj.name === "power"
              ? 0.18
              : offset[obj.name] || 0) * size;
          if (obj.name === "camera" || obj.name === "display")
            diff.z += size * 0.12;
          groups.push({ obj, origin: obj.position.clone(), diff });
          obj.traverse((o) => {
            if (o.isMesh) o.material = o.material.clone();
          });
        });
        ops.current.motion = createMotion({ ...p, id: p.template || p.id }, g);
        bounds();
        style();
        set(true);
      },
      undefined,
      () => {
        if (!stopped) set("error");
      },
    );
    let press;
    canvas.onpointerdown = (e) => (press = [e.clientX, e.clientY]);
    canvas.onpointerup = (e) => {
      if (
        !root ||
        !press ||
        Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 4
      )
        return;
      const rc = new T.Raycaster(),
        b = canvas.getBoundingClientRect();
      rc.setFromCamera(
        {
          x: ((e.clientX - b.left) / b.width) * 2 - 1,
          y: 1 - ((e.clientY - b.top) / b.height) * 2,
        },
        camera,
      );
      let hit = rc.intersectObject(root)[0]?.object;
      while (hit && hit.parent !== root) hit = hit.parent;
      pick(hit && active.current.focus !== hit.name ? hit.name : "");
    };
    return () => {
      stopped = true;
      obs.disconnect();
      orbit.dispose();
      env.dispose();
      ops.current.motion?.dispose?.();
      if (root) dispose(root);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [p.template || p.id, p.glb, p.view[0], p.view[1]]);
  useEffect(() => ops.current.style?.(), [focus, explode]);
  return (
    <div
      className={"viewer " + (large ? "large" : "")}
      style={{ backgroundColor: p.color }}
    >
      <div ref={mount} className="mount" />
      {loaded !== true && (
        <>
          <img
            className="poster"
            src={p.cover || "./models/" + (p.template || p.id) + ".webp"}
            alt={p.title}
          />
          <small>
            {loaded === "error"
              ? "3D modelni yuklab bo‘lmadi. Faylni va WebGL 2 ni tekshiring."
              : "3D yuklanmoqda…"}
          </small>
        </>
      )}
      {loaded === true && (
        <>
          <button className="see3d badge" onClick={() => pick("")}>
            <Box />
            {focus
              ? ((p.template || p.id) === "bot" && focus === "sensor"
                  ? "Yuz paneli"
                  : partNames[focus] || focus) + " ×"
              : "3D model"}
          </button>
          <div className="tools">
            {!full && (
              <button
                title={large ? "Kichraytirish" : "To‘liq ekran"}
                onClick={() => resize(!large)}
              >
                {large ? <Shrink /> : <Expand />}
              </button>
            )}
            <button title="Yaqinlashish" onClick={() => ops.current.zoom(0.82)}>
              <Plus />
            </button>
            <button title="Uzoqlashish" onClick={() => ops.current.zoom(1.22)}>
              <Minus />
            </button>
            <button
              title="Asl holat"
              onClick={() => {
                closePlayer();
                pick("");
                split(false);
                ops.current.reset();
              }}
            >
              <RotateCcw />
            </button>
          </div>
          {ops.current.motion &&
            (show ? (
              <div className="motion-panel">
                <div className="motion-title">{ops.current.motion.title}</div>
                <button
                  className="motion-play"
                  title={playing ? "Pauza" : "Davom ettirish"}
                  onClick={() => play(!playing)}
                >
                  {playing ? <Pause /> : <Play />}
                </button>
                <input
                  ref={seekBar}
                  type="range"
                  min="0"
                  max="1"
                  step="0.001"
                  defaultValue="0"
                  aria-label="Animatsiya vaqti"
                  onChange={(e) => {
                    play(false);
                    position.current = +e.target.value;
                    ops.current.draw(position.current);
                  }}
                />
                <button
                  title="Tezlik"
                  onClick={() =>
                    speed(rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1)
                  }
                >
                  {rate}×
                </button>
                <button
                  title="Qayta boshlash"
                  onClick={() => {
                    position.current = 0;
                    ops.current.draw(0);
                    play(true);
                  }}
                >
                  <RotateCcw />
                </button>
                <button title="Yopish" onClick={closePlayer}>
                  <X />
                </button>
              </div>
            ) : (
              <button className="motion-start" onClick={start}>
                <Play fill="currentColor" />
                Animatsiya
              </button>
            ))}
          {!show && (
            <button
              className={"see3d " + (explode ? "selected" : "")}
              onClick={() => split(!explode)}
            >
              <Layers />
              {explode ? "Yig‘ish" : "Ajratish"}
            </button>
          )}
        </>
      )}
    </div>
  );
}
