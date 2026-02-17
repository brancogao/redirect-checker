/// <reference types="@cloudflare/workers-types" />

// Env type for bindings
interface Env {
	ENVIRONMENT: string;
	ASSETS: Fetcher;
}
