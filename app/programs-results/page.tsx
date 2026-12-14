import { Suspense } from "react";
import FlowShell from "@/components/site/FlowShell";
import ResultsScreen from "./ResultsScreen";

export default function ProgramsResultsPage() {
	return (
		<Suspense fallback={<FlowShell />}>
			<ResultsScreen />
		</Suspense>
	);
}
