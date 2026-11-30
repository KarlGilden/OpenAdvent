export interface AppConfig {
	port: number;
	adventMonth: number;
	adventTestDate: Date | undefined;
	host: string;
	databaseUrl: string;
	clientUrl: string;
	clerk: {
		publishableKey: string;
		secretKey: string;
	};
}
function requireValue(name: string): string {
	const value = process.env[name]?.trim();
	if (!value) {
		throw new Error(`Missing environment variable ${name}`);
	}
	return value;
}

export function loadConfig(): AppConfig {
	const port = Number(process.env.PORT ?? "3000");
	if (!Number.isInteger(port) || port < 1 || port > 65535) {
		throw new Error("PORT must be an integer between 1 and 65535");
	}
	const adventMonth = Number(process.env.ADVENT_MONTH ?? "12");
	if (!Number.isInteger(adventMonth) || adventMonth < 1 || adventMonth > 12) {
		throw new Error("ADVENT_MONTH must be an integer between 1 and 12");
	}
	const testDate = process.env.ADVENT_TEST_DATE?.trim();
	const adventTestDate = testDate
		? new Date(`${testDate}T00:00:00Z`)
		: undefined;
	if (
		testDate &&
		(!/^\d{4}-\d{2}-\d{2}$/.test(testDate) ||
			!adventTestDate ||
			!Number.isFinite(adventTestDate.getTime()) ||
			adventTestDate.toISOString().slice(0, 10) !== testDate ||
			adventTestDate.getUTCFullYear() === 0)
	) {
		throw new Error(
			"ADVENT_TEST_DATE must be a valid date in YYYY-MM-DD format",
		);
	}
	console.log("clientURL: ", process.env.CLIENT_URL);
	return {
		port,
		adventMonth,
		adventTestDate,
		clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
		host: process.env.HOST?.trim() || "127.0.0.1",
		databaseUrl: requireValue("DATABASE_URL"),
		clerk: {
			publishableKey: requireValue("CLERK_PUBLISHABLE_KEY"),
			secretKey: requireValue("CLERK_SECRET_KEY"),
		},
	};
}
