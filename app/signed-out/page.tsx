import { HomeEntry } from "@/components/homeEntry";
import { homeMetadata, homeStructuredData } from "@/components/seo/home";
import { JsonLd } from "@/components/seo/jsonLd";

// proxy.ts serves this at "/" to visitors without a session cookie, so the
// landing page comes from the cache. Refreshed daily for the footer year.
export const revalidate = 86400;
export const metadata = homeMetadata;

export default function SignedOutHome() {
  return (
    <>
      <JsonLd data={homeStructuredData} />
      <HomeEntry signedIn={false} currentYear={new Date().getFullYear()} />
    </>
  );
}
