import ContactTiles from "./ContactTiles";
import LightFlow from "./LightFlow";

/** Light first paint for questionnaire pages while their client form loads. */
export default function FlowShell() {
	return (
		<LightFlow>
			<ContactTiles offer="general" className="mb-4 mt-0" />
		</LightFlow>
	);
}
