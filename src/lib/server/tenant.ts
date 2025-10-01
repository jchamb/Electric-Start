/**
 * Utility function to get the tenant ID from the request headers
 * This can be used in any server-side code to extract the tenant ID
 * that was set by the Nginx proxy from the subdomain
 */
export function getTenantIdFromRequest(req: Request): string | null {
	const tenantId = req.headers.get("x-tenant-id");
	return tenantId;
}

/**
 * Gets the current tenant ID for the request context
 * This can be used in server routes and API endpoints
 */
export function getCurrentTenantId(req: Request): string {
	const tenantId = getTenantIdFromRequest(req);
	if (!tenantId) {
		// You can set a default tenant ID or throw an error if a tenant ID is required
		return "default";
	}
	return tenantId;
}
