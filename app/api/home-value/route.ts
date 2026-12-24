import { after } from "next/server";
import { handleHomeValueRequest } from "@/lib/homeValueApi";
import { findHomeValueAddressLead, saveHomeValueAddress } from "@/lib/homeValueStore";
import { scheduleLeadAlert } from "@/lib/leadAlert";
import { scheduleEstimateFailedAlert } from "@/lib/estimateFailedAlert";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
	return handleHomeValueRequest(req, {
		findLead: findHomeValueAddressLead,
		saveLead: saveHomeValueAddress,
		scheduleAlert: (message) => scheduleLeadAlert(message, after),
		scheduleEstimateFailedAlert: (message) => scheduleEstimateFailedAlert(message, after),
	});
}
