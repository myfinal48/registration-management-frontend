import { AgentApplication } from "@/components/modules/dashboard/agent/application";

export default function AgentApplicationPage({ params }: Readonly<{ params: { applicationId: string } }>) {
    return <AgentApplication applicationId={params.applicationId} />;
}