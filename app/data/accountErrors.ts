import type { UiKey } from "./uiText";

const messages: Record<string, UiKey> = {
  "auth/invalid-credential": "errorLogin",
  "auth/invalid-login-credentials": "errorLogin",
  "auth/wrong-password": "errorLogin",
  "auth/user-not-found": "errorLogin",
  "auth/invalid-email": "errorLogin",
  "auth/email-already-in-use": "errorInUse",
  "auth/weak-password": "errorWeak",
  "auth/password-does-not-meet-requirements": "errorWeak",
  "auth/too-many-requests": "errorMany",
  "auth/popup-closed-by-user": "errorPopup",
  "auth/cancelled-popup-request": "errorPopup",
  "auth/popup-blocked": "errorPopup",
  "auth/network-request-failed": "errorOffline",
  "auth/requires-recent-login": "errorRecent",
  unavailable: "errorOffline",
};

export function accountError(error: unknown): UiKey {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";
  return messages[code] ?? (navigator.onLine ? "errorOther" : "errorOffline");
}
