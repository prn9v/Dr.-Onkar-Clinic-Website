import type { Plant } from "@/lib/types";

const leaf = (length: number, width: number) =>
  `M0 0C${width} ${-length * 0.3} ${width} ${-length * 0.7} 0 ${-length}C${-width} ${-length * 0.7} ${-width} ${-length * 0.3} 0 0Z`;

const Leaf = ({ x, y, angle, length, width }: { x: number; y: number; angle: number; length: number; width: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d={leaf(length, width)} />
    <path d={`M0 0V${-length * 0.85}`} />
  </g>
);

const drawings: Record<Plant | "tulsi", React.ReactNode> = {
  // Five narrow leaflets spreading from one point.
  nirgundi: (
    <>
      <path d="M48 92C47 80 48 70 48 60" />
      {[[-88, 26], [-44, 38], [0, 48], [44, 38], [88, 26]].map(([angle = 0, length = 0]) => (
        <Leaf key={angle} x={48} y={60} angle={angle} length={length} width={length * 0.2} />
      ))}
    </>
  ),
  // The three fruits: amla, bibhitaki and haritaki.
  triphala: (
    <>
      <circle cx="30" cy="42" r="18" />
      <path d="M30 24c-7 10-7 26 0 36M30 24c7 10 7 26 0 36M30 24v-9" />
      <circle cx="66" cy="34" r="14" />
      <path d="M66 20c1-5 4-8 8-10M59 30c3-3 7-4 11-3" />
      <path d="M58 54c11 1 17 10 15 20-2 9-9 14-16 13-8-1-13-9-11-19 1-8 6-14 12-14Z" />
      <path d="M58 54c-5 11-6 23-1 33M58 54c6 10 6 23-1 33M58 54l3-6" />
    </>
  ),
  // Curved leaflets in pairs along a stem.
  neem: (
    <>
      <path d="M20 88C34 68 48 48 74 14" />
      {[[31, 73], [42, 58], [53, 43], [63, 29]].map(([x = 0, y = 0], i) => (
        <g key={x}>
          <Leaf x={x} y={y} angle={-38} length={30 - i * 3} width={6} />
          <Leaf x={x} y={y} angle={104} length={30 - i * 3} width={6} />
        </g>
      ))}
      <Leaf x={74} y={14} angle={36} length={14} width={4} />
    </>
  ),
  // Small daisy-like flower with opposite leaves.
  bhringraj: (
    <>
      <path d="M48 94V44" />
      <circle cx="48" cy="30" r="7" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} transform={`rotate(${(i * 360) / 14} 48 30)`} d="M46.4 21.5V13a1.6 1.6 0 0 1 3.2 0v8.5" />
      ))}
      <Leaf x={48} y={76} angle={-62} length={36} width={8} />
      <Leaf x={48} y={76} angle={62} length={36} width={8} />
      <Leaf x={48} y={58} angle={-50} length={20} width={5} />
      <Leaf x={48} y={58} angle={50} length={20} width={5} />
    </>
  ),
  // Flower spike above broad leaves.
  tulsi: (
    <>
      <path d="M48 94V8" />
      {[12, 20, 28, 36].map((y) => <path key={y} d={`M48 ${y}c-3-4-8-4-10 0 3 3 7 3 10 0c3-4 8-4 10 0-3 3-7 3-10 0`} />)}
      <Leaf x={48} y={82} angle={-58} length={36} width={13} />
      <Leaf x={48} y={82} angle={58} length={36} width={13} />
      <Leaf x={48} y={58} angle={-48} length={24} width={9} />
      <Leaf x={48} y={58} angle={48} length={24} width={9} />
    </>
  ),
};

export function Botanical({ plant, className }: { plant: Plant | "tulsi"; className?: string }) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      {drawings[plant]}
    </svg>
  );
}
