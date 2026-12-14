import { useLayoutEffect, useRef, useState } from "react";
import { pullText } from "./gravity-text";

// Vary the spacing so the particles form loose clusters along each orbit.
const dust = Array.from({ length: 16 }, (_, i) => ({
  path: i % 3 === 0 ? "#echo" : "#disk",
  scale: .81 + ((i * 7) % 16) * .026,
  spacing: Array.from({ length: 25 }, (_, j) =>
    ".03 " + (1.09 + ((j * 13 + i * 7) % 25) * .24).toFixed(2)
  ).join(" "),
  duration: 14 + (i * 11) % 19,
}));

export function BlackHole() {
  const letters = useRef<HTMLCanvasElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const moved = !!position;
  useLayoutEffect(() => {
    if (moved) return pullText(letters.current!);
  }, [moved]);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const art = (
    <button type="button" className="singularity" aria-label="Black hole. Drag to bend the page. Press Enter to reset."
      style={position ? { left: position.x, top: position.y } : undefined}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        const rect = event.currentTarget.getBoundingClientRect();
        drag.current = { x: event.clientX - rect.left - rect.width / 2, y: event.clientY - rect.top - rect.height / 2, id: event.pointerId };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        const start = drag.current;
        if (start?.id !== event.pointerId) return;
        setPosition({
          x: Math.max(30, Math.min(innerWidth - 30, event.clientX - start.x)),
          y: Math.max(30, Math.min(innerHeight - 30, event.clientY - start.y)),
        });
      }}
      onLostPointerCapture={() => { drag.current = null; }}
      onKeyDown={event => { if (event.key === "Escape") setPosition(null); }}
      onClick={event => { if (!event.detail) setPosition(null); }}
      onDoubleClick={() => setPosition(null)}
    >
      {moved && <canvas ref={letters} className="letters" width="768" height="768" aria-hidden="true" />}
      <svg viewBox="-240 -125 480 250" aria-hidden="true" fill="none">
        <defs>
          <linearGradient id="stream">
            <stop stopColor="currentColor" stopOpacity="0" />
            <stop offset=".48" stopColor="currentColor" stopOpacity=".16" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="orbit-light" x1="0%" y1="10%" x2="100%" y2="80%">
            <stop stopColor="var(--plasma)" />
            <stop offset=".36" stopColor="var(--crest)" />
            <stop offset=".7" stopColor="var(--plasma)" />
            <stop offset="1" stopColor="#9284fc" />
          </linearGradient>
          <radialGradient id="horizon">
            <stop offset=".69" stopColor="var(--plasma)" stopOpacity=".4" />
            <stop offset="1" stopColor="var(--plasma)" stopOpacity="0" />
          </radialGradient>
          <path id="disk" pathLength="100" d="M-138 0 C-74 -6 -88 -78 0 -78 S74 -6 138 0 Q0 26 -138 0 Z" />
          <path id="echo" pathLength="100" d="M-51 -4 C-87 16 -51 70 0 70 S87 16 51 -4" />
        </defs>
        <g stroke="url(#stream)" strokeWidth=".85">
          {[-1,1].map(side => (
            <g key={side} transform={side < 0 ? "scale(1 -1)" : undefined}>
              {[24,48,76,103].map(y => (
                <path key={y} d={`M-238 ${y} H-120 Q80 ${y} 238 ${y-150}`} />
              ))}
            </g>
          ))}
        </g>
        <g transform="rotate(8)" stroke="var(--plasma)">
          <circle r="68" fill="url(#horizon)" stroke="none" />
          {["echo", "disk"].map(id => (
            <g key={id}>
              <use href={"#" + id} strokeWidth="14" opacity=".32" style={{ filter: "blur(5px)" }} />
              {[.9, .95, 1, 1.055].map(scale => (
                <use key={scale} href={"#" + id} transform={`scale(${scale})`} stroke="url(#orbit-light)" opacity={scale === 1 ? 1 : .56} strokeWidth={scale === 1 ? 2.5 : 1.3} />
              ))}
            </g>
          ))}
          <g strokeLinecap="round" stroke="var(--crest)">
            {dust.map((band, i) => (
              <use key={i} href={band.path} className="orbit-dust"
                transform={`scale(${band.scale})`}
                strokeWidth={i % 4 === 0 ? 2.8 : 1.65}
                strokeDasharray={band.spacing}
                opacity={i % 4 === 0 ? .84 : .55}
                style={{ animationDuration: band.duration + "s", animationDelay: -i * 1.7 + "s" }}
              />
            ))}
          </g>
          <circle r="48" fill="#02030a" stroke="url(#orbit-light)" strokeWidth="1.8" />
          <path d="M-138 0 Q0 26 138 0" strokeWidth="6" opacity=".25" style={{ filter: "blur(1px)" }} />
          <path d="M-138 0 Q0 26 138 0" stroke="#b6ceff" strokeWidth="1.8" />
        </g>
      </svg>
    </button>
  );
  return (
    <div className="gravity" data-moving={!!position}>
      {art}
    </div>
  );
}
