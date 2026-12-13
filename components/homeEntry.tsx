"use client";

import dynamic from "next/dynamic";
import { LoadingScreen } from "@/components/chat/loadingScreen";
import { LandingPage } from "@/components/landingPage";

const HomeContent = dynamic(
  () => import("@/components/homeContent").then((module) => module.HomeContent),
  { loading: () => <LoadingScreen /> },
);

interface HomeEntryProps {
  currentYear: number;
  signedIn: boolean;
}

export function HomeEntry({ signedIn, currentYear }: HomeEntryProps) {
  return signedIn ? <HomeContent currentYear={currentYear} /> : <LandingPage currentYear={currentYear} />;
}
