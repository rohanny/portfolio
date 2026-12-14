import { useLayoutEffect, useRef, useState } from "react";
import blackHole from "@/assets/black-hole.webp";
import { pullText } from "./gravity-text";

export function BlackHole() {
  const home = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const returning = useRef<Animation | null>(null);
  const letters = useRef<HTMLCanvasElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const moved = !!position;
  useLayoutEffect(() => {
    if (moved) return pullText(letters.current!);
  }, [moved]);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  function resetPosition() {
    const element = button.current;
    const slot = home.current?.getBoundingClientRect();
    if (!element || !slot || !position) return;
    const dx = position.x - slot.left - slot.width / 2;
    const dy = position.y - slot.top - slot.height / 2;
    setPosition(null);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    returning.current = element.animate(
      [{ translate: `${dx}px ${dy}px` }, { translate: "0px 0px" }],
      { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }
  const art = (
    <button ref={button} type="button" className="singularity" aria-label="Black hole. Drag to bend the page. Press Enter to reset."
      style={position ? { left: position.x, top: position.y } : undefined}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (returning.current?.playState === "running") {
          returning.current.cancel();
          setPosition({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
        }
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
      onLostPointerCapture={event => {
        if (drag.current?.id !== event.pointerId) return;
        drag.current = null;
        const slot = home.current?.getBoundingClientRect();
        if (!slot) return;
        const centerX = slot.left + slot.width / 2;
        const centerY = slot.top + slot.height / 2;
        const snapRadius = Math.max(36, slot.width * 0.22);
        if (position && Math.hypot(position.x - centerX, position.y - centerY) <= snapRadius) {
          resetPosition();
        }
      }}
      onKeyDown={event => { if (event.key === "Escape") resetPosition(); }}
      onClick={event => { if (!event.detail) resetPosition(); }}
      onDoubleClick={resetPosition}
    >
      {moved && <canvas ref={letters} className="letters" width="768" height="768" aria-hidden="true" />}
      {/* Center the shadow, slightly offset within the transparent artwork, on the drag point. */}
      <svg className="accretion-disk" viewBox="-45 -15 1988 890" aria-hidden="true">
        <defs>
          <filter id="disk-light" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="gamma" amplitude="1" exponent=".68" />
              <feFuncG type="gamma" amplitude="1" exponent=".68" />
              <feFuncB type="gamma" amplitude="1" exponent=".68" />
            </feComponentTransfer>
          </filter>
        </defs>
        <g filter="url(#disk-light)">
          <image href={blackHole} width="1942" height="809" />
        </g>
        <g fill="none" strokeLinecap="round" className="plasma-streams">
          <path pathLength="100" d="M155 402 C450 443 710 491 1030 520 S1480 565 1720 549" />
          <path pathLength="100" d="M1570 533 C1250 493 1425 187 1035 110 S681 377 341 403" />
          <path pathLength="100" d="M415 456 Q1020 562 1485 548" />
        </g>
      </svg>
    </button>
  );
  return (
    <div ref={home} className="gravity" data-moving={!!position}>
      {art}
    </div>
  );
}
