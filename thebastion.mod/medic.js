// The Bastion's medical sign: the staff of Asclepius, one snake round a staff, in green on cream. The red cross is protected by
// law (the Geneva Conventions and national laws), so nothing in this mod may show it: use this sign wherever care is marked.
const GREEN = '#1c6a49', CREAM = '#efe8d6';

// Draws the sign in a size x size square at x, y of a 2D canvas.
export function healer(g, x = 0, y = 0, size = 256) {
  g.save(); g.translate(x, y); g.scale(size / 256, size / 256); g.beginPath(); g.rect(0, 0, 256, 256); g.clip();
  g.fillStyle = CREAM; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c08c34'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 113, 0, Math.PI * 2); g.stroke();
  // The snake climbs from its tail (t = 0) to its neck (t = 1), five half turns about the staff
  const TURNS = 5, at = t => [128 + (36 + 10 * t) * Math.sin(t * Math.PI * TURNS) * Math.min(1, .45 + t * 2), 204 - 128 * t];
  const line = (from, to, width, colour) => { g.strokeStyle = colour; g.lineCap = 'butt'; g.lineJoin = 'round'; g.lineWidth = width; g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(...at(from + (to - from) * i / 24)); g.stroke(); };
  const body = (from, to, more, colour) => { const n = Math.max(1, Math.round((to - from) * 40)); for (let i = 0; i < n; i++) { const a = from + (to - from) * i / n; line(a, Math.min(1, a + (to - from) / n + .004), 6 + 11 * Math.min(1, a * 3) + more, colour); } };
  body(0, 1, 0, GREEN);
  g.fillStyle = CREAM; g.fillRect(115, 36, 26, 184); g.fillStyle = GREEN; g.fillRect(121, 44, 14, 178); g.beginPath(); g.arc(128, 42, 13, 0, Math.PI * 2); g.fill();
  // Every second crossing passes in front of the staff
  for (const k of [2, 4]) { const c = k / TURNS; body(c - .034, c + .034, 12, CREAM); body(c - .08, c + .08, 0, GREEN); }
  // The head turns out over the top coil
  const [hx, hy] = at(1); g.strokeStyle = GREEN; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx - 34, hy - 10, hx - 44, hy + 4); g.stroke();
  g.beginPath(); g.ellipse(hx - 48, hy + 6, 19, 12, .5, 0, Math.PI * 2); g.fillStyle = GREEN; g.fill(); g.beginPath(); g.arc(hx - 50, hy + 3, 3.2, 0, Math.PI * 2); g.fillStyle = CREAM; g.fill();
  g.restore();
}
