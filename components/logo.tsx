"use client";

import Link from "next/link";
import Image from "next/image";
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
        {/* Brainorax network mark from the supplied logo artwork */}
        <div
          className={`relative shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
            isResponsive ? "w-8 h-7 sm:w-11 sm:h-9" : ""
          }`}
          style={!isResponsive ? { width: iconWidth, height: iconHeight } : undefined}
        >
          <Image
            src="/brainorax-network-icon.webp"
            alt=""
            width={iconWidth}
            height={iconHeight}
            sizes={`${iconWidth}px`}
            className="h-full w-full object-contain drop-shadow-sm transition-all"
            style={{ filter: "drop-shadow(0 2px 8px rgba(6, 182, 212, 0.25))" }}
            priority
          />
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
