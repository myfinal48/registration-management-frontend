import { AgentApplication } from "@/components/modules/dashboard/agent/application";

interface PageProps {
  params: Promise<{ applicationId: string }>;
}

export default async function AgentApplicationPage({ params }: Readonly<PageProps>) {
    const { applicationId } = await params;
    return <AgentApplication applicationId={applicationId} />;
}