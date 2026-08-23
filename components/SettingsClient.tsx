"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faEnvelope,
  faCheck,
  faRightFromBracket,
  faBook,
  faKey,
  faCamera,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import Avatar from "@/components/Avatar";
import CategoriesManager from "@/components/CategoriesManager";
import { createClient } from "@/lib/supabase/client";

type Props = {
  email: string;
  displayName: string;
  avatarUrl: string;
  createdAt: string;
};

const MAX_AVATAR_BYTES = 3 * 1024 * 1024; // 3MB

export default function SettingsClient({
  email,
  displayName,
  avatarUrl,
  createdAt,
}: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(displayName);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwSaving, setPwSaving] = useState(false);

  const [avatar, setAvatar] = useState(avatarUrl || "");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState<string | null>(null);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarMsg("Please choose an image file.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarMsg("Image must be under 3MB.");
      return;
    }

    setAvatarUploading(true);
    setAvatarMsg(null);

    try {
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("You must be signed in.");

      const ext = file.name.split(".").pop() || "png";
      const path = `${userData.user.id}/avatar.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, cacheControl: "3600" });
      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(path);
      // cache-bust so the new photo shows immediately instead of a stale cached one
      const freshUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`;

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: freshUrl },
      });
      if (updateError) throw updateError;

      setAvatar(freshUrl);
      setAvatarMsg("Profile photo updated.");
    } catch (err: any) {
      setAvatarMsg(err.message ?? "Failed to upload photo.");
    } finally {
      setAvatarUploading(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      data: { display_name: name },
    });
    setSaving(false);
    setSavedMsg(error ? error.message : "Profile updated.");
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPwMsg("Password must be at least 6 characters.");
      return;
    }
    setPwSaving(true);
    setPwMsg(null);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setPwSaving(false);
    setPwMsg(error ? error.message : "Password updated.");
    if (!error) setNewPassword("");
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <main className="flex-1 px-4 sm:px-6 py-6 pb-24 md:pb-6 min-w-0 max-w-2xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="font-display text-xl font-bold text-ink-900 dark:text-cream-100">
            Settings
          </h1>
          <p className="text-xs text-ink-300 dark:text-dark-textFaint">
            Manage your account
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white dark:bg-dark-surface rounded-xl3 p-6 shadow-soft mb-4"
        >
          <div className="flex items-center gap-4 mb-5">
            <div className="relative">
              <Avatar src={avatar} size={64} />
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => fileInputRef.current?.click()}
                disabled={avatarUploading}
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-gold-500 text-white flex items-center justify-center shadow-glow disabled:opacity-60"
                aria-label="Change profile photo"
              >
                <FontAwesomeIcon icon={faCamera} className="text-[11px]" />
              </motion.button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <div>
              <p className="font-semibold text-ink-900 dark:text-cream-100">
                {displayName || "No name set"}
              </p>
              <p className="text-xs text-ink-300 dark:text-dark-textFaint">
                Member since{" "}
                {new Date(createdAt).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </p>
              {avatarUploading && (
                <p className="text-[11px] text-gold-600 mt-1">Uploading...</p>
              )}
              {avatarMsg && !avatarUploading && (
                <p className="text-[11px] text-mint-500 mt-1">{avatarMsg}</p>
              )}
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                Email
              </label>
              <div className="relative mt-1">
                <FontAwesomeIcon
                  icon={faEnvelope}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300 dark:text-dark-textFaint text-sm"
                />
                <input
                  value={email}
                  disabled
                  className="w-full bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl pl-11 pr-4 py-2.5 text-sm text-ink-500 dark:text-dark-textMuted outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                Display name
              </label>
              <div className="relative mt-1">
                <FontAwesomeIcon
                  icon={faUser}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300 dark:text-dark-textFaint text-sm"
                />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl pl-11 pr-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>
            </div>

            {savedMsg && <p className="text-xs text-mint-500">{savedMsg}</p>}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-gold-500 hover:bg-gold-600 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-glow transition-colors"
            >
              <FontAwesomeIcon icon={faCheck} className="text-xs" />
              {saving ? "Saving..." : "Save Profile"}
            </motion.button>
          </form>
        </motion.div>
        <CategoriesManager />
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-dark-surface rounded-xl3 p-6 shadow-soft mb-4"
        >
          <h2 className="text-sm font-bold text-ink-900 dark:text-cream-100 mb-4">
            Change Password
          </h2>
          <form onSubmit={handleChangePassword} className="space-y-3">
            <div className="relative">
              <FontAwesomeIcon
                icon={faKey}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300 dark:text-dark-textFaint text-sm"
              />
              <input
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                type="password"
                minLength={6}
                placeholder="New password"
                className="w-full bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl pl-11 pr-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
              />
            </div>
            {pwMsg && <p className="text-xs text-mint-500">{pwMsg}</p>}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={pwSaving}
              className="flex items-center gap-2 bg-ink-900 hover:bg-ink-700 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
            >
              {pwSaving ? "Updating..." : "Update Password"}
            </motion.button>
          </form>
        </motion.div>
        <a
          href="/guide"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-white dark:bg-dark-surface text-ink-700 dark:text-cream-200 text-sm font-semibold py-3 px-4 rounded-xl shadow-soft mb-4"
        >
          <FontAwesomeIcon icon={faBook} className="text-gold-500" />
          Help &amp; User Guide
        </a>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 bg-white dark:bg-dark-surface text-coral-500 text-sm font-semibold py-3 rounded-xl shadow-soft"
        >
          <FontAwesomeIcon icon={faRightFromBracket} />
          Sign Out
        </motion.button>
      </main>

      <MobileNav />
    </div>
  );
}
