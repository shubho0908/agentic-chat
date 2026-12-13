"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { dmSans, newsreader } from "@/components/landing/fonts";
import styles from "@/components/landing/landscape.module.css";
import Logo from "@/components/logo";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { signInWithGoogle } from "@/lib/authClient";
import { logger } from "@/lib/logger";
import summit from "@/public/landing/summit.avif";

interface AuthModalProps {
  children?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  callbackURL?: string;
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function GoogleSignIn({ callbackURL }: { callbackURL?: string }) {
  const [status, setStatus] = useState<"idle" | "pending" | "error">("idle");
  const pending = status === "pending";

  async function signIn() {
    setStatus("pending");
    try {
      const result = await signInWithGoogle(callbackURL || `${window.location.pathname}${window.location.search}`);
      if (result.error) throw result.error;
    } catch (error) {
      logger.error("Sign in error:", error);
      setStatus("error");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={signIn}
        disabled={pending}
        aria-busy={pending}
        className="flex min-h-13 w-full items-center justify-center gap-3 rounded-full border border-[#c8d1db] bg-white text-[15px] font-semibold shadow-xs transition-colors hover:border-[#8597ac] hover:bg-[#f2f7fd] active:bg-[#e3ecf7] disabled:cursor-wait"
      >
        {pending ? <LoaderCircle aria-hidden="true" className="size-5 motion-safe:animate-spin" /> : <GoogleMark />}
        {pending ? "Connecting to Google..." : "Continue with Google"}
      </button>
      {status === "error" && (
        <p role="alert" className="mt-3 text-sm text-red-800">Couldn’t sign in with Google. Please try again.</p>
      )}
    </>
  );
}

export function AuthModal({ children, open, onOpenChange, callbackURL }: AuthModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent
        variant="bare"
        className={`${dmSans.className} ${styles.page} ${styles.auth} w-[26rem] max-h-[92dvh] overflow-y-auto rounded-3xl text-center shadow-2xl`}
      >
        <div aria-hidden="true" className="relative h-[clamp(6rem,20svh,10rem)] overflow-hidden bg-[#d5e7f5]">
          <Image src={summit} alt="" fill sizes="min(26rem, 100vw)" unoptimized className="object-cover object-[center_80%]" />
        </div>
        <div className="relative -mt-8 px-5 pb-7 sm:px-9 sm:pb-9">
          <span aria-hidden="true" className="mx-auto mb-6 block w-fit rounded-[18px] bg-[#f8f9f8] p-1">
            <Logo size={56} />
          </span>
          <DialogTitle className={`${newsreader.className} text-[clamp(1.6rem,6.7vw,2rem)] font-normal tracking-[-0.045em]`}>
            Sign in to Agentic Chat
          </DialogTitle>
          <DialogDescription className="mx-auto mt-2 mb-6 max-w-[29ch] text-balance text-[15px] leading-6">
            Start a new conversation or pick up where you left off.
          </DialogDescription>
          <GoogleSignIn callbackURL={callbackURL} />
          <p className="mx-auto mt-6 max-w-[34ch] text-balance text-[13px] leading-5 text-muted-foreground">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="font-medium text-foreground underline underline-offset-2">Terms</Link> and{" "}
            <Link href="/privacy" className="font-medium text-foreground underline underline-offset-2">Privacy Policy</Link>.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
