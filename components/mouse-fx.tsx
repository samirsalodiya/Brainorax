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
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);

  const playStoneClick = () => {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;

      const context = audioCtxRef.current || new AudioContextClass();
      audioCtxRef.current = context;
      if (context.state === "suspended") void context.resume();

      if (!noiseBufferRef.current) {
        const sampleCount = Math.ceil(context.sampleRate * 0.12);
        const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i += 1) {
          samples[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
        }
        noiseBufferRef.current = buffer;
      }

      const start = context.currentTime;

      // A quiet, low stone tap anchors the sound without a sharp metallic click.
      const body = context.createOscillator();
      const bodyGain = context.createGain();
      body.type = "sine";
      body.frequency.setValueAtTime(175, start);
      body.frequency.exponentialRampToValueAtTime(58, start + 0.085);
      bodyGain.gain.setValueAtTime(0.16, start);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, start + 0.09);
      body.connect(bodyGain);
      bodyGain.connect(context.destination);
      body.start(start);
      body.stop(start + 0.095);

      const addFracture = (at: number, volume: number, high: number, low: number, duration: number) => {
        const source = context.createBufferSource();
        const filter = context.createBiquadFilter();
        const gain = context.createGain();
        source.buffer = noiseBufferRef.current;
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(high, at);
        filter.frequency.exponentialRampToValueAtTime(low, at + duration);
        filter.Q.setValueAtTime(0.75, at);
        gain.gain.setValueAtTime(volume, at);
        gain.gain.exponentialRampToValueAtTime(0.001, at + duration);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(context.destination);
        source.start(at);
        source.stop(at + duration);
      };

      // Three tiny grainy fractures create a brief stone-crack texture.
      addFracture(start, 0.19, 1900, 520, 0.055);
      addFracture(start + 0.014, 0.075, 3100, 900, 0.035);
      addFracture(start + 0.031, 0.04, 2400, 700, 0.03);
    } catch {
      // Keep the interface usable if audio is unavailable or blocked.
    }
  };

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia("(pointer: fine)").matches) return;

    setMounted(true);
    const onMouseDown = (event: MouseEvent) => {
      playStoneClick();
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
