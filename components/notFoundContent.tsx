"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AuthModal } from "@/components/authModal";
import { dmSans, newsreader } from "@/components/landing/fonts";
import { Landscape, Wordmark } from "@/components/landing/landscape";
import styles from "@/components/landing/landscape.module.css";
import { useLayout } from "@/components/providers/layoutProvider";
import { useSession } from "@/lib/authClient";
import { appRoutes } from "@/lib/routes";
import moon from "@/public/landing/moon.avif";

export function NotFoundClient() {
  const { back } = useRouter();
  const { setShowSidebar } = useLayout();
  const { data: session, isPending } = useSession();

  useLayoutEffect(() => {
    setShowSidebar(false);
    return () => setShowSidebar(true);
  }, [setShowSidebar]);

  return (
    <main className={`${dmSans.className} ${styles.page} ${styles.hero} ${styles.night}`}>
      <Landscape night />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[5%] py-4 sm:py-6">
        <Wordmark />
        {!isPending && !session && (
          <AuthModal callbackURL={appRoutes.home}>
            <button type="button" className="min-h-11 rounded-full border border-white/40 px-5 text-[15px] font-medium hover:bg-white/10">
              Sign in
            </button>
          </AuthModal>
        )}
      </div>
      <div className={styles.intro}>
        <div aria-hidden="true" className={`${newsreader.className} flex items-center gap-[0.07em] text-[min(35vw,22svh)] leading-[0.75]`}>
          4<span className={styles.moon}><Image alt="" src={moon} fill sizes="min(22vw, 14svh)" unoptimized loading="eager" /></span>4
        </div>
        <h1 className="mt-6 text-2xl font-medium tracking-tight sm:text-3xl">
          <span className="sr-only">404: </span>Page not found
        </h1>
        <p className="mt-2 text-balance text-white/85 sm:text-lg">This page has moved or no longer exists.</p>
        <div className={styles.actions}>
          <Link href={appRoutes.home} prefetch={false} className={styles.primary}>
            {session ? "New chat" : "Back home"} <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <button type="button" onClick={back} className={styles.secondary}>
            <ArrowLeft size={17} aria-hidden="true" /> Go back
          </button>
        </div>
      </div>
    </main>
  );
}
