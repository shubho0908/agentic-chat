import Link from "next/link";
import { ArrowUp, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { dmSans, newsreader } from "@/components/landing/fonts";
import { Wordmark } from "@/components/landing/landscape";
import styles from "@/components/landing/landscape.module.css";
import { appRoutes } from "@/lib/routes";

type LegalSection = {
  id: string;
  title: string;
  content: ReactNode;
};

interface LegalDocumentProps {
  current: "terms" | "privacy";
  title: string;
  subtitle: string;
  lastUpdated: string;
  contactEmail: string;
  sections: LegalSection[];
}

export function LegalDocument({
  current,
  title,
  subtitle,
  lastUpdated,
  contactEmail,
  sections,
}: LegalDocumentProps) {
  const contents = (
    <ol className="text-sm leading-5 text-muted-foreground">
      {sections.map(({ id, title }) => (
        <li key={id}>
          <a href={`#${id}`} className="block py-2 transition-colors hover:text-foreground hover:underline underline-offset-4">
            {title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div id="top" className={`${dmSans.className} ${styles.page} min-h-screen [--primary:#21568d]`}>
      <header className="flex items-center justify-between border-b border-current/10 px-[5%] py-4 sm:py-5">
        <Wordmark />
        <nav aria-label="Legal" className="flex gap-4 text-sm font-medium sm:gap-8">
          {(["terms", "privacy"] as const).map((route) => (
            <Link
              key={route}
              href={appRoutes[route]}
              aria-current={route === current ? "page" : undefined}
              className="py-3 text-muted-foreground underline-offset-8 hover:text-foreground aria-[current]:text-foreground aria-[current]:underline"
            >
              {route === "terms" ? "Terms" : "Privacy"}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-12 sm:px-10 sm:py-20 lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,42rem)_16rem] lg:justify-between lg:gap-16">
        <article className="min-w-0">
          <h1 className={`${newsreader.className} text-balance text-[clamp(2.8rem,5.7vw,4.25rem)] leading-[1.04] tracking-[-0.05em]`}>
            {title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-[#344963]">{subtitle}</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span>Last updated: {lastUpdated}</span>
            <a href={`mailto:${contactEmail}`} className="underline underline-offset-4 hover:text-foreground">{contactEmail}</a>
          </div>
          <details className="group mt-8 border-t border-current/15 lg:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between pt-5 font-medium [&::-webkit-details-marker]:hidden">
              On this page
              <ChevronDown size={18} aria-hidden="true" className="transition-transform group-open:rotate-180" />
            </summary>
            <nav aria-label="Sections" className="mt-3">{contents}</nav>
          </details>
          <div className="mt-8 space-y-10 border-t border-current/15 pt-9 sm:mt-10 sm:space-y-12 sm:pt-12">
            {sections.map(({ id, title, content }) => (
              <section key={id} id={id} className="scroll-mt-8">
                <h2 className="text-balance text-[1.35rem] leading-tight font-semibold tracking-tight sm:text-2xl">{title}</h2>
                <div className="mt-4 space-y-4 leading-7 text-[#344963] sm:text-[1.0625rem] sm:leading-[1.75] marker:text-[#7287a0]">
                  {content}
                </div>
              </section>
            ))}
          </div>
          <a href="#top" className="mt-10 inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:underline underline-offset-4">
            Back to top <ArrowUp size={16} aria-hidden="true" />
          </a>
        </article>
        <nav aria-label="Sections" className="sticky top-10 hidden max-h-[calc(100svh-5rem)] self-start overflow-y-auto p-2 lg:block">
          <p className="mb-3 text-sm font-semibold">On this page</p>
          {contents}
        </nav>
      </main>
    </div>
  );
}
