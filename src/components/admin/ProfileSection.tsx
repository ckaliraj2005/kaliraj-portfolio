"use client";

import React, { useEffect, useState } from "react";
import { Save, Trash2, Upload, UserCircle2 } from "lucide-react";
import type { PortfolioProfile } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";

export function ProfileSection({ onMutated }: { onMutated: () => void }) {
  const { toast } = useToast();
  const [profile, setProfile] = useState<PortfolioProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  async function loadProfile() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/profile");
      if (res.ok) {
        setProfile(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: profile.fullName,
          roleTitle: profile.roleTitle,
          heroHeading: profile.heroHeading,
          heroDescription: profile.heroDescription,
          aboutIntro: profile.aboutIntro,
          aboutDescription: profile.aboutDescription,
          careerObjectives: profile.careerObjectives,
          technicalInterests: profile.technicalInterests,
          developmentJourney: profile.developmentJourney,
          educationSummary: profile.educationSummary,
          location: profile.location,
          email: profile.email,
          phone: profile.phone,
          availabilityStatus: profile.availabilityStatus,
          isAvailable: profile.isAvailable,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to save profile.", "error");
        return;
      }
      setProfile(data);
      onMutated();
      toast("Profile saved to draft. Click Publish Changes when ready to go live.", "success");
    } catch {
      toast("Network error while saving profile.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/profile/photo", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Photo upload failed.", "error");
        return;
      }
      setProfile(data);
      onMutated();
      toast("Profile photo updated in draft.", "success");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  async function handleRemovePhoto() {
    setUploadingPhoto(true);
    try {
      const res = await fetch("/api/admin/profile/photo", { method: "DELETE" });
      if (res.ok) {
        setProfile(await res.json());
        onMutated();
        toast("Profile photo removed from draft.", "info");
      }
    } finally {
      setUploadingPhoto(false);
    }
  }

  if (loading || !profile) {
    return <div className="surface-card h-96 animate-pulse rounded-2xl" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Photo & Identity */}
      <div className="surface-card rounded-2xl p-6">
        <h2 className="text-base font-semibold">Profile Picture & Identity</h2>
        <div className="mt-5 flex flex-wrap items-center gap-5">
          {profile.profileImageUrl ? (
            <img
              src={profile.profileImageUrl}
              alt={profile.fullName}
              className="h-20 w-20 rounded-2xl border border-[var(--border-subtle)] object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
              <UserCircle2 className="h-10 w-10" />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium hover:border-blue-500/40">
              <Upload className="h-3.5 w-3.5 text-blue-500" />
              <span>{uploadingPhoto ? "Uploading..." : "Upload Photo"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                className="hidden"
              />
            </label>
            {profile.profileImageUrl && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                disabled={uploadingPhoto}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 px-3.5 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            )}
            <p className="text-xs text-[var(--text-secondary)]">PNG, JPG, or WEBP up to 5 MB.</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Full Name</label>
            <input
              type="text"
              required
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Professional Role</label>
            <input
              type="text"
              required
              value={profile.roleTitle}
              onChange={(e) => setProfile({ ...profile, roleTitle: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Location</label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Contact Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Education Highlight</label>
            <input
              type="text"
              value={profile.educationSummary}
              onChange={(e) => setProfile({ ...profile, educationSummary: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Availability Status</label>
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={profile.availabilityStatus}
                onChange={(e) => setProfile({ ...profile, availabilityStatus: e.target.value })}
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
              />
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={profile.isAvailable}
                  onChange={(e) => setProfile({ ...profile, isAvailable: e.target.checked })}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                Available
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Hero & About Copy */}
      <div className="surface-card space-y-4 rounded-2xl p-6">
        <h2 className="text-base font-semibold">Hero & About Me Content</h2>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Hero Heading</label>
          <input
            type="text"
            required
            value={profile.heroHeading}
            onChange={(e) => setProfile({ ...profile, heroHeading: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Hero Description</label>
          <textarea
            rows={2}
            required
            value={profile.heroDescription}
            onChange={(e) => setProfile({ ...profile, heroDescription: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">About Introduction</label>
          <textarea
            rows={2}
            value={profile.aboutIntro}
            onChange={(e) => setProfile({ ...profile, aboutIntro: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">About Description</label>
          <textarea
            rows={3}
            value={profile.aboutDescription}
            onChange={(e) => setProfile({ ...profile, aboutDescription: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Career Objectives</label>
            <textarea
              rows={3}
              value={profile.careerObjectives}
              onChange={(e) => setProfile({ ...profile, careerObjectives: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Technical Interests</label>
            <textarea
              rows={3}
              value={profile.technicalInterests}
              onChange={(e) => setProfile({ ...profile, technicalInterests: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">Development Journey</label>
          <textarea
            rows={3}
            value={profile.developmentJourney}
            onChange={(e) => setProfile({ ...profile, developmentJourney: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? "Saving Draft..." : "Save Profile as Draft"}</span>
        </button>
      </div>
    </form>
  );
}
