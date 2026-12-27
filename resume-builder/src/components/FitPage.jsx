import { useLayoutEffect, useRef, useState } from "react";

const PAGE_W = 794; // A4 at 96 dpi

// Shows an A4 page at the largest size its panel allows, so it is never cut off at
// the sides. A zoom of 100% means "fits the panel"; above that the page scrolls sideways.
export default function FitPage({ zoom = 100, max = 1, children }) {
  const outer = useRef(null);
  const inner = useRef(null);
  const [size, setSize] = useState({ width: PAGE_W, height: 1123 });

  useLayoutEffect(() => {
    const measure = () => {
      if (!outer.current?.clientWidth) return;
      setSize({ width: outer.current.clientWidth, height: inner.current.offsetHeight });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(outer.current);
    observer.observe(inner.current);
    measure();
    return () => observer.disconnect();
  }, []);

  const margin = size.width < 640 ? 16 : 40;
  const scale = Math.max(0.2, Math.min(max, (size.width - margin) / PAGE_W)) * (zoom / 100);

  return (
    <div ref={outer} style={{ width: "100%", flexShrink: 0, overflowX: "auto", overflowY: "hidden" }}>
      <div style={{ width: PAGE_W * scale, height: size.height * scale, margin: "0 auto" }}>
        <div ref={inner} style={{ width: PAGE_W, transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
      </div>
    </div>
  );
}
