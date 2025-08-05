"use client"
import { useRouter } from "next/navigation";
interface AgentApplicationProps {
    applicationId: string;
}
export function AgentApplication({ applicationId }: Readonly<AgentApplicationProps>) {
    const router = useRouter();
    return <div> <button onClick={router.back} >Retour</button> AgentApplicationPage applicationId {applicationId}</div>;
}