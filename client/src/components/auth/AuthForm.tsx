import { useState } from "react";

import type { FormEvent } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLoader,
  FiLock,
  FiMoon,
  FiUser,
} from "react-icons/fi";

import { cn } from "@/utils/cn";

import { useAuth } from "@/hooks/useAuth";

import {
  getAuthRedirect,
} from "@/utils/authRedirect";

interface AuthFormProps {
  mode: "login" | "register";
  className?: string;
}

const inputClassName = cn(
  "w-full rounded-xl border border-white/10",
  "bg-[#111426] py-3 pl-11 pr-4",
  "text-sm text-slate-100",
  "placeholder:text-slate-500",
  "outline-none transition-colors",
  "focus:border-violet-400",
  "disabled:opacity-50",
);

export function AuthForm({
  mode,
  className,
}: AuthFormProps) {
  const { login, register } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const reduceMotion = useReducedMotion();

  const isRegister = mode === "register";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const registered =
    !isRegister &&
    location.state?.registered === true;

  const redirectTo = getAuthRedirect(
    location.state,
  );

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const normalizedUsername = username
      .trim()
      .toLowerCase();

    if (
      !/^[a-z0-9_]{3,40}$/.test(
        normalizedUsername,
      )
    ) {
      setError(
        "Username must contain 3–40 letters, numbers, or underscores.",
      );

      return;
    }

    if (
      password.length < (isRegister ? 15 : 1) ||
      password.length > 128
    ) {
      setError(
        isRegister
          ? "Password must contain 15–128 characters."
          : "Please enter a valid password.",
      );

      return;
    }

    if (
      isRegister &&
      password !== confirmPassword
    ) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const credentials = {
        username: normalizedUsername,
        password,
      };

      if (isRegister) {
        await register(credentials);

        navigate("/login", {
          replace: true,
          state: {
            registered: true,
            from: redirectTo,
          },
        });

        return;
      }

      await login(credentials);

      // GuestRoute akan mengalihkan pengguna
      // ketika status berubah menjadi authenticated.
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.section
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 16,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{ duration: 0.4 }}
      className={cn(
        "w-full max-w-md",
        "rounded-3xl border border-violet-400/15",
        "bg-[#1B1E32] p-6 shadow-2xl sm:p-8",
        className,
      )}
    >
      <Link
        to="/"
        className={cn(
          "mb-6 inline-flex items-center gap-2",
          "text-xs text-slate-400",
          "hover:text-violet-300",
        )}
      >
        <FiArrowLeft />
        Back to home
      </Link>

      <header className="mb-8 text-center">
        <div
          className={cn(
            "mx-auto mb-4 flex size-16",
            "items-center justify-center",
            "rounded-2xl bg-violet-400/10",
            "text-amber-200",
          )}
        >
          <FiMoon size={30} />
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-violet-100">
          {isRegister
            ? "Find your place."
            : "Welcome back."}
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          {isRegister
            ? "Create a little space for yourself."
            : "The night is still yours."}
        </p>
      </header>

      {registered && (
        <div
          role="status"
          className={cn(
            "mb-5 flex items-start gap-2",
            "rounded-xl border border-emerald-400/20",
            "bg-emerald-400/10 p-3",
            "text-sm text-emerald-300",
          )}
        >
          <FiCheckCircle className="mt-0.5 shrink-0" />

          Account created successfully.
          You can now sign in.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div className="space-y-2">
          <label
            htmlFor="auth-username"
            className="block text-sm font-medium text-slate-300"
          >
            Username
          </label>

          <div className="relative">
            <FiUser
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              id="auth-username"
              type="text"
              value={username}
              onChange={(event) =>
                setUsername(event.target.value)
              }
              autoComplete="username"
              placeholder="midnight_soul"
              maxLength={40}
              required
              spellCheck={false}
              disabled={loading}
              className={inputClassName}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="auth-password"
            className="block text-sm font-medium text-slate-300"
          >
            Password
          </label>

          <div className="relative">
            <FiLock
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              id="auth-password"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              autoComplete={
                isRegister
                  ? "new-password"
                  : "current-password"
              }
              placeholder="Enter your password"
              minLength={isRegister ? 15 : 1}
              maxLength={128}
              required
              disabled={loading}
              className={cn(
                inputClassName,
                "pr-12",
              )}
            />

            <button
              type="button"
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
              onClick={() =>
                setShowPassword(
                  (current) => !current,
                )
              }
              className={cn(
                "absolute right-4 top-1/2",
                "-translate-y-1/2",
                "text-slate-500 hover:text-violet-300",
              )}
            >
              {showPassword ? (
                <FiEyeOff />
              ) : (
                <FiEye />
              )}
            </button>
          </div>

          {isRegister && (
            <p className="text-xs text-slate-400">
              Use at least 15 characters.
            </p>
          )}
        </div>

        {isRegister && (
          <div className="space-y-2">
            <label
              htmlFor="auth-confirm-password"
              className="block text-sm font-medium text-slate-300"
            >
              Confirm password
            </label>

            <div className="relative">
              <FiLock
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="auth-confirm-password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(
                    event.target.value,
                  )
                }
                autoComplete="new-password"
                placeholder="Repeat your password"
                minLength={15}
                maxLength={128}
                required
                disabled={loading}
                className={inputClassName}
              />
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className={cn(
              "rounded-xl border border-rose-400/20",
              "bg-rose-400/10 p-3",
              "text-sm text-rose-300",
            )}
          >
            {error}
          </div>
        )}

        <motion.button
          type="submit"
          disabled={loading}
          whileTap={
            loading || reduceMotion
              ? undefined
              : { scale: 0.98 }
          }
          className={cn(
            "flex w-full items-center",
            "justify-center gap-2 rounded-xl",
            "bg-violet-300 px-4 py-3",
            "font-semibold text-slate-950",
            "transition-colors hover:bg-violet-200",
            "disabled:cursor-not-allowed",
            "disabled:opacity-50",
          )}
        >
          {loading ? (
            <FiLoader className="motion-safe:animate-spin" />
          ) : (
            <FiArrowRight />
          )}

          {loading
            ? "Please wait..."
            : isRegister
              ? "Create my account"
              : "Enter the night"}
        </motion.button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        {isRegister
          ? "Already have an account? "
          : "New here? "}

        <Link
          to={
            isRegister
              ? "/login"
              : "/register"
          }
          state={{ from: redirectTo }}
          className={cn(
            "font-medium text-violet-300",
            "hover:text-violet-200",
            "hover:underline",
          )}
        >
          {isRegister
            ? "Sign in"
            : "Create an account"}
        </Link>
      </p>
    </motion.section>
  );
}