import AgentView, { agentMetadata } from "@/components/site/AgentView";

export const metadata = agentMetadata("levi");

export default function LeviPage() {
	return <AgentView id="levi" />;
}
