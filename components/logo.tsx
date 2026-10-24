"use client";

import Link from "next/link";
import React from "react";

export function Logo({
  size = "responsive",
  className = "",
  hideSubtitleOnMobile = true,
  href = "/",
}: {
  size?: "sm" | "md" | "lg" | "responsive";
  className?: string;
  hideSubtitleOnMobile?: boolean;
  href?: string;
}) {
  const isResponsive = size === "responsive";
  const iconHeight = size === "lg" ? 52 : size === "sm" ? 30 : 40;
  const iconWidth = Math.round(iconHeight * 1.15);
  const titleSize =
    size === "lg"
      ? "text-2xl"
      : size === "sm"
      ? "text-base"
      : isResponsive
      ? "text-[16px] sm:text-xl"
      : "text-xl";
  const subSize =
    size === "lg"
      ? "text-[9.5px]"
      : size === "sm"
      ? "text-[6.5px]"
      : isResponsive
      ? "text-[7px] sm:text-[8px]"
      : "text-[8px]";

  return (
    <Link
      href={href}
      translate="no"
      className={`brainorax-logo notranslate relative inline-flex items-center gap-1.5 sm:gap-2 px-1.5 py-1 sm:px-2.5 sm:py-1.5 rounded-2xl no-underline group focus:outline-none transition-all duration-300 hover:scale-[1.02] shrink-0 ${className}`}
      aria-label="Brainorax - Discover Your Potential"
      style={{
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      {/* Dynamic 4-Second Glass Shimmer Light Beam */}
      <span
        className="brainorax-logo-shimmer pointer-events-none absolute inset-0 z-20 rounded-2xl overflow-hidden"
        aria-hidden="true"
      >
        <span
          className="absolute inset-y-0 w-24 opacity-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.05) 20%, rgba(255,255,255,0.65) 50%, rgba(6,182,212,0.7) 65%, transparent 100%)",
            filter: "blur(2px)",
            animation: "brainoraxGlassSweep 4s cubic-bezier(0.4, 0, 0.2, 1) infinite",
          }}
        />
      </span>

      {/* Glass Frosting Background & Dynamic Rim Border */}
      <span
        className="pointer-events-none absolute inset-0 rounded-2xl transition-all duration-300 bg-white/40 dark:bg-slate-900/40 border border-indigo-200/40 dark:border-cyan-500/25 shadow-[0_4px_20px_-4px_rgba(79,70,229,0.12)] dark:shadow-[0_4px_24px_-4px_rgba(6,182,212,0.2)] group-hover:border-indigo-400/60 dark:group-hover:border-cyan-400/60 group-hover:shadow-[0_8px_28px_-4px_rgba(79,70,229,0.22)] dark:group-hover:shadow-[0_8px_32px_-4px_rgba(6,182,212,0.35)]"
        aria-hidden="true"
      />

      {/* Floating Logo Content Wrapper */}
      <div
        className="brainorax-logo-content relative z-10 flex items-center gap-2.5"
        style={{
          animation: "brainoraxFloat 4s ease-in-out infinite",
        }}
      >
        {/* SVG AI Silhouette Head + Brain Contours + Neural Constellation */}
        <div
          className={`relative shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
            isResponsive ? "w-8 h-7 sm:w-11 sm:h-9" : ""
          }`}
          style={!isResponsive ? { width: iconWidth, height: iconHeight } : undefined}
        >
          <svg
            viewBox="0 0 170 140"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full drop-shadow-sm transition-all"
            style={{
              filter: "drop-shadow(0 2px 8px rgba(6, 182, 212, 0.25))",
            }}
          >
            <defs>
              {/* Outer Facial Contour Gradient */}
              <linearGradient id="bxFaceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00c6ff" />
                <stop offset="50%" stopColor="#0072ff" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>

              {/* Upper Cerebral Crown Gradient */}
              <linearGradient id="bxCrownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="60%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>

              {/* Inner Brain Wave Ribbon Gradient */}
              <linearGradient id="bxRibbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="50%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1e40af" />
              </linearGradient>

              {/* Lower Neck / Base Gradient */}
              <linearGradient id="bxBaseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="70%" stopColor="#1d4ed8" />
                <stop offset="100%" stopColor="#172554" />
              </linearGradient>

              {/* Synaptic Glow Filter */}
              <filter id="bxSynapseGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Base Neck & Back Skull Volume */}
            <path
              d="M 68 132 C 60 132 50 128 46 118 C 42 108 40 96 36 90 C 28 92 18 88 15 84 C 11 80 12 76 13 74 C 11 72 10 70 12 66 C 13 64 16 64 14 61 C 8 58 4 52 2 48 C 6 42 14 36 20 28 C 30 15 48 8 68 8 C 88 8 104 18 108 34 C 104 42 98 52 92 64 C 84 80 82 98 84 114 C 85 124 78 132 68 132 Z"
              fill="url(#bxBaseGrad)"
            />

            {/* Layer 1: Frontal Profile Silhouette Curve (Forehead, Nose, Lips, Chin) */}
            <path
              d="M 66 10 C 46 11 28 20 18 34 C 13 41 12 46 13 48 C 8 52 3 57 1 59 C 4 62 8 63 11 64 C 9 67 8 69 11 72 C 13 73 15 73 12 75 C 10 77 9 79 11 82 C 14 85 17 87 21 89 C 27 91 35 91 40 89 C 42 98 45 108 47 118 C 50 124 58 128 66 128 C 64 122 60 114 58 104 C 54 88 56 74 60 60 C 64 44 68 26 66 10 Z"
              fill="url(#bxFaceGrad)"
            />

            {/* Layer 2: Contoured Brain Ribbon (Crown & Parietal Waves) */}
            <path
              d="M 68 12 C 84 14 98 22 104 36 C 98 44 92 50 84 56 C 72 64 62 76 56 92 C 54 84 56 72 60 58 C 64 42 66 26 68 12 Z"
              fill="url(#bxCrownGrad)"
            />

            {/* Layer 3: Dynamic Middle Cerebral Wave (Flowing Energy) */}
            <path
              d="M 72 26 C 88 32 98 44 96 56 C 92 68 82 80 76 96 C 74 108 76 118 78 126 C 72 126 66 122 64 114 C 62 104 64 92 68 80 C 74 64 78 46 72 26 Z"
              fill="url(#bxRibbonGrad)"
            />

            {/* Layer 4: Deep Inner Contours (3D Layered Ridges) */}
            <path
              d="M 32 38 C 42 30 58 26 70 28 C 66 38 62 52 56 66 C 50 80 44 90 38 90 C 40 80 44 68 46 54 C 44 46 38 42 32 38 Z"
              fill="url(#bxCrownGrad)"
              opacity="0.85"
            />
            <path
              d="M 44 56 C 52 50 64 46 72 48 C 68 58 64 72 58 84 C 54 82 52 76 50 68 C 48 62 46 58 44 56 Z"
              fill="#38bdf8"
              opacity="0.9"
            />

            {/* Neural Network Constellation: Synaptic Connecting Lines */}
            <g stroke="#0072ff" strokeWidth="1.4" opacity="0.85" className="dark:stroke-cyan-400">
              <line x1="88" y1="36" x2="102" y2="40" />
              <line x1="102" y1="40" x2="118" y2="30" />
              <line x1="102" y1="40" x2="114" y2="54" />
              <line x1="118" y1="30" x2="134" y2="42" />
              <line x1="114" y1="54" x2="134" y2="42" />
              <line x1="114" y1="54" x2="128" y2="70" />
              <line x1="94" y1="64" x2="114" y2="54" />
              <line x1="94" y1="64" x2="108" y2="78" />
              <line x1="108" y1="78" x2="128" y2="70" />
              <line x1="108" y1="78" x2="124" y2="94" />
              <line x1="128" y1="70" x2="146" y2="60" />
              <line x1="128" y1="70" x2="142" y2="84" />
              <line x1="134" y1="42" x2="152" y2="48" />
              <line x1="146" y1="60" x2="152" y2="48" />
              <line x1="146" y1="60" x2="160" y2="68" />
              <line x1="142" y1="84" x2="160" y2="68" />
              <line x1="142" y1="84" x2="156" y2="96" />
              <line x1="124" y1="94" x2="142" y2="84" />
            </g>

            {/* Neural Network Constellation: Synaptic Nodes / Brain Dots */}
            {/* Primary Hub Nodes with Pulsing Glow */}
            <g filter="url(#bxSynapseGlow)">
              {/* Outer Perimeter Nodes */}
              <circle cx="102" cy="40" r="3.8" fill="#0055ff" className="dark:fill-cyan-300" />
              <circle cx="118" cy="30" r="4.2" fill="#0066ff" className="dark:fill-cyan-200" />
              <circle cx="114" cy="54" r="3.6" fill="#0077ff" className="dark:fill-cyan-300" />
              <circle cx="134" cy="42" r="4.5" fill="#0055ff" className="dark:fill-cyan-200" />
              <circle cx="128" cy="70" r="5" fill="#0044ff" className="dark:fill-cyan-300" />
              <circle cx="108" cy="78" r="4.2" fill="#0066ff" className="dark:fill-cyan-300" />
              <circle cx="124" cy="94" r="3.8" fill="#0055ff" className="dark:fill-cyan-400" />
              <circle cx="146" cy="60" r="3.8" fill="#0077ff" className="dark:fill-cyan-300" />
              <circle cx="142" cy="84" r="4.2" fill="#0055ff" className="dark:fill-cyan-300" />
              <circle cx="152" cy="48" r="3.2" fill="#0088ff" className="dark:fill-cyan-200" />
              <circle cx="160" cy="68" r="3.5" fill="#0066ff" className="dark:fill-cyan-200" />
              <circle cx="156" cy="96" r="2.8" fill="#0055ff" className="dark:fill-cyan-400" />

              {/* Smaller Synaptic Drift Particles */}
              <circle cx="166" cy="56" r="2" fill="#0088ff" className="dark:fill-cyan-200" />
              <circle cx="168" cy="78" r="1.8" fill="#0077ff" className="dark:fill-cyan-300" />
              <circle cx="148" cy="34" r="2" fill="#00aaff" className="dark:fill-cyan-200" />
            </g>

            {/* Inner Core Light Dots for High Luster Glass Sparkle */}
            <circle cx="118" cy="30" r="1.5" fill="#ffffff" />
            <circle cx="134" cy="42" r="1.6" fill="#ffffff" />
            <circle cx="128" cy="70" r="1.8" fill="#ffffff" />
            <circle cx="142" cy="84" r="1.5" fill="#ffffff" />
            <circle cx="160" cy="68" r="1.3" fill="#ffffff" />
          </svg>
        </div>

        {/* Brand Typography matching reference image */}
        <div className="flex flex-col justify-center leading-none select-none">
          {/* Main Title: BrainOrax */}
          <div
            translate="no"
            className={`notranslate font-heading font-black tracking-[-0.03em] flex items-baseline leading-none ${titleSize}`}
          >
            <span translate="no" className="notranslate text-[#1E2B8A] dark:text-[#F8FAFC] transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:drop-shadow-[0_2px_12px_rgba(255,255,255,0.15)]">
              Brain
            </span>
            <span
              translate="no"
              className="notranslate bg-gradient-to-r from-[#2030A5] via-[#2563EB] to-[#4F46E5] dark:from-[#38BDF8] dark:via-[#60A5FA] dark:to-[#A5B4FC] bg-clip-text text-transparent font-extrabold"
              style={{
                textShadow: "0 0 20px rgba(6,182,212,0.25)",
              }}
            >
              Orax
            </span>
          </div>

          {/* Subtitle: Discover Your Potential */}
          <span
            translate="no"
            className={`notranslate font-sans font-extrabold tracking-[0.06em] mt-0.5 text-[#1E2B8A] dark:text-[#38BDF8] transition-colors drop-shadow-sm ${subSize} ${
              hideSubtitleOnMobile ? "hidden sm:inline-block" : ""
            }`}
            style={{
              letterSpacing: "0.065em",
            }}
          >
            Discover Your Potential
          </span>
        </div>
      </div>

      {/* Embedded CSS for Glass Shimmer & Floating Animation */}
      <style jsx global>{`
        @keyframes brainoraxGlassSweep {
          0% {
            transform: translateX(-160%) skewX(-20deg);
            opacity: 0;
          }
          8% {
            opacity: 0.95;
          }
          26% {
            transform: translateX(250%) skewX(-20deg);
            opacity: 0.95;
          }
          36%,
          100% {
            transform: translateX(250%) skewX(-20deg);
            opacity: 0;
          }
        }

        @keyframes brainoraxFloat {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-2px);
          }
        }

        @media (max-width: 767px) {
          .brainorax-logo { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
          .brainorax-logo-content { animation: none !important; }
          .brainorax-logo-shimmer { display: none !important; }
        }
      `}</style>
    </Link>
  );
}
