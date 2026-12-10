"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface Hover3DProfileAvatarProps {
  imageUrl: string | null;
  fullName: string;
}

export function Hover3DProfileAvatar({ imageUrl, fullName }: Hover3DProfileAvatarProps) {
  const zoomedRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 50, py: 35 });

  function updateFromRect(rect: DOMRect, clientX: number, clientY: number) {
    const x = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);
    setTilt({
      rx: (0.5 - y) * 16,
      ry: (x - 0.5) * 16,
      px: Math.round(44 + x * 12),
      py: Math.round(28 + y * 16),
    });
  }

  if (!imageUrl) {
    return (
      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-blue-500/30 bg-gradient-to-br from-blue-600/20 to-indigo-600/20 font-mono text-xl font-bold text-blue-600 dark:text-blue-400">
        KC
      </div>
    );
  }

  return (
    <div
      onMouseEnter={(e) => {
        setHovered(true);
        updateFromRect(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY);
      }}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rx: 0, ry: 0, px: 50, py: 35 });
      }}
      className="relative h-20 w-20 shrink-0 select-none"
      style={{ perspective: "1000px" }}
    >
      {/* Sharp Thumbnail */}
      <div className="h-20 w-20 overflow-hidden rounded-2xl border border-white/85 bg-white shadow-md dark:border-white/15 dark:bg-slate-900">
        <img
          src={imageUrl}
          alt={fullName}
          decoding="sync"
          loading="eager"
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/* Mouse-Around Auto-Zoom 3D Floating Card */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            ref={zoomedRef}
            initial={{ opacity: 0, scale: 0.55 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onMouseMove={(e) => {
              if (zoomedRef.current) {
                updateFromRect(zoomedRef.current.getBoundingClientRect(), e.clientX, e.clientY);
              }
            }}
            className="absolute left-0 -top-4 z-50 h-72 w-60 origin-top-left sm:-left-6 sm:-top-8 sm:h-[360px] sm:w-72"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: "transform 70ms ease-out",
            }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-3xl border-2 border-white bg-white shadow-[0_28px_70px_-14px_rgba(15,23,42,0.42)] dark:border-white/20 dark:bg-slate-900">
              <img
                src={imageUrl}
                alt={fullName}
                decoding="sync"
                loading="eager"
                className="h-full w-full object-cover transition-[object-position] duration-100 ease-out"
                style={{ objectPosition: `${tilt.px}% ${tilt.py}%` }}
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at ${tilt.px}% ${tilt.py}%, rgba(255,255,255,0.2), transparent 55%)`,
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
