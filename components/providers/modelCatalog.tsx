import type { ReactNode } from "react";
import { headers } from "next/headers";
import { ModelCatalogProvider } from "@/components/providers/modelCatalogProvider";
import { getUserApiKey } from "@/lib/apiUtils";
import { auth } from "@/lib/auth";
import { ensureModelCatalog, getUnavailableModelIds } from "@/lib/modelCatalog";

export async function ModelCatalog({ children }: { children: ReactNode }) {
  // Outside any try: Next signals dynamic rendering by throwing from headers().
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders }).catch(() => null);
  const apiKey = session?.user ? await getUserApiKey(session.user.id).catch(() => null) : null;

  const models = await ensureModelCatalog(
    apiKey ? { getApiKey: async () => apiKey } : {},
  );
  const unavailableIds = apiKey ? await getUnavailableModelIds(apiKey, models) : [];

  return (
    <ModelCatalogProvider models={models} unavailableIds={unavailableIds}>
      {children}
    </ModelCatalogProvider>
  );
}
