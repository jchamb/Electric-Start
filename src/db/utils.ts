import {
	type AnyColumn,
	Column,
	ColumnAliasProxyHandler,
	Table,
	entityKind,
	is,
} from "drizzle-orm";

/**
 * Drizzle  doesnt currently support proper dynamic schema definitions.
 * https://github.com/drizzle-team/drizzle-orm/issues/423#issuecomment-2618107491
 *
 * This solution creates a proxy wrapper to force schema awareness in Drizzle ORM.
 *
 */
export class TableSchemaProxyHandler<T extends Table>
	implements ProxyHandler<T>
{
	static readonly [entityKind]: string = "TableSchemaProxyHandler";

	private customSchema: string | undefined;

	constructor(customSchema: string | undefined) {
		this.customSchema = customSchema;
	}

	get(target: T, prop: string | symbol): unknown {
		// @ts-expect-error Symbol is @internal in drizzle-orm, see https://github.com/drizzle-team/drizzle-orm/blob/0.38.3/drizzle-orm/src/table.ts#L66-L67
		if (prop === Table.Symbol.Schema) {
			return this.customSchema;
		}
		const value = target[prop as keyof typeof target];
		if (is(value, Column)) {
			return new Proxy(
				value as AnyColumn,
				new ColumnAliasProxyHandler(new Proxy(target, this)),
			);
		}
		return Reflect.get(target, prop);
	}
}
