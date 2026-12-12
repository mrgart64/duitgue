export function formatIDR(nominal: number): string {
	if (typeof nominal !== "number" || !Number.isFinite(nominal)) {
		return "Rp 0";
	}
	const formatted = new Intl.NumberFormat("id-ID", {
		maximumFractionDigits: 0
	}).format(nominal);
	return `Rp ${formatted}`;
}

export function formatUSD(nominal: number): string {
	if (typeof nominal !== "number" || !Number.isFinite(nominal)) {
		return "Rp 0";
	}
	const formatted = new Intl.NumberFormat("id-ID", {
		maximumFractionDigits: 0
	}).format(nominal);
	return `Rp ${formatted}`;
}
