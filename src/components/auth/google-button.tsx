"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient, authErrorMessage } from "@/lib/auth-client";

/** "Continue with Google" and the "or" line below it. */
export function GoogleButton({ redirect }: { redirect: string }) {
  const [isPending, setIsPending] = useState(false);

  async function handleClick() {
    setIsPending(true);
    // On success the browser leaves for Google, so there's nothing more to do here
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: redirect,
      errorCallbackURL: "/login",
    });
    if (error) {
      setIsPending(false);
      toast.error(authErrorMessage(error));
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-12 w-full text-base"
        disabled={isPending}
        onClick={handleClick}
      >
        <svg viewBox="0 0 24 24" className="size-4.5" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3a7.2 7.2 0 0 1-10.73-3.78h-4v3.1A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.33 14.31a7.2 7.2 0 0 1 0-4.62v-3.1h-4a12 12 0 0 0 0 10.82l4-3.1Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.77c1.76 0 3.35.61 4.6 1.8l3.43-3.43A11.97 11.97 0 0 0 1.33 6.6l4 3.1A7.18 7.18 0 0 1 12 4.77Z"
          />
        </svg>
        {isPending ? "Opening Google…" : "Continue with Google"}
      </Button>
      <p className="my-6 flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        or use your email
      </p>
    </>
  );
}
