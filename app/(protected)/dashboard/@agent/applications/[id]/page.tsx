import { AgentApplication } from "@/components/modules/dashboard/agent/application";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AgentApplicationPage({ params }: Readonly<PageProps>) {
  const { id } = await params;
  return <AgentApplication applicationId={id} />;
}