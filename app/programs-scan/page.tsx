import { Suspense } from "react";
import FlowShell from "@/components/site/FlowShell";
import ScanScreen from "./ScanScreen";

export default function ProgramsScanPage() {
	return (
		<Suspense fallback={<FlowShell />}>
			<ScanScreen />
		</Suspense>
	);
}
