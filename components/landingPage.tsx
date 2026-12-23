"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Play, Plus } from "lucide-react";
import { AuthModal } from "@/components/authModal";
import {
  GitHubIcon,
  GmailIcon,
  GoogleDriveIcon,
  LinearIcon,
  NotionIcon,
  SlackIcon,
} from "@/components/chat/connectorIcons";
import { dmSans, newsreader } from "@/components/landing/fonts";
import { Landscape, Wordmark } from "@/components/landing/landscape";
import { releaseNote } from "@/components/landing/releaseNote";
import styles from "@/components/landing/landscape.module.css";
import { LegalLinks } from "@/components/legalLinks";
import Logo from "@/components/logo";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { siteConfig } from "@/lib/seo";

const display = `${newsreader.className} font-normal tracking-[-0.04em]`;

const integrations = [
  { name: "Gmail", Icon: GmailIcon },
  { name: "Slack", Icon: SlackIcon },
  { name: "Drive", Icon: GoogleDriveIcon },
  { name: "GitHub", Icon: GitHubIcon },
  { name: "Notion", Icon: NotionIcon },
  { name: "Linear", Icon: LinearIcon },
];

const questions = [
  {
    question: "What do I need to get started?",
    answer: "Sign in with Google and add your OpenAI API key. OpenAI bills usage to your own account. You can replace or remove your key later.",
  },
  {
    question: "How does deep research work?",
    answer: "Agents break your question into smaller searches, investigate them in parallel and compare their findings. The report links back to the sources so you can check the evidence.",
  },
  {
    question: "Which files can I bring into a chat?",
    answer: "Attach up to five files per message, including PDFs, Word documents, spreadsheets, CSVs, text files and images. Ask about a single passage or compare several files.",
  },
  {
    question: "Do I have to connect my apps?",
    answer: "No. You can search the web, read files and chat without connecting any apps. Connect individual accounts when you want agents to work with them.",
  },
];

function demoSource() {
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  const compact = window.matchMedia("(max-width: 700px)").matches
    || connection?.saveData
    || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");
  return compact ? "/landing/demo-small.mp4" : "/landing/demo.mp4";
}

function Demo({ inline = false }: { inline?: boolean }) {
  const player = useRef<HTMLVideoElement | null>(null);
  const [paused, setPaused] = useState(true);
  const [failed, setFailed] = useState(false);

  const play = useCallback((video: HTMLVideoElement) => {
    video.play().catch((error) => {
      if (error.name !== "NotAllowedError") throw error;
      video.muted = true;
      return video.play();
    }).catch((error) => {
      if (error.name !== "AbortError" && player.current === video) setFailed(true);
    });
  }, []);

  // Keep the same media element so opening the dialog reuses buffered bytes.
  const prepare = useCallback(() => {
    if (player.current) return player.current;
    const video = document.createElement("video");
    video.className = "pointer-events-none block w-full";
    video.loop = true;
    video.playsInline = true;
    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;
    video.preload = "metadata";
    video.poster = "/landing/demo.jpg";
    video.src = demoSource();
    player.current = video;
    return video;
  }, []);

  const mountPlayer = useCallback((container: HTMLSpanElement | null) => {
    if (!container) return;
    const video = prepare();
    video.onplay = () => setPaused(false);
    video.onpause = () => setPaused(true);
    video.onerror = () => setFailed(true);
    container.append(video);
    if (video.error) video.load();
    play(video);
    return () => {
      video.pause();
      video.remove();
      player.current = null;
    };
  }, [play, prepare]);

  function togglePlayback() {
    const video = player.current;
    if (!video) return;
    if (failed || video.error) {
      setFailed(false);
      video.load();
    }
    if (video.paused) play(video);
    else video.pause();
  }

  return (
    <Dialog onOpenChange={(open) => {
      if (open) setFailed(false);
      else player.current?.pause();
    }}>
      <DialogTrigger
        className={inline ? styles.demoLink : styles.secondary}
        onPointerEnter={prepare}
        onPointerDown={prepare}
        onFocus={prepare}
      >
        <Play aria-hidden="true" size={15} fill="currentColor" />
        {inline ? "Walk through the release" : "Watch demo"}
      </DialogTrigger>
      <DialogContent
        variant="bare"
        aria-describedby={undefined}
        className={`${dmSans.className} ${styles.page} ${styles.demo} w-[min(96vw,63rem,calc(160dvh-8rem))] max-w-none overflow-hidden rounded-2xl shadow-2xl sm:rounded-3xl`}
      >
        <DialogTitle className="flex min-h-16 shrink-0 items-center gap-2.5 border-b border-border px-4 pr-14 text-base tracking-tight sm:min-h-[4.25rem] sm:px-7">
          <span aria-hidden="true"><Logo size={26} /></span>
          Agentic Chat
          <span className="ml-1 border-l border-border pl-3 text-xs font-normal text-muted-foreground sm:text-sm">Demo</span>
        </DialogTitle>
        <button
          type="button"
          aria-label={failed ? "Retry demo" : paused ? "Play demo" : "Pause demo"}
          className="relative block aspect-video w-full cursor-pointer bg-slate-950"
          onClick={togglePlayback}
        >
          <span ref={mountPlayer} className="block" />
          {failed && (
            <span role="alert" className="absolute inset-0 grid place-items-center bg-slate-950/80 text-white">
              Video unavailable. Tap to retry.
            </span>
          )}
        </button>
      </DialogContent>
    </Dialog>
  );
}

interface LandingPageProps {
  currentYear: number;
}

