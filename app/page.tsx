import { Suspense } from "react";
import RouteLoading from "@/components/chat/routeLoading";
import { headers } from "next/headers";
import { getSessionCookie } from "better-auth/cookies";
import { HomeEntry } from "@/components/homeEntry";
import { ModelCatalog } from "@/components/providers/modelCatalog";
import { JsonLd } from "@/components/seo/jsonLd";
import { auth } from "@/lib/auth";
import { homeMetadata, homeStructuredData } from "@/components/seo/home";

async function SessionHome({ currentYear, requestHeaders }: { currentYear: number; requestHeaders: Headers }) {
  const session = await auth.api.getSession({ headers: requestHeaders }).catch(() => null);
  if (!session?.user) return <HomeEntry signedIn={false} currentYear={currentYear} />;

  return (
    <ModelCatalog>
      <HomeEntry signedIn currentYear={currentYear} />
    </ModelCatalog>
  );
}

export const metadata = homeMetadata;

export default async function Home() {
  const currentYear = new Date().getFullYear();
  const requestHeaders = await headers();

  return (
    <>
      <JsonLd data={homeStructuredData} />
      {getSessionCookie(requestHeaders) ? (
        <Suspense fallback={<RouteLoading />}>
          <SessionHome currentYear={currentYear} requestHeaders={requestHeaders} />
        </Suspense>
      ) : (
        <HomeEntry signedIn={false} currentYear={currentYear} />
      )}
    </>
  );
}
