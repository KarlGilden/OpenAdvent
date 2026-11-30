import { clerkPlugin } from "@clerk/fastify";
import Fastify from "fastify";
import type { AdventRepository } from "../core/repositories/advent.repository.js";
import type { UserService } from "../core/services/user.service.js";
import { healthRoutes } from "./routes/health.route.js";
import { userRoutes } from "./routes/user.route.js";
import { adventRoutes } from "./routes/advent.route.js";
import { registerAuthHook } from "./hooks/auth.hook.js";
import { handleApiError } from "./error-handler.js";
import cors from "@fastify/cors";
import type { AppConfig } from "./config.js";

interface AppDependencies {
	clerk: { publishableKey: string; secretKey: string; jwtKey?: string };
	userService: Pick<UserService, "getCurrentUser">;
	adventRepository: AdventRepository;
	adventMonth?: number;
	adventTestDate?: Date | undefined;
	close: () => Promise<void>;
}

export async function buildApp(
	config: AppConfig,
	dependencies: AppDependencies,
) {
	const app = Fastify({
		logger: { redact: ["req.headers.authorization", "req.headers.cookie"] },
	});

	const clientUrl = process.env.CLIENT_URL?.trim().replace(/\/$/, "");

	app.log.info({ clientUrl }, "CORS allowed origin");

	await app.register(cors, {
		origin: [process.env.CLIENT_URL ?? ""],
		methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
		allowedHeaders: ["Content-Type", "Authorization"],
		credentials: true,
	});

	app.setErrorHandler(handleApiError);
	app.addHook("onClose", dependencies.close);

	await app.register(clerkPlugin, {
		...dependencies.clerk,
		hookName: "onRequest",
	});

	app.after(() => {
		registerAuthHook(app, dependencies.userService);
		app.register(healthRoutes);
		app.register(userRoutes);
		app.register(adventRoutes, {
			adventRepository: dependencies.adventRepository,
			adventMonth: dependencies.adventMonth,
			adventTestDate: dependencies.adventTestDate,
		});
	});

	return app;
}
