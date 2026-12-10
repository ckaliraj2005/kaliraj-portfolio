"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Sparkles, X, ZoomIn, ZoomOut } from "lucide-react";

interface ProfilePhoto3DModalProps {
  open: boolean;
  imageUrl: string;
  fullName: string;
  roleTitle: string;
  location: string;
  onClose: () => void;
}

export function ProfilePhoto3DModal({
  open,
  imageUrl,
  fullName,
  roleTitle,
  location,
  onClose,
}: ProfilePhoto3DModalProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  const [zoom, setZoom] = useState(1.08);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
    setZoom(1.08);
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function updateTiltFromPoint(clientX: number, clientY: number) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);
    const rotateY = (x - 0.5) * 28;
    const rotateX = (0.5 - y) * 28;
    setTilt({
      rotateX,
      rotateY,
      glareX: Math.round(x * 100),
      glareY: Math.round(y * 100),
    });
  }

  function resetView() {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
    setZoom(1.08);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${fullName} 3D profile preview`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-lg flex-col items-center rounded-3xl border border-white/25 bg-white/85 p-6 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/90"
      >
        {/* Header */}
        <div className="mb-4 flex w-full items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Interactive 3D Profile View</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close 3D profile view"
            className="rounded-xl border border-slate-200/80 bg-white/70 p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3D Perspective Stage */}
        <div
          className="relative flex w-full items-center justify-center py-4"
          style={{ perspective: "1100px" }}
        >
          <div
            ref={cardRef}
            onPointerDown={(e) => {
              setDragging(true);
              updateTiltFromPoint(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse" || dragging) {
                updateTiltFromPoint(e.clientX, e.clientY);
              }
            }}
            onPointerUp={() => setDragging(false)}
            onPointerLeave={() => {
              setDragging(false);
              setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
            }}
            onWheel={(e) => {
              e.preventDefault();
              setZoom((z) => Math.min(2.2, Math.max(0.9, Number((z - e.deltaY * 0.001).toFixed(2)))));
            }}
            style={{
              transformStyle: "preserve-3d",
              transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${zoom})`,
              transition: dragging ? "transform 40ms linear" : "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="relative aspect-square w-64 cursor-grab overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-br from-blue-50 to-indigo-100 shadow-[0_24px_60px_-15px_rgba(37,99,235,0.35)] active:cursor-grabbing sm:w-72 dark:border-white/15 dark:from-slate-800 dark:to-slate-900"
          >
            <img
              src={imageUrl}
              alt={fullName}
              draggable={false}
              className="h-full w-full select-none object-cover"
              style={{ transform: "translateZ(24px) scale(1.03)" }}
            />

            {/* Specular Glass Glare */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.42), transparent 58%)`,
                mixBlendMode: "overlay",
              }}
            />

            {/* Floating 3D Nameplate */}
            <div
              className="pointer-events-none absolute inset-x-3 bottom-3 rounded-2xl border border-white/40 bg-white/75 px-3.5 py-2.5 backdrop-blur-md dark:border-white/15 dark:bg-slate-950/75"
              style={{ transform: "translateZ(46px)" }}
            >
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{fullName}</p>
              <p className="truncate text-[11px] text-slate-600 dark:text-slate-300">{roleTitle}</p>
            </div>
          </div>
        </div>

        {/* Zoom & Reset Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 w-full border-t border-slate-200/70 pt-4 dark:border-white/10">
          <p className="text-xs text-[var(--text-secondary)]">
            {location || "Move cursor or scroll to tilt & zoom"}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.9, Number((z - 0.15).toFixed(2))))}
              aria-label="Zoom out"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-xs hover:border-blue-500/50"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="w-12 text-center font-mono text-xs">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
              aria-label="Zoom in"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-xs hover:border-blue-500/50"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetView}
              aria-label="Reset 3D view"
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-2 text-xs hover:border-blue-500/50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
