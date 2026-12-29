const OWNER_TOKEN_KEY = "lf_anonymous_owner_token";

// This token identifies this browser anonymously. It is never displayed publicly.
export function getOwnerToken(): string {
  if (typeof window === "undefined") {
    throw new Error("Anonymous ownership is available in the browser only.");
  }

  let token = window.localStorage.getItem(OWNER_TOKEN_KEY);

  if (!token) {
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    token = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    window.localStorage.setItem(OWNER_TOKEN_KEY, token);
  }

  return token;
}
