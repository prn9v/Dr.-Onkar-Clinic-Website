/** Eight-petal star from the clinic's logo, as a path centred on (0, 0) with the given outer radius. */
function starPath(radius: number, inner = 0.84) {
  const at = (degrees: number, r: number) => {
    const a = ((degrees - 90) * Math.PI) / 180;
    return `${(Math.cos(a) * r * radius).toFixed(4)} ${(Math.sin(a) * r * radius).toFixed(4)}`;
  };
  const petals = Array.from({ length: 8 }, (_, i) => {
    const tip = i * 45;
    return `Q ${at(tip - 12, 0.97)} ${at(tip, 1)} Q ${at(tip + 12, 0.97)} ${at(tip + 22.5, inner)}`;
  });
  return `M ${at(-22.5, inner)} ${petals.join(" ")} Z`;
}

export function StarOutline({ className, strokeWidth = 1 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="-101 -101 202 202" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth}>
      <path d={starPath(100)} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Very faint line drawing behind the hero. */
export function StarBackdrop({ className }: { className?: string }) {
  return (
    <svg viewBox="-101 -101 202 202" aria-hidden className={className} fill="none" stroke="currentColor">
      {[100, 78, 56, 34].map((r) => <path key={r} d={starPath(r, 0.72)} vectorEffect="non-scaling-stroke" />)}
    </svg>
  );
}

/** Clips its children to the star. Give each use on a page its own id. */
export function StarFrame({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div className="relative aspect-square">
      <svg width="0" height="0" aria-hidden className="absolute">
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d={starPath(0.5)} transform="translate(0.5 0.5)" />
        </clipPath>
      </svg>
      <StarOutline className="absolute inset-0 size-full text-haldi" strokeWidth={2} />
      <div className="absolute inset-[3.5%] bg-sage" style={{ clipPath: `url(#${id})` }}>{children}</div>
    </div>
  );
}

export function Flame({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 60" aria-hidden className={className} fill="none">
      <path className="fill-haldi" d="M20 1C24 14 37 23 37 39a17 17 0 0 1-34 0C3 28 15 20 20 1Z" />
      <path className="fill-rice" d="M20 27c2 7 8 11 8 18a8 8 0 0 1-16 0c0-6 6-10 8-18Z" />
    </svg>
  );
}
