import { AgentApplication } from "@/components/modules/dashboard/agent/application";

interface PageProps {
  params: { id: string };
}

export default function AgentApplicationPage({ params }: Readonly<PageProps>) {
  const { id } = params;
  return <AgentApplication applicationId={id} />;
}