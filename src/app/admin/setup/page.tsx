"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, Mail, ShieldPlus, User } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export default function AdminSetupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [fullName, setFullName] = useState("Kaliraj C.");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [setupToken, setSetupToken] = useState("");
  const [requiresToken, setRequiresToken] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/status")
      .then((r) => r.json())
      .then((data) => {
        if (data.hasAdmin) {
          router.replace("/admin/login");
          return;
        }
        setRequiresToken(Boolean(data.requiresSetupToken));
      })
      .catch(() => {});
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast("Passwords do not match.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, setupToken: setupToken || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Setup failed.", "error");
        return;
      }
      toast("Admin account created! Redirecting to dashboard...", "success");
      router.push("/admin");
      router.refresh();
    } catch {
      toast("Network error during setup.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-12 text-[var(--text-primary)]">
      <div className="ambient-glow pointer-events-none absolute inset-0" />
      <div className="surface-card relative z-10 w-full max-w-md rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/15 text-blue-500">
            <ShieldPlus className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Initial Admin Setup</h1>
            <p className="text-xs text-[var(--text-secondary)]">Create your secure CMS administrator account</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="setup-name" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-secondary)]" />
              <input
                id="setup-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="setup-email" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-secondary)]" />
              <input
                id="setup-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kaliraj@example.com"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="setup-password" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Password (min 8 characters)
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-secondary)]" />
              <input
                id="setup-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="setup-confirm" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-secondary)]" />
              <input
                id="setup-confirm"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {requiresToken && (
            <div>
              <label htmlFor="setup-token" className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                Setup Token (from ADMIN_SETUP_TOKEN env)
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  id="setup-token"
                  type="password"
                  required
                  value={setupToken}
                  onChange={(e) => setSetupToken(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-60"
          >
            {loading ? "Creating Admin..." : "Complete Setup"}
          </button>
        </form>
      </div>
    </main>
  );
}
