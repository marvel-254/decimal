"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";

export function GoogleSignInButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  function handleSignIn() {
    setLoading(true);
    // Preview build: replace with Google OAuth + Neon session lookup.
    window.setTimeout(() => {
      router.push("/dashboard");
    }, 650);
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleSignIn}
        disabled={loading}
        aria-busy={loading}
        className="inline-flex h-14 w-full items-center justify-center gap-3 rounded-[20px] bg-white px-5 text-sm font-bold text-ink shadow-clay-button transition-all duration-200 hover:-translate-y-1 hover:shadow-clay-button-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 focus-visible:ring-offset-2 active:scale-[0.92] active:shadow-clay-pressed disabled:cursor-wait disabled:opacity-70"
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden />
        ) : (
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden fill="none">
            <path
              d="M21.8 12.2c0-.7-.06-1.4-.18-2.05H12v3.9h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.49Z"
              fill="currentColor"
            />
            <path
              d="M12 22c2.76 0 5.07-.9 6.76-2.45l-3.3-2.56c-.91.61-2.08.98-3.46.98-2.66 0-4.91-1.8-5.72-4.21H2.88v2.64A10.2 10.2 0 0 0 12 22Z"
              fill="currentColor"
              opacity="0.72"
            />
            <path
              d="M6.28 13.76a6.1 6.1 0 0 1 0-3.52V7.6H2.88a10.2 10.2 0 0 0 0 8.8l3.4-2.64Z"
              fill="currentColor"
              opacity="0.48"
            />
            <path
              d="M12 5.98c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.06 2.97 14.76 2 12 2a10.2 10.2 0 0 0-9.12 5.6l3.4 2.64C7.09 7.8 9.34 5.98 12 5.98Z"
              fill="currentColor"
              opacity="0.86"
            />
          </svg>
        )}
        {loading ? "Finding your school…" : "Continue with Google"}
      </button>
      <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-xs leading-5 text-muted">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
        Decimal uses Google to verify who you are. No separate password is required.
      </p>
    </div>
  );
}
