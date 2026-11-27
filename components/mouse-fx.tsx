"use client";

import { useEffect, useState } from "react";

type ClickPoint = {
  id: number;
  x: number;
  y: number;
};

export function MouseFx() {
  const [mounted, setMounted] = useState(false);
  const [clicks, setClicks] = useState<ClickPoint[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) return;

    setMounted(true);
    const onMouseDown = (event: MouseEvent) => {
      const clickId = Date.now() + Math.random();
      setClicks((previous) => [...previous.slice(-6), { id: clickId, x: event.clientX, y: event.clientY }]);
    };

    window.addEventListener("mousedown", onMouseDown, { passive: true });
    return () => window.removeEventListener("mousedown", onMouseDown);
  }, []);

  const handleCleanClick = (id: number) => setClicks((previous) => previous.filter((click) => click.id !== id));
  if (!mounted) return null;

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-[99995] overflow-hidden" aria-hidden="true">
        {clicks.map((click) => (
          <div key={click.id} className="absolute pointer-events-none" style={{ top: click.y, left: click.x }} onAnimationEnd={() => handleCleanClick(click.id)}>
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-indigo-500/70 dark:border-cyan-400/80 bg-indigo-500/15 dark:bg-cyan-400/20"
              style={{ width: 24, height: 24, animation: "simpleClickRipple 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}
            />
          </div>
        ))}
      </div>
      <style jsx global>{`
        @keyframes simpleClickRipple {
          0% { transform: translate(-50%, -50%) scale(0.25); opacity: 0.9; }
          60% { opacity: 0.6; }
          100% { transform: translate(-50%, -50%) scale(1.15); opacity: 0; }
        }
      `}</style>
    </>
  );
}
