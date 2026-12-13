import { ChatPageClient } from "@/components/chat/chatPageClient";
import { ModelCatalog } from "@/components/providers/modelCatalog";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chat",
  description: "AI chat conversation",
};

export default async function ChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: conversationId } = await params;

  return (
    <ModelCatalog>
      <ChatPageClient conversationId={conversationId} />
    </ModelCatalog>
  );
}
