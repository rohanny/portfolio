// Hide only the affected glyphs. The original text stays selectable and in flow.
export function pullText(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context || !CSS.highlights || typeof Highlight === "undefined") return;
  const ctx = context;
  const hidden = new Highlight();
  CSS.highlights.set("gravity", hidden);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const glyphs: { x: number; y: number; text: string; font: string; color: string; size: number; start: number }[] = [];
  let starts = new WeakMap<Node, Map<number, number>>();
  let radius = 0;
  let frame = 0;
  let pending = 0;

  function paint(now: number) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    const scale = canvas.width / (2 * radius);
    ctx.scale(scale, scale);
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    let moving = false;
    for (const glyph of glyphs) {
      const d = Math.hypot(glyph.x, glyph.y) / radius;
      const t = reduced.matches ? 1 : Math.min(1, (now - glyph.start) / 650);
      moving ||= t < 1;
      const pull = Math.min(1, (1-d) ** 2 * 1.85) * (1 - (1-t) ** 3);
      const angle = pull * .85;
      const r = d * (1 - pull);
      if (r < .24) continue;
      ctx.save();
      ctx.rotate(angle);
      ctx.translate(glyph.x * (1-pull), glyph.y * (1-pull));
      ctx.rotate(angle * .45);
      ctx.scale(1-pull*.45, 1-pull*.65);
      ctx.globalAlpha = Math.min(1, (r-.24) * 8);
      ctx.font = glyph.font;
      ctx.fillStyle = glyph.color;
      ctx.fillText(glyph.text, 0, glyph.size * .035);
      ctx.restore();
    }
    ctx.restore();
    if (moving) frame = requestAnimationFrame(paint);
  }

  function measure() {
    pending = 0;
    cancelAnimationFrame(frame);
    const rect = canvas.getBoundingClientRect();
    radius = rect.width / 2;
    const x = rect.left + radius;
    const y = rect.top + radius;
    const now = performance.now();
    const nearby = (r: DOMRect) => r.right >= rect.left && r.left <= rect.right && r.bottom >= rect.top && r.top <= rect.bottom;
    const walker = document.createTreeWalker(document.getElementById("root")!, NodeFilter.SHOW_TEXT);
    const range = new Range();
    glyphs.length = 0;
    hidden.clear();
    const nextStarts = new WeakMap<Node, Map<number, number>>();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      const text = node.textContent;
      if (!parent || !text?.trim() || parent.closest(".gravity, svg") || !nearby(parent.getBoundingClientRect())) continue;
      const style = getComputedStyle(parent);
      const font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(" ");
      const times = starts.get(node) ?? new Map<number, number>();
      nextStarts.set(node, times);
      for (const match of text.matchAll(/\S/gu)) {
        const i = match.index;
        range.setStart(node, i);
        range.setEnd(node, i + match[0].length);
        const box = range.getBoundingClientRect();
        const dx = box.x + box.width / 2 - x;
        const dy = box.y + box.height / 2 - y;
        if (!box.width || Math.hypot(dx, dy) >= radius * .93) {
          times.delete(i);
          continue;
        }
        if (!times.has(i)) times.set(i, now);
        hidden.add(range.cloneRange());
        glyphs.push({ x: dx, y: dy, text: match[0], font, color: style.color, size: parseFloat(style.fontSize), start: times.get(i)! });
      }
    }
    starts = nextStarts;
    paint(now);
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(measure);
  }
  const observer = new MutationObserver(schedule);
  observer.observe(canvas.parentElement!, { attributes: true, attributeFilter: ["style"] });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  measure();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(pending);
    CSS.highlights.delete("gravity");
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}
