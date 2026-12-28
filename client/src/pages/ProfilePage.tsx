import { useEffect, useState, type FormEvent } from "react";

import { motion, useReducedMotion } from "motion/react";
import { FiArrowLeft, FiCheck, FiLoader, FiSave } from "react-icons/fi";
import { Link } from "react-router";
import { cn } from "@/utils/cn";
import type { AuthUser } from "@/types/auth";
import { AVATAR_IDS, getAvatar, type AvatarId } from "@/constants/avatars";
import { profileService } from "@/services/profile.service";
import { PixelAvatar } from "@/components/profile/PixelAvatar";
import { AvatarSelector } from "@/components/profile/AvatarSelector";

import { useAuth } from "@/hooks/useAuth";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { ApiRequestError } from "@/services/api";

function normalizeAvatar(value: string | null): AvatarId | null {
  return AVATAR_IDS.find((id) => id === value) ?? null;
}

export default function ProfilePage() {
  const reduceMotion = useReducedMotion();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState<AvatarId | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loadVersion, setLoadVersion] = useState(0);
  const { updateUser, refreshSession } = useAuth();

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);
      setError("");

      try {
        const result = await profileService.getProfile();

        if (!active) return;
        const currentUser = result.user;

        setUser(currentUser);
        setUsername(currentUser.username);
        setAvatar(normalizeAvatar(currentUser.avatar));
      } catch (caughtError: unknown) {
        if (!active) return;

        if (
          caughtError instanceof ApiRequestError &&
          caughtError.status === 401
        ) {
          void refreshSession();
          return;
        }

        setError(
          "Unable to load your profile. Make sure you are signed in and the server is available.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [loadVersion, refreshSession]);

  const normalizedUsername = username.trim().toLowerCase();

  const isValidUsername = /^[a-z0-9_]{3,40}$/.test(normalizedUsername);

  const hasChanges =
    user !== null &&
    (normalizedUsername !== user.username || avatar !== user.avatar);

  const canSave = isValidUsername && hasChanges && !saving;

  useNavigationGuard({
    dirty: hasChanges,
    busy: saving,
    message: "Your profile changes haven't been saved. Leave this page?",
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canSave) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const result = await profileService.updateProfile({
        username: normalizedUsername,
        avatar,
      });

      setUser(result.user);
      setUsername(result.user.username);
      setAvatar(normalizeAvatar(result.user.avatar));
      updateUser(result.user);

      setSuccess("Your profile has been saved.");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to save your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section
        className={cn(
          "flex min-h-[60vh] items-center",
          "justify-center text-violet-300",
        )}
      >
        <div role="status" className="flex items-center gap-3">
          <FiLoader className="motion-safe:animate-spin" />
          Loading your profile...
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-lg py-20">
        <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h1 className="text-xl font-semibold text-slate-100">
            Profile unavailable
          </h1>

          <p role="alert" className="text-sm text-slate-400">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setLoadVersion((value) => value + 1)}
            className={cn(
              "rounded-xl bg-violet-300 px-4 py-2",
              "font-medium text-slate-950",
              "transition-colors hover:bg-violet-200",
            )}
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto min-w-0 max-w-3xl space-y-6"
    >
      <Link
        to="/world"
        className={cn(
          "mb-8 inline-flex items-center gap-2",
          "text-sm text-slate-400",
          "hover:text-violet-300",
        )}
      >
        <FiArrowLeft />
        Back to the world
      </Link>

      <header className="mb-8">
        <h1 className="page-title">
          Your little corner
        </h1>

        <p className="mt-2 text-sm text-slate-400 sm:text-base">
          Make this identity your own.
        </p>
      </header>

      <section
        className={cn(
          "mb-6 flex flex-wrap items-center gap-5",
          "rounded-3xl border border-violet-400/15",
          "bg-[#1B1E32] p-6",
        )}
      >
        <PixelAvatar
          avatarId={avatar}
          size="xl"
          className="ring-4 ring-violet-400/10"
        />

        <div className="min-w-0 flex-1">
          <h2 className="break-all text-xl font-semibold text-slate-100">
            {username.trim() || "Your username"}
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {getAvatar(avatar).description}
          </p>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className={cn(
          "space-y-6 rounded-3xl",
          "border border-white/10",
          "bg-[#1B1E32] p-5 sm:p-8",
        )}
      >
        <section className="space-y-3">
          <h2 className="font-semibold text-slate-100">Your identity</h2>

          <label
            htmlFor="profile-username"
            className="block text-sm text-slate-300"
          >
            Username
          </label>

          <input
            id="profile-username"
            value={username}
            maxLength={40}
            autoComplete="username"
            spellCheck={false}
            disabled={saving}
            aria-invalid={!isValidUsername}
            aria-describedby="username-help"
            onChange={(event) => {
              setUsername(event.target.value);
              setSuccess("");
              setError("");
            }}
            className={cn(
              "w-full rounded-xl border",
              "bg-[#111426] px-4 py-3",
              "text-slate-100 outline-none",
              "transition-colors",
              "focus:border-violet-400",
              "disabled:opacity-50",
              isValidUsername ? "border-white/10" : "border-rose-400/60",
            )}
          />

          <p
            id="username-help"
            className={cn(
              "text-xs",
              isValidUsername ? "text-slate-400" : "text-rose-300",
            )}
          >
            Use 3–40 letters, numbers, or underscores.
          </p>
        </section>

        <div className="h-px bg-white/10" />

        <AvatarSelector
          value={avatar}
          disabled={saving}
          onChange={(value) => {
            setAvatar(value);
            setSuccess("");
            setError("");
          }}
        />

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-300"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-300"
          >
            <FiCheck />
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={!canSave}
          className={cn(
            "flex w-full items-center justify-center gap-2",
            "rounded-xl px-4 py-3",
            "font-semibold transition-colors",
            canSave
              ? "bg-violet-300 text-slate-950 hover:bg-violet-200"
              : "cursor-not-allowed bg-white/5 text-slate-500",
          )}
        >
          {saving ? (
            <FiLoader className="motion-safe:animate-spin" />
          ) : (
            <FiSave />
          )}

          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </motion.section>
  );
}
