// Compare the reference frame to a candidate in the licensed kit.
// Normalized envelopes alone cannot establish mechanical fit.
import { readFileSync } from "node:fs";
import { Box3, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { unzipSync } from "three/addons/libs/fflate.module.js";
const candidate = {
  car: 0,
  arm: 0,
  bot: 0,
  tank: 0,
  weather: 0,
  radar: 1,
  drone: 1,
  light: 0,
};
const kits = JSON.parse(readFileSync("src/prints.json"));
const ratios = (box) => {
  const sizes = box
    .getSize(new Vector3())
    .toArray()
    .sort((a, b) => b - a);
  return sizes.map((n) => (n / sizes[0]).toFixed(2)).join(" × ");
};
for (const [id, index] of Object.entries(candidate)) {
  const file = kits[id].files[index].name;
  const data = unzipSync(readFileSync("public/prints/" + id + ".zip"))[file];
  const geometry = new STLLoader().parse(data.slice().buffer);
  geometry.computeBoundingBox();
  const { scene } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(
      Uint8Array.from(readFileSync("public/models/" + id + ".glb")).buffer,
      "",
    );
  const box = new Box3().setFromObject(scene.getObjectByName("frame"), true);
  console.log(
    "|",
    id,
    "|",
    file,
    "|",
    ratios(box),
    "|",
    ratios(geometry.boundingBox),
    "|",
  );
}
