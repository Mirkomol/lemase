import { labs } from "./workshops.js";
import * as T from "three";

const y = new T.Vector3(0, 1, 0),
  x = new T.Vector3(1, 0, 0);
const wave = (t) => Math.sin(2 * Math.PI * t);
const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * T.MathUtils.clamp(t, 0, 1));
const point = (...v) => new T.Vector3(...v);

// The packed models share one mesh per material. Partition its triangle
// indices once, keeping the original vertex attributes on the GPU.
function rotors(group, feet = false) {
  const spin = [];
  group.updateMatrix();
  const center = point();
  const meshes = [];
  group.traverse((m) => {
    if (m.isMesh) meshes.push(m);
  });
  for (const m of meshes) {
    const geo = m.geometry,
      pos = geo.attributes.position;
    const sections = new Map();
    for (let i = 0; i < (geo.index?.count ?? pos.count); i += 3) {
      const a = geo.index ? geo.index.getX(i) : i;
      center.fromBufferAttribute(pos, a).applyMatrix4(group.matrix);
      const key = feet
        ? center.y > 1.29
          ? 4
          : center.x > 0
            ? 1
            : 0
        : center.z > 0
          ? 2
          : 0;
      if (!sections.has(key)) sections.set(key, []);
      sections
        .get(key)
        .push(
          a,
          geo.index ? geo.index.getX(i + 1) : i + 1,
          geo.index ? geo.index.getX(i + 2) : i + 2,
        );
    }
    for (const [k, indices] of sections) {
      const sx = k & 1 ? 1 : -1,
        sz = k & 2 ? 1 : -1;
      const pivot = feet ? point(0.741 * sx, 0.825, 0) : point(0, 1, 1.53 * sz);
      pivot.applyMatrix4(group.matrix.clone().invert());
      const g = new T.BufferGeometry();
      for (const [name, attr] of Object.entries(geo.attributes))
        g.setAttribute(name, attr);
      g.setIndex(indices);
      const part = new T.Mesh(g, m.material.clone());
      group.add(part);
      spin.push((angle) => {
        part.quaternion.setFromAxisAngle(
          x,
          angle * (feet ? (k === 4 ? 0 : sx) : 1),
        );
        part.position
          .copy(pivot)
          .applyQuaternion(part.quaternion)
          .negate()
          .add(pivot);
      });
    }
    m.removeFromParent();
    m.material.dispose();
    geo.dispose();
  }
  return (a) => spin.forEach((turn) => turn(a));
}

