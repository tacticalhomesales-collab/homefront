/** Expired-listing seller emails land on /consultation?offer=seller&utm_campaign=seller_expired. */
export const SELLER_EXPIRED_CAMPAIGN = "seller_expired";

export function isSellerExpiredCampaign(value: unknown): boolean {
	const raw = Array.isArray(value) ? value[0] : value;
	return raw === SELLER_EXPIRED_CAMPAIGN;
}
