"use client";

import React from "react";

/**
 * Renders a compact colored SVG brand/tech badge icon for programming languages,
 * frameworks, databases, and developer tools without external CDN requests.
 */
export function TechLogo({ name, className = "h-3.5 w-3.5" }: { name: string; className?: string }) {
  const key = name.trim().toLowerCase();

  // Java (cup + steam)
  if (key === "java" || key.startsWith("java ")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          fill="#EA2D2E"
          d="M12.7 3c.9 1.3-.9 2.6-.9 3.9 0 1 .7 1.6 1.4 2.3-1.4-.4-2.4-1.3-2.4-2.6 0-1.4 1.3-2.3 1.9-3.6Zm2.5 1.8c.6 1-.8 2-.8 3.1 0 .8.6 1.3 1.1 1.9-1.1-.3-1.9-1-1.9-2.1 0-1.1 1.1-1.9 1.6-2.9Z"
        />
        <path
          fill="#5382A1"
          d="M6 12.5h10.2c1.6 0 2.8.8 2.8 2.2 0 1.3-1 2.1-2.5 2.2-.8 1.5-2.6 2.3-5.2 2.3-3.1 0-5.3-1.3-5.3-3.8v-2.9Zm10.5 3.1c.7 0 1.2-.4 1.2-.9s-.5-.9-1.2-.9h-.6v1.8h.6ZM5 20.3c2.4.7 10.6.7 13 0 .4-.1.7.1.7.4 0 .4-.4.6-.9.7-2.6.6-10.2.6-12.7 0-.5-.1-.8-.4-.8-.7 0-.3.3-.5.7-.4Z"
        />
      </svg>
    );
  }

  // JavaScript
  if (key === "javascript" || key === "js") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E" />
        <text x="12" y="17" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#111827" fontFamily="monospace">
          JS
        </text>
      </svg>
    );
  }

  // TypeScript
  if (key === "typescript" || key === "ts") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#3178C6" />
        <text x="12" y="17" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FFFFFF" fontFamily="monospace">
          TS
        </text>
      </svg>
    );
  }

  // C
  if (key === "c") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="#283593" />
        <text x="12" y="16" textAnchor="middle" fontSize="12" fontWeight="800" fill="#FFFFFF" fontFamily="sans-serif">
          C
        </text>
      </svg>
    );
  }

  // C++
  if (key === "c++" || key === "cpp") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="#00599C" />
        <text x="12" y="15.2" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#FFFFFF" fontFamily="sans-serif">
          C++
        </text>
      </svg>
    );
  }

  // PHP
  if (key === "php") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <ellipse cx="12" cy="12" rx="10.5" ry="7" fill="#777BB4" />
        <text x="12" y="15" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF" fontFamily="sans-serif">
          php
        </text>
      </svg>
    );
  }

  // SQL
  if (key === "sql") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <ellipse cx="12" cy="6" rx="8" ry="3" fill="#0EA5E9" />
        <path fill="#0284C7" d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6c0 1.7-3.6 3-8 3s-8-1.3-8-3Z" />
        <path fill="#0369A1" d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6c0 1.7-3.6 3-8 3s-8-1.3-8-3Z" />
      </svg>
    );
  }

  // HTML
  if (key.includes("html")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path fill="#E34F26" d="M4 3h16l-1.5 16.5L12 21.5l-6.5-2L4 3Z" />
        <path fill="#FFFFFF" d="M7.5 7.5h9l-.3 2.3H10l.2 2h5.7l-.5 5-3.4 1-3.4-1-.2-2.4h2.2l.1 1.1 1.3.4 1.3-.4.2-1.8H8.1L7.5 7.5Z" />
      </svg>
    );
  }

  // CSS & Tailwind CSS
  if (key === "css" || key.includes("css3")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path fill="#1572B6" d="M4 3h16l-1.5 16.5L12 21.5l-6.5-2L4 3Z" />
        <path fill="#FFFFFF" d="M7.5 7.5h9l-.3 2.3h-6.1l.2 2h5.6l-.5 5-3.4 1-3.4-1-.2-2.2h2.2l.1.9 1.3.4 1.3-.4.2-1.8H8.3l-.8-6.2Z" />
      </svg>
    );
  }

  if (key.includes("tailwind")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          fill="#06B6D4"
          d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.8 1.9 1.4 1 1 2.1 2.1 4.6 2.1 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.8-1.9-1.4C15.6 7.1 14.5 6 12 6Zm-5 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.8 1.9 1.4 1 1 2.1 2.1 4.6 2.1 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.8-1.9-1.4-1-1-2.1-2.1-4.6-2.1Z"
        />
      </svg>
    );
  }

  // React / React Native
  if (key.includes("react")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="2.2" fill="#06B6D4" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="#06B6D4" strokeWidth="1.4" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="#06B6D4" strokeWidth="1.4" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="#06B6D4" strokeWidth="1.4" transform="rotate(120 12 12)" />
      </svg>
    );
  }

  // Next.js
  if (key.includes("next")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#111827" />
        <path stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" d="M8.5 16V8l8.5 10.5M15.5 8v4.5" />
      </svg>
    );
  }

  // Node.js / Express / JSON Server
  if (key.includes("node") || key.includes("express") || key.includes("json")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" fill="#339933" />
        <text x="12" y="15.2" textAnchor="middle" fontSize="8" fontWeight="800" fill="#FFFFFF" fontFamily="monospace">
          {key.includes("express") ? "EX" : key.includes("json") ? "{}" : "JS"}
        </text>
      </svg>
    );
  }

  // Databases: PostgreSQL, MySQL, MongoDB, SQLite
  if (key.includes("postgres")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#336791" />
        <text x="12" y="15.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#FFFFFF" fontFamily="sans-serif">
          PG
        </text>
      </svg>
    );
  }
  if (key.includes("mysql")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <rect x="2" y="4" width="20" height="16" rx="4" fill="#00758F" />
        <text x="12" y="15" textAnchor="middle" fontSize="8" fontWeight="800" fill="#F29111" fontFamily="sans-serif">
          SQL
        </text>
      </svg>
    );
  }
  if (key.includes("mongo")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path fill="#47A248" d="M12 2c2.8 3.2 4.5 6.4 4.5 9.8 0 3.7-2 6.8-4.5 8.5-2.5-1.7-4.5-4.8-4.5-8.5C7.5 8.4 9.2 5.2 12 2Z" />
        <path stroke="#A6E3A1" strokeWidth="1.2" d="M12 6v15" />
      </svg>
    );
  }
  if (key.includes("sqlite")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="4" fill="#0F80CC" />
        <path fill="#FFFFFF" d="M15 6c-3 2-5.5 6.5-6.5 12h2.2c.8-4 2.5-7.4 4.8-9.5L15 6Z" />
      </svg>
    );
  }

  // Git & GitHub
  if (key === "git") {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="3" transform="rotate(45 12 12)" fill="#F05032" />
        <circle cx="12" cy="9" r="1.5" fill="#FFFFFF" />
        <circle cx="12" cy="15" r="1.5" fill="#FFFFFF" />
        <circle cx="15" cy="12" r="1.5" fill="#FFFFFF" />
        <path stroke="#FFFFFF" strokeWidth="1.4" d="M12 9v6M12 9l3 3" />
      </svg>
    );
  }
  if (key.includes("github")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          fill="#181717"
          className="dark:fill-white"
          d="M12 2C6.48 2 2 6.58 2 12.22c0 4.51 2.87 8.33 6.84 9.68.5.09.68-.22.68-.49 0-.24-.01-1.05-.01-1.91-2.78.62-3.37-1.2-3.37-1.2-.46-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.4 9.4 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z"
        />
      </svg>
    );
  }

  // VS Code & Eclipse
  if (key.includes("vs code") || key.includes("vscode")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path fill="#007ACC" d="M17.5 2.5 9 10.2 4.5 6.8 2.5 8l4 4-4 4 2 1.2L9 13.8l8.5 7.7L21.5 19V5l-4-2.5Zm0 4.5v10l-5.5-5 5.5-5Z" />
      </svg>
    );
  }
  if (key.includes("eclipse")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="13" cy="12" r="8.5" fill="#2C2255" />
        <path fill="#F7941E" d="M4.5 12a8.5 8.5 0 0 1 8.5-8.5c-3 1.5-4.8 4.8-4.8 8.5s1.8 7 4.8 8.5A8.5 8.5 0 0 1 4.5 12Z" />
        <path stroke="#FFFFFF" strokeWidth="1.2" d="M8 10h9M7.5 12h10M8 14h9" />
      </svg>
    );
  }

  // Flutter / Dart / Stripe / Electron / Testing
  if (key.includes("flutter") || key.includes("dart")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path fill="#42A5F5" d="M13.5 3 4.5 12l2.8 2.8L19 3h-5.5ZM13.5 12.5 9 17l2.8 2.8 7.2-7.3h-5.5Z" />
        <path fill="#0D47A1" d="m11.8 19.8 2.7 2.2H20l-5.4-5-2.8 2.8Z" />
      </svg>
    );
  }
  if (key.includes("stripe")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#635BFF" />
        <text x="12" y="16.5" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF" fontFamily="sans-serif">
          S
        </text>
      </svg>
    );
  }
  if (key.includes("electron")) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#1F2937" />
        <circle cx="12" cy="12" r="2.2" fill="#9FEAF9" />
        <ellipse cx="12" cy="12" rx="7.5" ry="3" fill="none" stroke="#9FEAF9" strokeWidth="1.2" transform="rotate(35 12 12)" />
        <ellipse cx="12" cy="12" rx="7.5" ry="3" fill="none" stroke="#9FEAF9" strokeWidth="1.2" transform="rotate(-35 12 12)" />
      </svg>
    );
  }

  // Testing / Fallback code badge
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#2563EB" opacity="0.16" />
      <path
        fill="none"
        stroke="#2563EB"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m8.5 12.5 2.5 2.5 4.8-5.5"
      />
    </svg>
  );
}
