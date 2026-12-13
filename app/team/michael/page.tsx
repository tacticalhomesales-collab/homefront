import AgentView, { agentMetadata } from "@/components/site/AgentView";

export const metadata = agentMetadata("michael");

export default function MichaelPage() {
	return <AgentView id="michael" />;
}
