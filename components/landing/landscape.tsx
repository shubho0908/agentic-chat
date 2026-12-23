import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import Logo from "@/components/logo";
import midnight from "@/public/landing/midnight.avif";
import midnightMobile from "@/public/landing/midnight-mobile.avif";
import summit from "@/public/landing/summit.avif";
import summitMobile from "@/public/landing/summit-mobile.avif";
import styles from "./landscape.module.css";

export function Wordmark() {
  return (
    <Link href="/" prefetch={false} className="inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold tracking-[-0.045em] sm:text-xl">
      <span aria-hidden="true"><Logo size={32} /></span>
      Agentic Chat
    </Link>
  );
}

const birds = [
  [12, 24, 0.56, -6],
  [39, 18, 1, 14],
  [57, 7, 0.7, -18],
  [73, 21, 0.95, -7],
  [94, 10, 0.69, 6],
  [68, 35, 0.56, 22],
  [110, 23, 0.46, -15],
];

function Flock({ distant = false }: { distant?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 44"
      className={`${styles.flock} ${distant ? styles.distant : ""}`}
      fill="currentColor"
    >
      {birds.map(([x, y, scale, angle], index) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
          <g style={{ "--offset": `${-index * 0.39}s` } as CSSProperties}>
            <path d="M0 1 Q-2 -2 -8 -2.5 Q-3 -3 0 -0.8 Q3 -3 8 -2.5 Q2 -2 0 1" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export function Landscape({ night = false }: { night?: boolean }) {
  return (
    <div className={styles.landscape}>
      {!night && (
        <>
          <link rel="preload" as="image" href={summitMobile.src} media="(max-aspect-ratio: 4/5)" fetchPriority="high" />
          <link rel="preload" as="image" href={summit.src} media="(aspect-ratio > 4/5)" fetchPriority="high" />
        </>
      )}
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcSet={night ? midnightMobile.src : summitMobile.src} />
        <Image
          src={night ? midnight : summit}
          alt=""
          fill
          sizes="100vw"
          unoptimized
          loading="eager"
          fetchPriority="high"
        />
      </picture>
      {!night && <><Flock /><Flock distant /></>}
    </div>
  );
}
