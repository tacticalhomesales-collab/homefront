import AgentView, { agentMetadata } from "@/components/site/AgentView";

export const metadata = agentMetadata("leo");

export default function LeoPage() {
	return <AgentView id="leo" />;
}