export function createMotion(p, g) {
  const root = g.scene;
  const parts = Object.fromEntries(root.children.map((n) => [n.name, n]));
  const init = root.children.map((n) => [
    n,
    n.position.clone(),
    n.quaternion.clone(),
    n.scale.clone(),
  ]);
  const reset = () => {
    for (const [n, pos, q, s] of init) {
      n.position.copy(pos);
      n.quaternion.copy(q);
      n.scale.copy(s);
    }
  };
  const rotate = (names, axis, angle, pivot = point()) => {
    const q = new T.Quaternion().setFromAxisAngle(axis, angle);
    for (const name of names) {
      const n = parts[name];
      n.position.sub(pivot).applyQuaternion(q).add(pivot);
      n.quaternion.premultiply(q);
    }
  };
  function clip(title, seconds, draw, restore = () => {}) {
    return {
      title,
      seconds,
      seek(t) {
        reset();
        draw(t);
      },
      stop() {
        restore();
        reset();
      },
    };
  }
  if (p.glb) {
    const animation = g.animations?.find((a) => a.duration > 0);
    if (animation) {
      const mixer = new T.AnimationMixer(root);
      const action = mixer.clipAction(animation);
      return clip(
        "Model animatsiyasi",
        animation.duration,
        (t) => {
          action.play();
          mixer.setTime(t * animation.duration);
        },
        () => mixer.stopAllAction(),
      );
    }
    const start = root.quaternion.clone(),
      origin = root.position.clone();
    const turn = (t) => {
      const rotation = new T.Quaternion().setFromAxisAngle(y, t * Math.PI * 2);
      root.position.copy(origin).applyQuaternion(rotation);
      root.quaternion.copy(start).premultiply(rotation);
    };
    return clip("360° ko‘rish", 10, turn, () => turn(0));
  }
  if (labs[p.id]) {
    const [count, ms, pattern, ref] = labs[p.id];
    const lights = [];
    for (let i = 0; i < count; i++)
      parts[["red", "yellow", "green"][i]].traverse((o) => {
        if (o.isMesh && o.material.metalness < 0.5) {
          const m = o.material,
            base = m.emissive.clone();
          lights.push((levels) =>
            m.emissive
              .copy(levels ? m.color : base)
              .multiplyScalar(levels ? levels[i] * 2.5 : 1),
          );
        }
      });
    const sonar = ref === "HC-SR04";
    const sim = clip(
      sonar ? "HC-SR04 · demo" : "LED · demo",
      sonar ? 6 : p.id === "fade" ? 5.1 : (ms * pattern.length) / 1000,
      (t) => {
        const distance = Math.round(25 + 15 * Math.cos(2 * Math.PI * t));
        const mask = pattern[Math.floor(t * pattern.length) % pattern.length];
        const levels = sonar
          ? [Number(distance <= 20)]
          : p.id === "fade"
            ? [1 - Math.abs(2 * t - 1)]
            : [mask & 1, (mask >> 1) & 1, (mask >> 2) & 1];
        lights.forEach((set) => set(levels));
        if (sonar)
          sim.readout = distance + " cm · ECHO ≈ " + distance * 58 + " µs";
      },
      () => lights.forEach((set) => set(null)),
    );
    return sim;
  }
  switch (p.id) {
    case "drone": {
      const sim = clip(
        "MSP · USB",
        6,
        (t) => {
          parts.props.visible = parts.power.visible = false;
          const roll = wave(t) * 15,
            pitch = wave(t * 2) * 8;
          rotate(Object.keys(parts), point(0, 0, 1), (roll * Math.PI) / 180);
          rotate(Object.keys(parts), x, (pitch * Math.PI) / 180);
          sim.readout =
            "Roll " + roll.toFixed(1) + "° · Pitch " + pitch.toFixed(1) + "°";
        },
        () => {
          parts.props.visible = parts.power.visible = true;
        },
      );
      return sim;
    }
    case "car": {
      const spin = rotors(parts.wheels);
      const sim = clip(
        "HC-SR04 · 25 cm",
        6,
        (t) => {
          const cm = Math.round(45 - Math.min(t * 2, 1) * 20);
          sim.readout = cm + " cm · " + (cm > 25 ? "ON" : "STOP");
          spin(Math.min(t * 2, 1) * Math.PI * 2);
        },
        () => spin(0),
      );
      return sim;
    }
    case "tank": {
      const sim = clip("Pi Camera · GPIO", 3, (t) => {
        const sec = t * 3;
        sim.readout =
          sec < 2 ? "Pi Camera…" : sec < 2.5 ? "rasm.jpg · GPIO ↑" : "GPIO ↓";
        const shift = Math.min(1, Math.max(0, (sec - 2) * 2));
        for (const n of root.children) n.position.z += 0.45 * shift;
      });
      return sim;
    }
    case "bot": {
      const move = rotors(parts.motors, true);
      return clip(
        "Servo · 78° – 102°",
        3,
        (t) => move(t >= 0.9 ? 0 : (Math.PI / 15) * wave(t / 0.3)),
        () => move(0),
      );
    }
    case "radar":
      return clip("Sensor skaneri", 5, (t) => {
        const a =
          t < 0.12
            ? -ease(t / 0.12)
            : t < 0.744
              ? -1 + (2 * (t - 0.12)) / 0.624
              : 1 - ease((t - 0.744) / 0.12);
        rotate(["sensor"], y, (a * Math.PI) / 3);
      });
    case "arm": {
      const stage = new T.Group();
      stage.visible = false;
      root.add(stage);
      function prop(geometry, color) {
        const m = new T.Mesh(
          geometry,
          new T.MeshStandardMaterial({
            color,
            metalness: 0.27,
            roughness: 0.38,
          }),
        );
        m.raycast = () => {};
        stage.add(m);
        return m;
      }
      const cube = prop(new T.BoxGeometry(0.64, 0.66, 0.64), 0x009cba);
      const elbow = point(0, 4.601, -2.07),
        shoulder = point(0, 1.427, -1);
      function grip(reach, angle) {
        return point(0, 2.19, 3.09)
          .sub(elbow)
          .applyAxisAngle(x, 0.16 * reach)
          .add(elbow)
          .sub(shoulder)
          .applyAxisAngle(x, 0.12 * reach)
          .applyAxisAngle(y, angle)
          .add(shoulder);
      }
      for (const angle of [-0.42, 0.42]) {
        const pos = grip(1, angle),
          h = pos.y - 0.33;
        prop(
          new T.CylinderGeometry(0.83, 0.83, h - 0.06, 48),
          0x344058,
        ).position.set(pos.x, (h - 0.06) / 2, pos.z);
        prop(
          new T.CylinderGeometry(0.85, 0.85, 0.07, 48),
          0xffba24,
        ).position.set(pos.x, h - 0.035, pos.z);
      }
      return clip(
        "Robot qo‘li harakati",
        7,
        (t) => {
          stage.visible = true;
          const u = 2 * Math.min(t, 1 - t);
          const reach =
            ease(u / 0.21) - ease((u - 0.27) / 0.21) + ease((u - 0.74) / 0.21);
          const angle = -0.42 + 0.84 * ease((u - 0.48) / 0.26);
          rotate(["lower", "claw"], x, 0.16 * reach, elbow);
          rotate(["upper", "lower", "claw"], x, 0.12 * reach, shoulder);
          rotate(["upper", "lower", "claw"], y, angle, shoulder);
          cube.position.copy(grip(u < 0.27 ? 1 : reach, angle));
        },
        () => {
          stage.visible = false;
          cube.position.set(0, 0, 0);
        },
      );
    }
    case "light": {
      const lamps = [];
      for (const [name, color] of Object.entries({
        red: "e32015",
        yellow: "ffb800",
        green: "25da74",
      })) {
        parts[name].traverse((m) => {
          if (m.isMesh && m.material.name === color) {
            const mat = m.material,
              base = mat.color.clone(),
              glow = mat.emissive.clone();
            lamps.push((active) => {
              mat.color
                .copy(base)
                .multiplyScalar(active === null || active === name ? 1 : 0.095);
              if (active === null) mat.emissive.copy(glow);
              else
                mat.emissive
                  .copy(base)
                  .multiplyScalar(active === name ? 1.45 : 0);
            });
          }
        });
      }
      const set = (active) => lamps.forEach((fn) => fn(active));
      return clip(
        "Svetofor sikli",
        9.2,
        (t) => set(t * 9.2 < 4 ? "red" : t * 9.2 < 8 ? "green" : "yellow"),
        () => set(null),
      );
    }
    case "weather": {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      const panel = new T.Mesh(
        new T.PlaneGeometry(4.67, 2.6),
        new T.MeshBasicMaterial({ map }),
      );
      parts.display.updateMatrix();
      panel.position.copy(
        point(0, 1.87, 1.19).applyMatrix4(
          parts.display.matrix.clone().invert(),
        ),
      );
      panel.scale.set(1 / parts.display.scale.x, 1 / parts.display.scale.y, 1);
      panel.visible = false;
      parts.display.add(panel);
      let last;
      const weather = clip(
        "Namunaviy harorat",
        10,
        (t) => {
          panel.visible = true;
          t = (Math.floor(t * 4) + 0.5) / 4;
          const temp = (24 + 2 * wave(t)).toFixed(1);
          if (temp === last) return;
          last = temp;
          ctx.fillStyle = "#09203f";
          ctx.fillRect(0, 0, 512, 256);
          ctx.fillStyle = "#63f2ff";
          ctx.font = "bold 94px sans-serif";
          ctx.fillText(temp + "°C", 32, 116);
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 40px sans-serif";
          ctx.fillText("RH " + Math.round(54 - 5 * wave(t)) + "%", 36, 207);
          ctx.strokeStyle = "#60edbc";
          ctx.lineWidth = 6;
          ctx.beginPath();
          for (let i = 0; i <= 200; i++)
            ctx.lineTo(270 + i, 190 - 26 * wave(t - 1 + i / 200));
          ctx.stroke();
          map.needsUpdate = true;
        },
        () => {
          panel.visible = false;
        },
      );
      weather.dispose = () => map.dispose();
      return weather;
    }
  }
}
