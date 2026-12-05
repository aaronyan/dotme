/* shared by the bake scripts: the domain (map units) and the islands */
const MAP = require('./map.json');
const D = { x0: -2500, x1: 7800, y0: -2100, y1: 6300 };
function islands() {
  return MAP.isles.map(I => ({ name: I.name, peak: I.peak, p: Float32Array.from(I.p.map((v, i) => i & 1 ? v - D.y0 : v - D.x0)) }));
}
function arg(name, def) { const i = process.argv.indexOf('--' + name); return i < 0 ? def : isNaN(+process.argv[i + 1]) ? process.argv[i + 1] : +process.argv[i + 1]; }
function make(o) {
  require('./sim.js');
  const isl = islands();
  return globalThis.IslesFlow.create(Object.assign({ width: D.x1 - D.x0, height: D.y1 - D.y0, islands: isl, adapt: 0, coarse: 0, wander: 1, x: { pad1: 0 } }, o));
}
module.exports = { MAP, D, islands, arg, make };
