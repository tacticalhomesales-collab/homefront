import { Suspense } from "react";
import FlowShell from "@/components/site/FlowShell";
import CheckScreen from "./CheckScreen";

export default function ProgramsCheckPage() {
	return (
		<Suspense fallback={<FlowShell />}>
			<CheckScreen />
		</Suspense>
	);
}
