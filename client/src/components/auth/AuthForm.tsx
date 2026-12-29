import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useState, type FormEvent } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router";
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
  "ui-field",
  "pl-11 pr-4",
);

export function AuthForm({
  mode,
  className,
}: AuthFormProps) {
  const { t: tr, label: localize } = useTranslation();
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

} catch (error) {
      setError(
        error instanceof Error
          ? feedbackKey(error)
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
        "ui-panel w-full max-w-md",
        "rounded-3xl p-6 shadow-2xl sm:p-8",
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
        {tr("Back to home")}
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

        <h1 className="font-pixel text-3xl text-warm-light sm:text-4xl">
          {isRegister
            ? tr("Find your place.")
            : tr("Welcome back.")}
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          {isRegister
            ? tr("Create a little space for yourself.")
            : tr("The night is still yours.")}
        </p>
      </header>

      {registered && (
        <div
          role="status"
          className="ui-feedback ui-feedback-success mb-5"
        >
          <FiCheckCircle className="mt-0.5 shrink-0" />

          {tr("Account created successfully. You can now sign in.")}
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
            {tr("Username")}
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
            {tr("Password")}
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
              placeholder={tr("Enter your password")}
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
                  ? tr("Hide password")
                  : tr("Show password")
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
              {tr("Use at least 15 characters.")}
            </p>
          )}
        </div>

        {isRegister && (
          <div className="space-y-2">
            <label
              htmlFor="auth-confirm-password"
              className="block text-sm font-medium text-slate-300"
            >
              {tr("Confirm password")}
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
                placeholder={tr("Repeat your password")}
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
            className="ui-feedback ui-feedback-error"
          >
            {localize(error)}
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
          className="ui-button ui-button-primary w-full"
        >
          {loading ? (
            <FiLoader className="motion-safe:animate-spin" />
          ) : (
            <FiArrowRight />
          )}

          {loading
            ? tr("Please wait...")
            : isRegister
              ? tr("Create my account")
              : tr("Enter the night")}
        </motion.button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        {isRegister
          ? tr("Already have an account?") + " "
          : tr("New here?") + " "}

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
            ? tr("Sign in")
            : tr("Create an account")}
        </Link>
      </p>
    </motion.section>
  );
}