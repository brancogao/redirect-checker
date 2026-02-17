/// <reference types="@cloudflare/workers-types" />

declare module '@cloudflare/vitest-pool-workers' {
	export function defineWorkersConfig(config: unknown): unknown;
}
