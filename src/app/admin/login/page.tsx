"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Lock, Mail, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

interface StatusInfo {
  hasAdmin: boolean;
  authenticated: boolean;
  isVercelLocal?: boolean;
  error?: string;
  envCheck?: {
    hasValidSupabaseUrl: boolean;
    hasAnonKey: boolean;
    hasServiceRoleKey: boolean;
  };
}

export default function AdminLoginPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [statusIssue, setStatusIssue] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/status", { cache: "no-store" })
      .then(async (r) => {
        const data = (await r.json()) as StatusInfo;
        if (data.authenticated) {
          window.location.assign("/admin");
          return;
        }
        if (data.isVercelLocal) {
          const missing: string[] = [];
          if (!data.envCheck?.hasValidSupabaseUrl) missing.push("Supabase URL");
          if (!data.envCheck?.hasAnonKey) missing.push("Supabase Anon/Publishable Key");
          if (!data.envCheck?.hasServiceRoleKey) missing.push("Supabase Service Role Key");
          setStatusIssue(
            `Vercel is running in temporary local mode (sessions reset across serverless requests). Missing/invalid in Vercel Environment Variables: ${
              missing.length ? missing.join(", ") : "set CMS_MODE=supabase"
            }. Add them in Vercel Settings and Redeploy.`
          );
          return;
        }
        if (!r.ok || data.error) {
          setStatusIssue(data.error || "Unable to verify admin database status.");
          return;
        }
        if (!data.hasAdmin) {
          setNeedsSetup(true);
        }
      })
      .catch(() => {
        setStatusIssue("Unable to reach /api/auth/status.");
      })
      .finally(() => setChecking(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Invalid credentials.", "error");
        return;
      }
      toast("Signed in to Admin Dashboard.", "success");
      window.location.assign("/admin");
    } catch {
      toast("Unable to reach authentication server.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-12 text-[var(--text-primary)]">
      <div className="ambient-glow pointer-events-none absolute inset-0" />
      <div className="surface-card relative z-10 w-full max-w-md rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/15 text-blue-500">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">Admin Sign In</h1>
              <p className="text-xs text-[var(--text-secondary)]">Kaliraj C. Portfolio CMS</p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Site</span>
          </Link>
        </div>

        {checking ? (
          <div className="mt-8 space-y-3">
            <div className="h-11 animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
            <div className="h-11 animate-pulse rounded-xl bg-[var(--bg-elevated)]" />
          </div>
        ) : statusIssue ? (
          <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm">
            <div className="flex items-center gap-2 font-medium text-amber-500">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>CMS Configuration Required</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{statusIssue}</p>
          </div>
        ) : needsSetup ? (
          <div className="mt-6 rounded-2xl border border-blue-500/30 bg-blue-500/10 p-5 text-sm">
            <p className="font-medium text-blue-400">Initial Admin Setup Required</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              No administrator account has been created yet. Complete the one-time setup to protect your CMS.
            </p>
            <Link
              href="/admin/setup"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500"
            >
              Create Admin Account
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Username or Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  id="admin-email"
                  type="text"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter username or email"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In to Dashboard"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
