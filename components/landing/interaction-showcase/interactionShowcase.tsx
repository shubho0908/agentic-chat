"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Pause, Play, RotateCcw } from "lucide-react";
import { ChatMessage } from "@/components/chat/chatMessage";
import { newsreader } from "@/components/landing/fonts";
import { approval, approved, chapters, denied, prompt } from "./releaseReview";
import styles from "./tour.module.css";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(update: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function ChapterTrack({ index, frame, onAdvance }: {
  index: number;
  frame: number | null;
  onAdvance: () => void;
}) {
  return (
    <span className={styles.track} aria-hidden="true">
      {chapters[index].frames.map(({ duration }, step) => (
        <span key={step} style={{ flexGrow: duration }}>
          {step === frame ? (
            <span className={styles.progress} style={{ animationDuration: `${duration}ms` }} onAnimationEnd={onAdvance} />
          ) : frame !== null && step < frame && <span className="block h-full bg-current" />}
        </span>
      ))}
    </span>
  );
}

interface TranscriptProps {
  chapter: number;
  frame: number;
  reduced: boolean;
  decision: boolean | null;
  onDecision: (approved: boolean) => void;
  onInspect: () => void;
}

function Transcript({ chapter, frame, reduced, decision, onDecision, onInspect }: TranscriptProps) {
  const transcript = useRef<HTMLDivElement>(null);
  const { frames, snapshot } = chapters[chapter];
  const reviewing = frames.length === 0;
  const message = reduced || reviewing ? snapshot : frames[frame].message;

  useEffect(() => {
    const pane = transcript.current;
    if (!pane) return;
    pane.scrollTo({
      top: frame || chapter ? pane.scrollHeight : 0,
      behavior: reduced ? "instant" : "smooth",
    });
  }, [chapter, frame, decision, reduced]);

  function pauseForInspection(event: React.SyntheticEvent) {
    if (!reviewing && event.target instanceof Element && event.target.closest("button")) onInspect();
  }

  return (
    <div
      ref={transcript}
      className={styles.transcript}
      onClickCapture={pauseForInspection}
      onKeyDownCapture={(event) => {
        if (event.key === "Enter" || event.key === " ") pauseForInspection(event);
      }}
    >
      <ChatMessage message={prompt} isSharePage />
      <ChatMessage message={message} isSharePage />
      {reviewing && (
        <ChatMessage
          isSharePage
          message={decision === null ? approval : decision ? approved : denied}
          onHumanInTheLoopDecision={onDecision}
        />
      )}
    </div>
  );
}

export function InteractionShowcase() {
  const reduced = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(motionQuery).matches,
    () => true,
  );
  const [chapter, setChapter] = useState(0);
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const [decision, setDecision] = useState<boolean | null>(null);
  const { frames } = chapters[chapter];
  const reviewing = frames.length === 0;
  const Control = reviewing ? RotateCcw : paused ? Play : Pause;
  const controlLabel = reviewing ? "Replay demo" : paused ? "Resume demo" : "Pause demo";

  function jump(index: number) {
    setPaused(false);
    setDecision(null);
    setChapter(index);
    setFrame(0);
  }

  function advance() {
    if (frame + 1 < frames.length) setFrame((current) => current + 1);
    else jump(chapter + 1);
  }

  return (
    <div className={styles.tour} data-paused={paused}>
      <Transcript
        chapter={chapter}
        frame={frame}
        reduced={reduced}
        decision={decision}
        onDecision={setDecision}
        onInspect={() => setPaused(true)}
      />
      <div className={styles.guide}>
        <h3 className={`${newsreader.className} ${styles.title}`}>The v2.4 release review</h3>
        <fieldset aria-label="Demo playback" className={styles.controls}>
          {chapters.map(({ name, label, detail }, index) => (
            <button
              type="button"
              key={name}
              className={styles.chapter}
              aria-current={chapter === index ? "step" : undefined}
              onClick={() => jump(index)}
            >
              <span className={styles.number} aria-hidden="true">
                {index < chapter || decision !== null ? <Check size={14} /> : `0${index + 1}`}
              </span>
              <span className={styles.longLabel}>{label}</span>
              <span className={styles.shortLabel}>{name}</span>
              <span className={styles.detail}>{detail}</span>
              <ChapterTrack index={index} frame={index === chapter && !reduced ? frame : null} onAdvance={advance} />
            </button>
          ))}
          {(!reduced || reviewing) && (
            <button
              type="button"
              className={styles.playback}
              aria-label={controlLabel}
              onClick={() => reviewing ? jump(0) : setPaused((current) => !current)}
            >
              <Control size={15} fill={reviewing ? "none" : "currentColor"} />
              <span className={styles.longLabel}>{controlLabel}</span>
            </button>
          )}
        </fieldset>
        <output className={styles.hint}>
          {decision !== null ? "Demo complete. No real message was sent." : reviewing
            ? "Try either choice. Nothing goes to Slack."
            : "Sample data. Open a tool call for details."}
        </output>
      </div>
    </div>
  );
}
