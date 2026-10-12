"use client";

import { useEffect, useRef, useState } from "react";

type ClickPoint = {
  id: number;
  x: number;
  y: number;
};

export function MouseFx() {
  const [mounted, setMounted] = useState(false);
  const [clicks, setClicks] = useState<ClickPoint[]>([]);

  // Web Audio Context for zero-latency 'tak' sound
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Synthesize realistic mechanical 'tak' click
  const playTakSound = () => {
    try {
      // 1. Try audio element for custom file first (supports public/sounds/click.wav / click.mp3)
      const audio = new Audio("/sounds/click.wav");
      audio.volume = 0.5;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Fallback to Web Audio API synthesis
          synthesizeTak();
        });
      }
    } catch {
      synthesizeTak();
    }
  };

  const synthesizeTak = () => {
    try {
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const t = ctx.currentTime;

      // Component 1: High-frequency transient mechanical click ("t" click, 2400Hz -> 500Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2200, t);
      filter.frequency.exponentialRampToValueAtTime(600, t + 0.02);
      filter.Q.setValueAtTime(3.5, t);

      osc.type = "triangle";
      osc.frequency.setValueAtTime(2400, t);
      osc.frequency.exponentialRampToValueAtTime(400, t + 0.025);

      gain.gain.setValueAtTime(0.45, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(t);
      osc.stop(t + 0.035);

      // Component 2: Low-frequency tactile acoustic body thud ("ak" tap, 140Hz)
      const thudOsc = ctx.createOscillator();
      const thudGain = ctx.createGain();

      thudOsc.type = "sine";
      thudOsc.frequency.setValueAtTime(150, t);
      thudOsc.frequency.exponentialRampToValueAtTime(40, t + 0.04);

      thudGain.gain.setValueAtTime(0.35, t);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

      thudOsc.connect(thudGain);
      thudGain.connect(ctx.destination);

      thudOsc.start(t);
      thudOsc.stop(t + 0.045);
    } catch {
      // Audio unsupported or blocked
    }
  };

  useEffect(() => {
    // Only run on fine-pointer devices (laptops/desktops with mouse)
    if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }
    setMounted(true);

    const onMouseDown = (e: MouseEvent) => {
      playTakSound();

      // Spawn small, simple click ripple
      const clickId = Date.now() + Math.random();
      setClicks((prev) => [...prev.slice(-6), { id: clickId, x: e.clientX, y: e.clientY }]);
    };

    window.addEventListener("mousedown", onMouseDown, { passive: true });

    return () => {
      window.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  const handleCleanClick = (id: number) => {
    setClicks((prev) => prev.filter((c) => c.id !== id));
  };

  if (!mounted) return null;

  return (
    <>
      {/* ============================================================== */}
      {/* SIMPLE & COMPACT CLICK RIPPLE (Small, minimal, and clean)      */}
      {/* ============================================================== */}
      <div className="pointer-events-none fixed inset-0 z-[99995] overflow-hidden" aria-hidden="true">
        {clicks.map((c) => (
          <div
            key={c.id}
            className="absolute pointer-events-none"
            style={{
              top: c.y,
              left: c.x,
            }}
            onAnimationEnd={() => handleCleanClick(c.id)}
          >
            {/* Chhoti si simple ripple (24px) */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-indigo-500/70 dark:border-cyan-400/80 bg-indigo-500/15 dark:bg-cyan-400/20"
              style={{
                width: 24,
                height: 24,
                animation: "simpleClickRipple 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards",
              }}
            />
          </div>
        ))}
      </div>

      {/* Global CSS for Simple Click Ripple */}
      <style jsx global>{`
        @keyframes simpleClickRipple {
          0% {
            transform: translate(-50%, -50%) scale(0.25);
            opacity: 0.9;
          }
          60% {
            opacity: 0.6;
          }
          100% {
            transform: translate(-50%, -50%) scale(1.15);
            opacity: 0;
          }
        }
      `}</style>
    </>
  );
}
