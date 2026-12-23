// A single closed series path through disjoint pairs of terminals.
// 0/1 = supply, 2/3 = resistor, 4/5 = LED anode/cathode.
export function measure(wires, voltage, ohms, vf, on) {
  const to = new Map(
    wires.flatMap(([a, b]) => [
      [a, b],
      [b, a],
    ]),
  );
  let node = 0,
    resistor = false,
    led = false,
    reverse = false;
  for (let i = 0; i < 3; i++) {
    const next = to.get(node);
    if (next === undefined) return { status: "open", ma: 0 };
    if (next === 1) break;
    if (next >= 4) {
      led = true;
      reverse = next === 5;
    } else resistor = true;
    node = next ^ 1;
  }
  if (!resistor) return { status: "short", ma: 0 };
  if (!led) return { status: "bypass", ma: on ? (voltage * 1000) / ohms : 0 };
  if (reverse) return { status: "reverse", ma: 0 };
  if (!on) return { status: "ready", ma: 0 };
  const ma = Math.max(0, ((voltage - vf) * 1000) / ohms);
  return { status: ma > 20 ? "over" : ma ? "lit" : "low", ma };
}
