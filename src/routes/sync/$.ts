import { ELECTRIC_PROTOCOL_QUERY_PARAMS } from "@electric-sql/client";
import { createFileRoute } from '@tanstack/react-router'

import { getCurrentTenantId } from "@/lib/server/tenant";

const serve = async ({
	request,
	params,
}: { request: Request; params: Record<string, string> }) => {
	const url = new URL(request.url);
	const { _splat: table } = params;
	const tenantId = getCurrentTenantId(request);
	const originUrl = new URL(
		process.env.ELECTRIC_URL || "http://localhost:3000/v1/shape",
	);

	// TODO: authenticate

	// passthrough parameters from electric client
	url.searchParams.forEach((value, key) => {
		if (ELECTRIC_PROTOCOL_QUERY_PARAMS.includes(key)) {
			originUrl.searchParams.set(key, value);
		}
	});

	// set shape parameters
	// full spec: https://github.com/electric-sql/electric/blob/main/website/electric-api.yaml
	originUrl.searchParams.set("table", `${tenantId}.${table}`);
	// Where clause to filter rows in the table (optional).
	// originUrl.searchParams.set("where", "completed = true")

	// Select the columns to sync (optional)
	// originUrl.searchParams.set("columns", "id,text,completed")

	const response = await fetch(originUrl);
	const headers = new Headers(response.headers);
	headers.delete("content-encoding");
	headers.delete("content-length");

	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
};

export const Route = createFileRoute("/sync/$")({
	server: {
		handlers: {
			GET: serve,
		}
	}
});
