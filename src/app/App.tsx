import { useEffect, useId, useRef, useState } from "react";

const mascot = "/assets/367674328563ee85.svg";
const width = 426;
const height = 405;
const eyes = [
  { x: 182.5, y: 213.2, crop: "174,203 191,203 191,224 177,224 177,220 174,216" },
  { x: 264.5, y: 215.5, crop: "256,205 273,205 273,218.8 271,221.5 268,225.5 260,226 256,220" },
];

type Point = { x: number; y: number };

export default function App() {
  const frame = useRef<HTMLDivElement>(null);
  const clipId = useId();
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
            {/* Cover the resting pupils, then move clipped copies of the original artwork. */}
            <defs>
              <filter
                id={`${clipId}-ink`}
                filterUnits="userSpaceOnUse"
                x="173"
                y="202"
                width="101"
                height="25"
                colorInterpolationFilters="sRGB"
              >
                {/* Convert the pupil ink to alpha so the cropped skin doesn't move with it. */}
                <feColorMatrix values="0 0 0 0 .208  0 0 0 0 .169  0 0 0 0 .169  -1.288 0 0 0 1.268" />
              </filter>
              {eyes.map(({ crop }, index) => (
                <clipPath key={crop} id={`${clipId}-${index}`}>
                  <polygon points={crop} />
                </clipPath>
              ))}
            </defs>
            {eyes.map(({ crop }) => <polygon key={crop} points={crop} fill="#FBF6F3" />)}
            {eyes.map(({ x, y, crop }, index) => {
              const dx = pointer.x - x;
              const dy = pointer.y - y;
              const distance = Math.max(52, Math.hypot(dx, dy));
              const moveX = (dx / distance) * 12;
              const moveY = (dy / distance) * 8;

              return (
                <g key={crop} transform={`translate(${moveX} ${moveY})`}>
                  <image
                    href={mascot}
                    width={width}
                    height={height}
                    clipPath={`url(#${clipId}-${index})`}
                    filter={`url(#${clipId}-ink)`}
                  />
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </main>
  );
}
