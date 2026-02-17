/**
 * Redirect Checker - Cloudflare Workers Entry Point
 *
 * An HTTP redirect chain analyzer for developers with API-first design.
 * "curl -L for developers" - check where your URLs really go.
 */

import { traceRedirects, formatApiResponse } from './redirect';
import { CheckOptions, USER_AGENTS } from './shared/types';

// CORS headers for API
const corsHeaders = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
	'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// JSON response helper
function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
	return new Response(JSON.stringify(data, null, 2), {
		status,
		headers: { 'Content-Type': 'application/json', ...corsHeaders, ...headers },
	});
}

// Error response helper
function errorResponse(message: string, code: string, status = 400): Response {
	return json(
		{
			status: 'error',
			error: {
				code,
				message,
			},
		},
		status
	);
}

// Route matching helper
function matchRoute(pathname: string, pattern: string): Record<string, string> | null {
	const params: Record<string, string> = {};
	const pathParts = pathname.split('/').filter(Boolean);
	const patternParts = pattern.split('/').filter(Boolean);

	if (pathParts.length !== patternParts.length) return null;

	for (let i = 0; i < patternParts.length; i++) {
		if (patternParts[i].startsWith(':')) {
			params[patternParts[i].slice(1)] = pathParts[i];
		} else if (patternParts[i] !== pathParts[i]) {
			return null;
		}
	}

	return params;
}

/**
 * Handle /api/check endpoint
 */
async function handleCheck(request: Request): Promise<Response> {
	const url = new URL(request.url);

	// Get URL parameter
	const targetUrl = url.searchParams.get('url');
	if (!targetUrl) {
		return errorResponse('Missing required parameter: url', 'MISSING_PARAMETER', 400);
	}

	// Build check options
	const options: CheckOptions = {
		url: targetUrl,
		user_agent: url.searchParams.get('user_agent') || undefined,
		max_redirects: url.searchParams.get('max_redirects')
			? parseInt(url.searchParams.get('max_redirects')!, 10)
			: undefined,
		timeout: url.searchParams.get('timeout')
			? parseInt(url.searchParams.get('timeout')!, 10)
			: undefined,
	};

	// Trace redirects
	const result = await traceRedirects(options);

	// Return formatted response
	return json(formatApiResponse(result));
}

/**
 * Handle /api/user-agents endpoint - list available user agents
 */
function handleListUserAgents(): Response {
	return json({
		status: 'success',
		user_agents: Object.entries(USER_AGENTS).map(([key, value]) => ({
			key,
			name: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '),
			value,
		})),
	});
}

/**
 * Handle health check
 */
