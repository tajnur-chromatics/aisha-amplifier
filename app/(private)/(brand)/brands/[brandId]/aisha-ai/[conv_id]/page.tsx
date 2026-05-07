import ConversationContainer from "@/features/content-assistant/components/conversation-container";

interface ConversationPageProps {
  params: Promise<{
    conv_id: string;
  }>;
}

export default async function ConversationPage({ params }: ConversationPageProps) {
  const { conv_id } = await params;
  return <ConversationContainer convId={conv_id} />;
}
