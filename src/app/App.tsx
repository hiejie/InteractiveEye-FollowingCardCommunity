import { useEffect, useRef, useState } from "react";

const mascot = "/assets/367674328563ee85.svg";
const width = 426;
const height = 405;
const eyes = [
  { x: 182.5, y: 213.2, ry: 8.9, cover: "174,203 191,203 191,224 177,224 177,220 174,216" },
  { x: 264.5, y: 215.5, ry: 9.4, cover: "256,205 273,205 273,218.8 271,221.5 268,225.5 260,226 256,220" },
];

type Point = { x: number; y: number };

export default function App() {
  const frame = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<Point | null>(null);
  const [image, setImage] = useState<"ready" | "error" | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation = 0;

    function reset() {
      window.cancelAnimationFrame(animation);
      setPointer(null);
    }

    function follow(event: PointerEvent) {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      window.cancelAnimationFrame(animation);
      animation = window.requestAnimationFrame(() => {
        const bounds = frame.current?.getBoundingClientRect();
        if (!bounds?.width || !bounds.height) return;
        setPointer({
          x: ((event.clientX - bounds.left) / bounds.width) * width,
          y: ((event.clientY - bounds.top) / bounds.height) * height,
        });
      });
    }

    window.addEventListener("pointermove", follow);
    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    reducedMotion.addEventListener("change", reset);
    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("blur", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
      reducedMotion.removeEventListener("change", reset);
    };
  }, []);

  return (
    <main className="grid min-h-dvh place-items-center" data-node-id="4005:60">
      <div ref={frame} className="relative isolate w-full max-w-[426px]" data-node-id="4005:62">
        {image === "error" ? (
          <p className="grid aspect-[426/405] place-items-center text-center">
            Mascot illustration unavailable.
          </p>
        ) : (
          <img
            src={mascot}
            width={width}
            height={height}
            alt="Illustrated mascot with dark hair and round glasses"
            className="block h-auto max-w-full"
            onLoad={() => setImage("ready")}
            onError={() => setImage("error")}
          />
        )}
        {image === "ready" && pointer && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full"
            viewBox={`0 0 ${width} ${height}`}
          >
            {/* The original resting artwork stays intact when tracking is inactive. */}
            {eyes.map(({ cover }) => <polygon key={cover} points={cover} fill="#FBF6F3" />)}
            {eyes.map(({ x, y, ry, cover }) => {
              const dx = pointer.x - x;
              const dy = pointer.y - y;
              const distance = Math.max(52, Math.hypot(dx, dy));
              const moveX = (dx / distance) * 12;
              const moveY = (dy / distance) * 8;

              return (
                <ellipse
                  key={cover}
                  rx="7.3"
                  ry={ry}
                  fill="#352B2B"
                  transform={`translate(${x + moveX} ${y + moveY}) rotate(8)`}
                />
              );
            })}
          </svg>
        )}
      </div>
    </main>
  );
}