function handleHealthCheck(): Response {
	return json({
		status: 'ok',
		service: 'redirect-checker',
		version: '0.0.1',
		timestamp: new Date().toISOString(),
	});
}

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(request.url);
		const pathname = url.pathname;

		// Handle CORS preflight
		if (request.method === 'OPTIONS') {
			return new Response(null, { status: 204, headers: corsHeaders });
		}

		// ========== Static Assets ==========
		// Try to serve from ASSETS binding first
		if (env.ASSETS) {
			try {
				const assetResponse = await env.ASSETS.fetch(request);
				if (assetResponse.status === 200) {
					return assetResponse;
				}
			} catch {
				// Fall through to Workers routes
			}
		}

		// For SPA routes (non-API), return index.html
		if (!pathname.startsWith('/api/')) {
			if (env.ASSETS) {
				try {
					const indexResponse = await env.ASSETS.fetch(
						new Request(`${url.origin}/index.html`, request)
					);
					if (indexResponse.status === 200) {
						return indexResponse;
					}
				} catch {
					// Fallback to Workers response
				}
			}
		}

		// ========== Health Check ==========
		if (pathname === '/health' || pathname === '/api/health') {
			return handleHealthCheck();
		}

		// ========== API Routes ==========

		// GET /api/check - Check redirect chain
		if (pathname === '/api/check' && request.method === 'GET') {
			return handleCheck(request);
		}

		// GET /api/user-agents - List available user agents
		if (pathname === '/api/user-agents' && request.method === 'GET') {
			return handleListUserAgents();
		}

		// ========== API 404 ==========
		if (pathname.startsWith('/api/')) {
			return errorResponse('API endpoint not found', 'NOT_FOUND', 404);
		}

		// ========== Fallback HTML ==========
		return new Response(
			`<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Redirect Checker - Check where your URLs really go</title>
	<meta name="description" content="Free HTTP redirect chain analyzer for developers. Check 301/302/307/308 redirects, detect loops, and get API access.">
	<style>
		:root {
			--primary: #4F46E5;
			--primary-dark: #4338CA;
			--bg: #F9FAFB;
			--card: #FFFFFF;
			--text: #111827;
			--text-secondary: #6B7280;
			--border: #E5E7EB;
			--success: #10B981;
			--error: #EF4444;
			--warning: #F59E0B;
		}
		* { box-sizing: border-box; margin: 0; padding: 0; }
		body {
			font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
			background: var(--bg);
			color: var(--text);
			line-height: 1.6;
			min-height: 100vh;
		}
		.container { max-width: 900px; margin: 0 auto; padding: 40px 20px; }
		.header { text-align: center; margin-bottom: 40px; }
		.header h1 {
			font-size: 2.5rem;
			font-weight: 700;
			color: var(--primary);
			margin-bottom: 8px;
		}
		.header p { color: var(--text-secondary); font-size: 1.1rem; }
		.card {
			background: var(--card);
			border-radius: 12px;
			box-shadow: 0 1px 3px rgba(0,0,0,0.1);
			padding: 24px;
			margin-bottom: 24px;
		}
		.check-form { display: flex; flex-direction: column; gap: 16px; }
		.input-group { display: flex; gap: 12px; flex-wrap: wrap; }
		.input-group input[type="text"] {
			flex: 1;
			min-width: 200px;
			padding: 12px 16px;
			border: 2px solid var(--border);
			border-radius: 8px;
			font-size: 1rem;
			transition: border-color 0.2s;
		}
		.input-group input[type="text"]:focus {
			outline: none;
			border-color: var(--primary);
		}
		.select-group { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
		.select-group select {
			padding: 12px 16px;
			border: 2px solid var(--border);
			border-radius: 8px;
			font-size: 1rem;
			background: white;
			cursor: pointer;
		}
		.btn {
			padding: 12px 24px;
			background: var(--primary);
			color: white;
			border: none;
			border-radius: 8px;
			font-size: 1rem;
			font-weight: 600;
			cursor: pointer;
			transition: background 0.2s;
		}
		.btn:hover { background: var(--primary-dark); }
		.btn:disabled { opacity: 0.6; cursor: not-allowed; }
		.features { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-top: 24px; }
		.feature { text-align: center; padding: 16px; }
		.feature-icon { font-size: 2rem; margin-bottom: 8px; }
		.feature h3 { font-size: 1rem; margin-bottom: 4px; }
		.feature p { font-size: 0.9rem; color: var(--text-secondary); }
		.api-example { background: #1F2937; border-radius: 8px; padding: 16px; margin-top: 24px; }
		.api-example code { color: #10B981; font-family: 'Monaco', 'Menlo', monospace; font-size: 0.9rem; word-break: break-all; }
		.api-example p { color: #9CA3AF; margin-bottom: 8px; font-size: 0.9rem; }
		/* Results */
		.results { display: none; }
		.results.show { display: block; }
		.result-header { margin-bottom: 24px; }
		.result-header h2 { font-size: 1.25rem; margin-bottom: 8px; }
		.result-summary { display: flex; gap: 24px; flex-wrap: wrap; color: var(--text-secondary); }
		.chain-visual { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
		.chain-step { display: flex; align-items: center; gap: 8px; }
		.chain-step .status {
			padding: 4px 8px;
			border-radius: 4px;
			font-size: 0.8rem;
			font-weight: 600;
		}
		.chain-step .status.redirect { background: #FEF3C7; color: #92400E; }
		.chain-step .status.success { background: #D1FAE5; color: #065F46; }
		.chain-step .url { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.9rem; }
		.chain-arrow { color: var(--text-secondary); }
		.chain-details { border-top: 1px solid var(--border); }
		.chain-detail { border-bottom: 1px solid var(--border); padding: 16px 0; }
		.chain-detail:last-child { border-bottom: none; }
		.chain-detail-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
		.chain-detail-header h4 { font-size: 0.9rem; }
		.chain-detail-url { font-family: monospace; font-size: 0.85rem; word-break: break-all; margin-bottom: 8px; }
		.chain-detail-meta { display: flex; gap: 16px; flex-wrap: wrap; font-size: 0.85rem; color: var(--text-secondary); }
		.error-box { background: #FEF2F2; border: 1px solid #FECACA; border-radius: 8px; padding: 16px; color: #991B1B; }
		.error-box h3 { margin-bottom: 8px; }
		.loading { text-align: center; padding: 40px; }
		.loading-spinner { width: 40px; height: 40px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 16px; }
		@keyframes spin { to { transform: rotate(360deg); } }
	</style>
</head>
<body>
	<div class="container">
		<header class="header">
			<h1>Redirect Checker</h1>
			<p>Check where your URLs really go. Free API for developers.</p>
		</header>

		<div class="card">
			<form class="check-form" id="checkForm">
				<div class="input-group">
					<input type="text" id="urlInput" placeholder="Enter URL to check (e.g., bit.ly/example)" required>
				</div>
				<div class="select-group">
					<label for="userAgent">User-Agent:</label>
					<select id="userAgent">
						<option value="default">Default</option>
						<option value="googlebot">Googlebot</option>
						<option value="bingbot">Bingbot</option>
						<option value="mobile">Mobile (iPhone)</option>
						<option value="curl">curl</option>
						<option value="apiclient">API Client</option>
					</select>
					<button type="submit" class="btn" id="checkBtn">Check Redirect Chain</button>
				</div>
			</form>
		</div>

		<div class="card results" id="loadingResults">
			<div class="loading">
				<div class="loading-spinner"></div>
				<p>Checking redirect chain...</p>
			</div>
		</div>

		<div class="card results" id="checkResults"></div>

		<div class="card">
			<h3 style="margin-bottom: 16px;">Features</h3>
			<div class="features">
				<div class="feature">
					<div class="feature-icon">&#128279;</div>
					<h3>Follow Redirects</h3>
					<p>301, 302, 307, 308 redirects</p>
				</div>
				<div class="feature">
					<div class="feature-icon">&#128260;</div>
					<h3>Loop Detection</h3>
					<p>Identify redirect loops</p>
				</div>
				<div class="feature">
					<div class="feature-icon">&#129302;</div>
					<h3>Custom User-Agent</h3>
					<p>Test as Googlebot, mobile, etc</p>
				</div>
				<div class="feature">
					<div class="feature-icon">&#9889;</div>
					<h3>Fast API</h3>
					<p>Free, programmatic access</p>
				</div>
			</div>

			<div class="api-example">
				<p>Quick API:</p>
				<code>curl "https://redirect-checker.autocompany.workers.dev/api/check?url=https://bit.ly/example"</code>
			</div>
		</div>
	</div>

	<script>
		const form = document.getElementById('checkForm');
		const urlInput = document.getElementById('urlInput');
		const userAgentSelect = document.getElementById('userAgent');
		const checkBtn = document.getElementById('checkBtn');
		const loadingResults = document.getElementById('loadingResults');
		const checkResults = document.getElementById('checkResults');

		form.addEventListener('submit', async (e) => {
			e.preventDefault();
			const url = urlInput.value.trim();
			if (!url) return;

			// Show loading
			loadingResults.classList.add('show');
			checkResults.classList.remove('show');
			checkResults.innerHTML = '';
			checkBtn.disabled = true;

			try {
				const apiUrl = new URL('/api/check', window.location.origin);
				apiUrl.searchParams.set('url', url);
				apiUrl.searchParams.set('user_agent', userAgentSelect.value);

				const response = await fetch(apiUrl);
				const data = await response.json();
				displayResults(data);
			} catch (error) {
				displayError('Failed to check URL: ' + error.message);
			} finally {
				loadingResults.classList.remove('show');
				checkBtn.disabled = false;
			}
		});

		function displayResults(data) {
			checkResults.classList.add('show');

			if (data.status === 'error' && !data.chain?.length) {
				displayError(data.error?.message || 'Unknown error');
				return;
			}

			const isSuccess = data.status === 'success';
			const hasLoop = data.error?.code === 'REDIRECT_LOOP';

			let html = '<div class="result-header">';
			html += '<h2>' + (isSuccess ? 'Redirect Chain' : (hasLoop ? 'Redirect Loop Detected' : 'Error')) + '</h2>';
			html += '<div class="result-summary">';
			html += '<span><strong>Input:</strong> ' + escapeHtml(data.input_url) + '</span>';
			if (data.final_url) {
				html += '<span><strong>Final:</strong> ' + escapeHtml(data.final_url) + '</span>';
			}
			html += '<span><strong>Hops:</strong> ' + data.redirect_count + ' redirect' + (data.redirect_count !== 1 ? 's' : '') + '</span>';
			html += '<span><strong>Time:</strong> ' + data.total_time_ms + 'ms</span>';
			html += '</div></div>';

			// Visual chain
			if (data.chain?.length) {
				html += '<div class="chain-visual">';
				data.chain.forEach((step, i) => {
					const isLast = i === data.chain.length - 1;
					const isRedirect = !isLast || (hasLoop && i === data.chain.length - 1);
					const statusClass = isRedirect ? 'redirect' : 'success';
					html += '<div class="chain-step">';
					html += '<span class="status ' + statusClass + '">' + step.status + '</span>';
					html += '<span class="url" title="' + escapeHtml(step.url) + '">' + escapeHtml(truncate(step.url, 30)) + '</span>';
					html += '</div>';
					if (!isLast) {
						html += '<span class="chain-arrow">&#10132;</span>';
					}
				});
				html += '</div>';
			}

			// Error message
			if (data.error) {
				html += '<div class="error-box" style="margin-bottom: 16px;">';
				html += '<h3>' + escapeHtml(data.error.code.replace(/_/g, ' ')) + '</h3>';
				html += '<p>' + escapeHtml(data.error.message) + '</p>';
				if (data.error.details?.loop_start_step) {
					html += '<p>Loop starts at step ' + data.error.details.loop_start_step + '</p>';
				}
				html += '</div>';
			}

			// Detailed chain
			if (data.chain?.length) {
				html += '<div class="chain-details">';
				data.chain.forEach((step) => {
					html += '<div class="chain-detail">';
					html += '<div class="chain-detail-header">';
					html += '<h4>Step ' + step.step + '</h4>';
					html += '<span>' + step.time_ms + 'ms</span>';
					html += '</div>';
					html += '<div class="chain-detail-url">' + escapeHtml(step.url) + '</div>';
					html += '<div class="chain-detail-meta">';
					html += '<span><strong>Status:</strong> ' + step.status + ' ' + escapeHtml(step.status_text) + '</span>';
					if (step.headers?.server) {
						html += '<span><strong>Server:</strong> ' + escapeHtml(step.headers.server) + '</span>';
					}
					if (step.headers?.['content-type']) {
						html += '<span><strong>Type:</strong> ' + escapeHtml(step.headers['content-type']) + '</span>';
					}
					html += '</div>';
					html += '</div>';
				});
				html += '</div>';
			}

			checkResults.innerHTML = html;
		}

		function displayError(message) {
			checkResults.classList.add('show');
			checkResults.innerHTML = '<div class="error-box"><h3>Error</h3><p>' + escapeHtml(message) + '</p></div>';
		}

		function escapeHtml(str) {
			if (!str) return '';
			return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
		}

		function truncate(str, max) {
			if (str.length <= max) return str;
			return str.substring(0, max) + '...';
		}
	</script>
</body>
</html>`,
			{
				headers: { 'Content-Type': 'text/html' },
			}
		);
	},
} satisfies ExportedHandler<Env>;
