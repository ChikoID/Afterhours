import { useTranslation } from "@/i18n/translation";
import { useEffect, useCallback } from "react";
import { useBlocker } from "react-router";

const SIGNOUT_EVENT = "afterhours:before-signout";

interface NavigationGuardOptions {
  dirty: boolean;
  busy?: boolean;
  message?: string;
}

export function canRequestSignOut() {
  return window.dispatchEvent(
    new Event(SIGNOUT_EVENT, {
      cancelable: true,
    }),
  );
}

export function useNavigationGuard({
  dirty,
  busy = false,
  message = "You have unsaved changes. Leave without saving?",
}: NavigationGuardOptions) {
  const { t: tr, label: localize } = useTranslation();
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      (dirty || busy) &&
      (currentLocation.pathname !== nextLocation.pathname ||
        currentLocation.search !== nextLocation.search),
  );
  const confirmLeave = useCallback(() => {
    if (busy) {
      window.alert(tr("Please wait until the current operation is complete."));

      return false;
    }

    return !dirty || window.confirm(localize(message));
  }, [dirty, busy, message, localize, tr]);

  useEffect(() => {
    if (blocker.state !== "blocked") return;

    if (confirmLeave()) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker, confirmLeave]);

  useEffect(() => {
    if (!dirty && !busy) return;

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    function handleSignOut(event: Event) {
      if (!confirmLeave()) {
        event.preventDefault();
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    window.addEventListener(SIGNOUT_EVENT, handleSignOut);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);

      window.removeEventListener(SIGNOUT_EVENT, handleSignOut);
    };
  }, [dirty, busy, confirmLeave]);
}
