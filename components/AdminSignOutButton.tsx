"use client";

import { useState } from "react";

export function AdminSignOutButton({ className }: { className?: string }) {
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);

    try {
      const response = await fetch("/api/admin/session", {
        method: "DELETE",
        credentials: "same-origin"
      });

      if (!response.ok) {
        setSigningOut(false);
        return;
      }

      window.location.assign("/sign-in");
    } catch {
      setSigningOut(false);
    }
  }

  return (
    <button
      className={className}
      disabled={signingOut}
      onClick={() => void signOut()}
      type="button"
    >
      {signingOut ? "Signing out…" : "Sign out"}
    </button>
  );
}
