"use client";

import type { ReactNode } from "react";
import { setModelCatalog, type OpenAIModel } from "@/constants/openai-models";

interface ModelCatalogProviderProps {
  models: OpenAIModel[];
  unavailableIds: string[];
  children: ReactNode;
}

export function ModelCatalogProvider({ models, unavailableIds, children }: ModelCatalogProviderProps) {
  // Set during render so children read it on their first pass. The per-user
  // filter stays in the browser: the server's registry is shared by all requests.
  setModelCatalog(models, typeof window === "undefined" ? [] : unavailableIds);
  return children;
}
