import { Suspense } from "react";
import FlowShell from "@/components/site/FlowShell";
import OfferScreen from "./OfferScreen";

export default function ProgramsOfferPage() {
	return (
		<Suspense fallback={<FlowShell />}>
			<OfferScreen />
		</Suspense>
	);
}
