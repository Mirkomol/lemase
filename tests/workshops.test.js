import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { Box3, Vector3 } from "three";
import { devices, labs, workshops, source } from "../src/workshops.js";
import { createMotion } from "../src/motion.js";
function bytes(file) {
  const buf = readFileSync("public/" + file);
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}
const plate = new STLLoader().parse(bytes("prints/bench.stl"));
plate.computeBoundingBox();
const sizes = plate.boundingBox
  .getSize(new Vector3())
  .toArray()
  .map(Math.round);
test("Bench plate is a closed 150 × 80 × 3 mm solid with four through holes", () => {
  assert.deepEqual(sizes, [150, 80, 3]);
  const attr = plate.attributes.position,
    edges = new Map(),
    points = new Set();
  for (let i = 0; i < attr.count; i++) {
    const key = (j) =>
      new Vector3().fromBufferAttribute(attr, j).toArray().join(",");
    const a = key(i),
      b = key(i % 3 === 2 ? i - 2 : i + 1);
    points.add(a);
    const edge = [a, b].sort().join(":");
    edges.set(edge, (edges.get(edge) || 0) + 1);
  }
  assert.ok([...edges.values()].every((n) => n === 2));
  assert.equal(points.size - edges.size + attr.count / 3, 2 - 2 * 4);
});
for (const p of workshops)
  test("Workshop · " + p.id, async () => {
    const gltf = await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .parseAsync(bytes("models/" + p.id + ".glb"), "");
    const root = gltf.scene;
    assert.ok(source(p.id).startsWith("https://"));
    for (const [k] of p.parts) assert.ok(root.getObjectByName(k), k);
    for (let i = 0; i < 4; i++) assert.ok(root.getObjectByName("bolt" + i));
    const dims = new Box3()
      .setFromObject(root.getObjectByName("frame"), true)
      .getSize(new Vector3())
      .multiplyScalar(100 / 3);
    const device = devices[p.id];
    const expected = device ? [...device.size, 4] : sizes;
    assert.deepEqual([dims.x, dims.z, dims.y].map(Math.round), expected);
    const stl = new STLLoader().parse(
      bytes("prints/" + (device?.id || "bench") + ".stl"),
    );
    const vertices = [];
    root.getObjectByName("frame").traverse((m) => {
      if (m.isMesh)
        for (let i = 0; i < m.geometry.attributes.position.count; i++) {
          const v = new Vector3()
            .fromBufferAttribute(m.geometry.attributes.position, i)
            .applyMatrix4(m.matrixWorld);
          vertices.push(new Vector3(v.x, -v.z, v.y).multiplyScalar(100 / 3));
        }
    });
    const printed = Array.from(
      { length: stl.attributes.position.count },
      (_, i) => new Vector3().fromBufferAttribute(stl.attributes.position, i),
    );
    for (const [a, b] of [
      [vertices, printed],
      [printed, vertices],
    ]) {
      const error = Math.max(
        ...a.map((v) => Math.min(...b.map((w) => w.distanceTo(v)))),
      );
      assert.ok(error < 0.03, p.id + " deviation " + error);
    }
    const motion = createMotion(p, gltf);
    for (let i = 1; i < p.wires.length; i++)
      assert.ok(root.getObjectByName("lead" + i));
    if (device) {
      motion.seek(0.18);
      assert.ok(motion.readout);
      motion.seek(0.69);
      motion.stop();
      return;
    }
    for (const [pin] of p.wires)
      if (pin.startsWith("D"))
        assert.ok(p.code.includes("pinMode(" + pin.slice(1) + ","));
    const [n, , pattern] = labs[p.id];
    const red = root.getObjectByName("red");
    const glow = () => {
      let total = 0;
      red.traverse((m) => {
        if (m.isMesh) total += m.material.emissive.r;
      });
      return total;
    };
    const before = n ? glow() : 0;
    if (pattern.length)
      pattern.forEach((mask, i) => {
        motion.seek((i + 0.5) / pattern.length);
        assert.equal(glow() > 0, Boolean(mask & 1));
      });
    else if (p.id === "fade") {
      motion.seek(0.5);
      assert.ok(glow() > before);
    } else {
      motion.seek(0.5);
      assert.match(motion.readout, /10 cm/);
      if (n) assert.ok(glow() > before);
    }
    motion.stop();
    if (n) assert.equal(glow(), before);
  });