export function LandingPage({ currentYear }: LandingPageProps) {
  const start = (
    <AuthModal>
      <button type="button" className={styles.primary}>
        Start chatting <ArrowRight size={18} aria-hidden="true" />
      </button>
    </AuthModal>
  );

  return (
    <div className={`${dmSans.className} ${styles.page}`}>
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-[5%] py-4 text-[15px] font-medium sm:py-6">
        <Wordmark />
        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 gap-9 lg:flex">
          <a className="py-3 underline-offset-4 hover:underline" href="#capabilities">How it works</a>
          <a className="py-3 underline-offset-4 hover:underline" href="#integrations">Integrations</a>
          <a className="py-3 underline-offset-4 hover:underline" href="#faq">FAQ</a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-7">
          <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer" className="flex min-h-11 min-w-11 items-center justify-center gap-2 underline-offset-4 hover:underline" aria-label="GitHub">
            <GitHubIcon className="size-5" aria-hidden="true" />
            <span className="hidden sm:inline">GitHub</span>
            <ArrowUpRight aria-hidden="true" size={14} className="-ml-1 hidden sm:inline" />
          </a>
          <AuthModal>
            <button type="button" className="min-h-11 rounded-full border border-current/30 px-4 transition-colors hover:bg-white/40 sm:px-6">
              Sign in
            </button>
          </AuthModal>
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="landing-title">
          <Landscape />
          <div className={styles.intro}>
            <h1 id="landing-title" className={`${display} ${styles.title}`}>Agentic Chat</h1>
            <p className="max-w-[28em] text-balance text-[clamp(1.05rem,1.55vw,1.375rem)] leading-[1.45] tracking-[-0.025em] text-[#263d56]">
              AI agents that search the web, read your files, and work across your apps in one conversation.
            </p>
            <div className={styles.actions}>
              {start}
              <Demo />
            </div>
          </div>
          <a href="#capabilities" className="group absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 py-2 text-sm font-medium text-white">
            Explore
            <ArrowDown size={18} aria-hidden="true" className="transition-transform group-hover:translate-y-1" />
          </a>
        </section>

        <div className="mx-auto max-w-6xl px-6 sm:px-12">
          <section id="capabilities" className="grid items-center gap-10 py-16 md:grid-cols-[0.9fr_1.1fr] md:gap-12 md:py-24 lg:gap-20 lg:py-28">
            <div>
              <p className="mb-5 text-sm font-semibold text-[#36577a]">How it works</p>
              <h2 className={`${display} max-w-[11ch] text-[clamp(2.8rem,5vw,4.5rem)] leading-[1.02]`}>
                What actually shipped?
              </h2>
              <p className="mt-5 max-w-[36ch] text-[1.0625rem] leading-relaxed text-[#40556b]">
                Linear says single sign-on is done. The pull request is still open. Agentic Chat checks both against your release plan and drafts a Slack update for you to review.
              </p>
              <Demo inline />
            </div>
            <figure className={styles.release}>
              <figcaption className="flex items-center gap-2.5 pb-5 text-lg font-semibold tracking-tight">
                <GoogleDriveIcon className="size-5" aria-hidden="true" /> v2.4 release plan
              </figcaption>
              <dl className="divide-y divide-[#dfe5eb] border-y border-[#dfe5eb] text-sm sm:text-[15px]">
                <div className="flex items-center justify-between gap-3 py-4">
                  <dt className="flex items-center gap-2.5"><LinearIcon className="size-5" aria-hidden="true" /> APP-81 &middot; Single sign-on</dt>
                  <dd className="font-medium text-[#246551]">Done</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-4">
                  <dt className="flex items-center gap-2.5"><GitHubIcon className="size-5" aria-hidden="true" /> PR #496 &middot; Single sign-on</dt>
                  <dd className="font-medium text-[#96500e]">Open</dd>
                </div>
              </dl>
              <div className="mt-6 flex gap-3">
                <SlackIcon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">#releases <span className="ml-2 text-sm font-normal text-muted-foreground">Draft</span></p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#40556b]">{releaseNote}</p>
                </div>
              </div>
            </figure>
          </section>

          <section id="integrations" className="border-y border-current/15 py-14 text-center sm:py-20">
            <h2 className={`${display} text-4xl sm:text-5xl`}>Connect your tools</h2>
            <ul className="mt-10 grid grid-cols-3 gap-y-8 sm:flex sm:justify-evenly">
              {integrations.map(({ Icon, name }) => (
                <li key={name} className="flex flex-col items-center gap-2 font-medium lg:flex-row lg:gap-3 lg:text-xl">
                  <Icon className="size-7" aria-hidden="true" /> {name}
                </li>
              ))}
            </ul>
          </section>

          <section id="faq" className="grid gap-8 py-20 md:grid-cols-[2fr_3fr] lg:py-28">
            <h2 className={`${display} text-5xl sm:text-6xl`}>FAQ</h2>
            <div>
              {questions.map(({ question, answer }) => (
                <details key={question} className="group border-b border-current/15">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
                    {question}
                    <Plus aria-hidden="true" className="size-5 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="pb-6 pr-6 leading-relaxed text-muted-foreground">{answer}</p>
                </details>
              ))}
              <div className="mt-10">{start}</div>
            </div>
          </section>
        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-current/15 px-[5%] py-7 text-sm">
        <span>&copy; {currentYear} Agentic Chat</span>
        <LegalLinks className="[&_a]:py-3" />
      </footer>
    </div>
  );
}
