import { describe, it, expect } from 'vitest';
import worker from '../src/index';
import type { Env } from '../src/shared/types';

describe('Redirect Checker Worker', () => {
	it('should return health check', async () => {
		const request = new Request('http://localhost/health');
		const env: Env = { ENVIRONMENT: 'test' } as Env;
		const ctx = { waitUntil: () => {}, passThroughOnException: () => {} };

		const response = await worker.fetch(request, env, ctx as ExecutionContext);
		const data = await response.json();

		expect(response.status).toBe(200);
		expect(data).toHaveProperty('status', 'ok');
		expect(data).toHaveProperty('service', 'redirect-checker');
	});

	it('should return error for missing URL parameter', async () => {
		const request = new Request('http://localhost/api/check');
		const env: Env = { ENVIRONMENT: 'test' } as Env;
		const ctx = { waitUntil: () => {}, passThroughOnException: () => {} };

		const response = await worker.fetch(request, env, ctx as ExecutionContext);
		const data = await response.json();

		expect(response.status).toBe(400);
		expect(data).toHaveProperty('status', 'error');
		expect(data.error).toHaveProperty('code', 'MISSING_PARAMETER');
	});

	it('should list user agents', async () => {
		const request = new Request('http://localhost/api/user-agents');
		const env: Env = { ENVIRONMENT: 'test' } as Env;
		const ctx = { waitUntil: () => {}, passThroughOnException: () => {} };

		const response = await worker.fetch(request, env, ctx as ExecutionContext);
		const data = await response.json();

		expect(response.status).toBe(200);
		expect(data).toHaveProperty('status', 'success');
		expect(data).toHaveProperty('user_agents');
		expect(Array.isArray(data.user_agents)).toBe(true);
		expect(data.user_agents.length).toBeGreaterThan(0);
	});
});
