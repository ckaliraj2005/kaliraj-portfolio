"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Trash2, Upload, UserCircle2 } from "lucide-react";
import type { PortfolioProfile } from "@/types/cms";
import { useToast } from "@/components/providers/ToastProvider";
import { FormActionButtons } from "./FormActionButtons";

interface ProfileSectionProps {
  onMutated: () => void;
  onPublishNow?: () => Promise<boolean>;
  registerBeforePublish?: (fn: (() => Promise<boolean>) | null) => void;
}

export function ProfileSection({ onMutated, onPublishNow, registerBeforePublish }: ProfileSectionProps) {
  const { toast } = useToast();
  const [profile, setProfile] = useState<PortfolioProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const savedSnapshotRef = useRef<string>("");
  const latestStateRef = useRef<PortfolioProfile | null>(null);
  const publishOnSubmitRef = useRef(false);
  latestStateRef.current = profile;

  async function loadProfile() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/profile");
      if (res.ok) {
        const loaded: PortfolioProfile = await res.json();
        setProfile(loaded);
        savedSnapshotRef.current = JSON.stringify(loaded);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  const persistProfileDraft = useCallback(
    async (quiet = false): Promise<boolean> => {
      const current = latestStateRef.current;
      if (!current) return false;
      setSaving(true);
      try {
        const res = await fetch("/api/admin/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: current.fullName,
            roleTitle: current.roleTitle,
            heroHeading: current.heroHeading,
            heroDescription: current.heroDescription,
            aboutIntro: current.aboutIntro,
            aboutDescription: current.aboutDescription,
            careerObjectives: current.careerObjectives,
            technicalInterests: current.technicalInterests,
            developmentJourney: current.developmentJourney,
            educationSummary: current.educationSummary,
            location: current.location,
            email: current.email,
            phone: current.phone,
            availabilityStatus: current.availabilityStatus,
            isAvailable: current.isAvailable,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast(data.error || "Failed to save profile.", "error");
          return false;
        }
        setProfile(data);
        savedSnapshotRef.current = JSON.stringify(data);
        onMutated();
        if (!quiet) {
          toast("Profile saved to draft. Click Publish Changes when ready to go live.", "success");
        }
        return true;
      } catch {
        toast("Network error while saving profile.", "error");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [onMutated, toast]
  );

  useEffect(() => {
    if (!registerBeforePublish) return;
    registerBeforePublish(async () => {
      const current = latestStateRef.current;
      if (!current || JSON.stringify(current) === savedSnapshotRef.current) {
        return true;
      }
      return persistProfileDraft(true);
    });
    return () => registerBeforePublish(null);
  }, [registerBeforePublish, persistProfileDraft]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const shouldPublish = publishOnSubmitRef.current;
    publishOnSubmitRef.current = false;
    if (shouldPublish && onPublishNow) {
      setPublishing(true);
      try {
        const ok = await persistProfileDraft(true);
        if (!ok) return;
        await onPublishNow();
      } finally {
        setPublishing(false);
      }
      return;
    }
    await persistProfileDraft(false);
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
      savedSnapshotRef.current = JSON.stringify(data);
      onMutated();
      toast("Profile photo updated in draft. Click Publish Changes or Save & Publish Live to go live.", "success");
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
        const updated = await res.json();
        setProfile(updated);
        savedSnapshotRef.current = JSON.stringify(updated);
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

      <FormActionButtons
        saving={saving}
        publishing={publishing}
        hasPublishAction={Boolean(onPublishNow)}
        onSelectPublishMode={(publish) => {
          publishOnSubmitRef.current = publish;
        }}
        draftLabel="Save Profile as Draft"
      />
    </form>
  );
}
