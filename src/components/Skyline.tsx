// Fixed values so every render draws the same city: [x, width, height]
const BACK = [[0, 90, 150], [100, 70, 210], [180, 110, 170], [300, 80, 250], [390, 120, 190], [520, 70, 280], [600, 100, 200], [710, 90, 260], [810, 120, 180], [940, 70, 300], [1020, 110, 220], [1140, 90, 270], [1240, 90, 190], [1340, 100, 240]];
const FRONT = [[20, 130, 110], [170, 90, 160], [280, 150, 120], [450, 110, 175], [580, 140, 125], [740, 100, 190], [860, 160, 130], [1040, 100, 165], [1160, 150, 115], [1330, 110, 150]];
const HEIGHT = 320;

const windows = FRONT.flatMap(([x, w, h], b) => {
  const cols = Math.floor((w - 16) / 18);
  const rows = Math.floor((h - 24) / 22);
  return Array.from({ length: cols * rows }, (_, i) => ({
    x: x + 12 + (i % cols) * 18,
    y: HEIGHT - h + 16 + Math.floor(i / cols) * 22,
    lit: (i * 7 + b * 5) % 11 < 4,
  }));
});

/** رسم مبانٍ ليلية لخلفية الواجهة؛ يبقى واضحاً على أي مقاس. */
export default function Skyline({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 1440 ${HEIGHT}`} preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      {BACK.map(([x, w, h]) => (
        <rect key={x} x={x} y={HEIGHT - h} width={w} height={h} fill="#292524" />
      ))}
      {FRONT.map(([x, w, h]) => (
        <g key={x}>
          <rect x={x} y={HEIGHT - h} width={w} height={h} fill="#0c0a09" />
          <rect x={x} y={HEIGHT - h} width={w} height={3} fill="#a88416" />
        </g>
      ))}
      {windows.map((p) => (
        <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={9} height={12} fill={p.lit ? '#dfc57a' : '#292524'} />
      ))}
    </svg>
  );
}
