import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { createMotion } from "../src/motion.js";
import { projects } from "../src/projects.js";

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function snapshot(scene) {
  scene.updateMatrixWorld(true);
  const result = [];
  scene.traverse((m) => {
    if (m.isMesh)
      result.push([
        ...m.matrixWorld.elements,
        m.material.emissive?.getHex() || 0,
        +m.visible,
        m.visible && m.material.map ? m.material.map.version : 0,
      ]);
  });
  return result;
}
for (const p of projects)
  test("Animation and reset: " + p.id, async (t) => {
    const bytes = readFileSync("public/models/" + p.id + ".glb");
    const g = await loader.parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
      "",
    );
    if (p.id === "weather") {
      const context = {
        fillRect() {},
        fillText() {},
        beginPath() {},
        lineTo() {},
        stroke() {},
      };
      global.document = {
        createElement: () => ({ getContext: () => context }),
      };
      t.after(() => delete global.document);
    }
    const motion = createMotion(p, g);
    const before = snapshot(g.scene);
    motion.seek(p.id === "tank" ? 0.71 : 0.21);
    const after = snapshot(g.scene);
    assert.ok(after.flat().every(Number.isFinite));
    assert.notDeepEqual(after, before);
    motion.seek(p.id === "tank" ? 0.78 : 0.56);
    assert.notDeepEqual(snapshot(g.scene), after);
    motion.stop();
    assert.deepEqual(snapshot(g.scene), before);
    motion.dispose?.();
  });
