/**
 * Redirect Checker - Core redirect tracing logic
 *
 * Follows HTTP redirects manually to build a complete chain of redirects.
 */

import {
	RedirectResult,
	RedirectStep,
	CheckOptions,
	USER_AGENTS,
	isRedirect,
	getStatusText,
} from '../shared/types';

const DEFAULT_MAX_REDIRECTS = 20;
const MAX_REDIRECTS_LIMIT = 50;
const DEFAULT_TIMEOUT = 10000;

/**
 * Validates and normalizes a URL string
 */
function normalizeUrl(url: string): string {
	let normalized = url.trim();

	// Add https:// if no protocol specified
	if (!normalized.match(/^https?:\/\//i)) {
		normalized = 'https://' + normalized;
	}

	return normalized;
}

/**
 * Validates a URL and returns error message if invalid
 */
function validateUrl(url: string): string | null {
	try {
		const parsed = new URL(url);
		if (!['http:', 'https:'].includes(parsed.protocol)) {
			return 'Only HTTP and HTTPS URLs are supported';
		}
		return null;
	} catch {
		return 'Invalid URL format';
	}
}

/**
 * Gets the user agent string based on the option
 */
function getUserAgent(userAgentKey?: string): string {
	if (!userAgentKey) {
		return USER_AGENTS.default;
	}

	// Check if it's a predefined key
	if (USER_AGENTS[userAgentKey]) {
		return USER_AGENTS[userAgentKey];
	}

	// Otherwise, use it as a custom user agent string
	return userAgentKey;
}

/**
 * Converts Headers to a plain object
 */
function headersToObject(headers: Headers): Record<string, string> {
	const result: Record<string, string> = {};
	headers.forEach((value, key) => {
		result[key.toLowerCase()] = value;
	});
	return result;
}

/**
 * Traces the redirect chain for a given URL
 *
 * @param options - Check options including URL and configuration
 * @returns Complete redirect chain result
 */
export async function traceRedirects(options: CheckOptions): Promise<RedirectResult> {
	const { timeout = DEFAULT_TIMEOUT } = options;
	const maxRedirects = Math.min(options.max_redirects ?? DEFAULT_MAX_REDIRECTS, MAX_REDIRECTS_LIMIT);
	const userAgent = getUserAgent(options.user_agent);

	// Normalize and validate URL
	const inputUrl = normalizeUrl(options.url);
	const validationError = validateUrl(inputUrl);

	if (validationError) {
		return {
			status: 'error',
			input_url: options.url,
			redirect_count: 0,
			total_time_ms: 0,
			chain: [],
			error: {
				code: 'INVALID_URL',
				message: validationError,
			},
			meta: {
				checked_at: new Date().toISOString(),
				user_agent: userAgent,
				max_redirects: maxRedirects,
			},
		};
	}

	const visited = new Set<string>();
	const chain: RedirectStep[] = [];
	let currentUrl = inputUrl;
	let totalTime = 0;

	// Create abort controller for timeout
	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), timeout);

	try {
		for (let step = 0; step <= maxRedirects; step++) {
			// Detect redirect loops
			if (visited.has(currentUrl)) {
				const loopStartStep = chain.findIndex((s) => s.url === currentUrl);
				clearTimeout(timeoutId);
				return {
					status: 'error',
					input_url: inputUrl,
					redirect_count: chain.length,
					total_time_ms: totalTime,
					chain,
					error: {
						code: 'REDIRECT_LOOP',
						message: 'Redirect loop detected',
						details: {
							loop_start_step: loopStartStep + 1,
							loop_url: currentUrl,
							total_steps: chain.length,
						},
					},
					meta: {
						checked_at: new Date().toISOString(),
						user_agent: userAgent,
						max_redirects: maxRedirects,
					},
				};
			}
			visited.add(currentUrl);

			// Make the request
			const start = Date.now();
			let response: Response;

			try {
				response = await fetch(currentUrl, {
					method: 'HEAD', // Only fetch headers for speed
					redirect: 'manual', // Don't follow redirects automatically
					signal: controller.signal,
					headers: {
						'User-Agent': userAgent,
						Accept: '*/*',
					},
				});
			} catch (fetchError) {
				const errorMessage = fetchError instanceof Error ? fetchError.message : 'Unknown error';
				clearTimeout(timeoutId);

				// Check for timeout
				if (fetchError instanceof Error && fetchError.name === 'AbortError') {
					return {
						status: 'error',
						input_url: inputUrl,
						redirect_count: chain.length,
						total_time_ms: totalTime,
						chain,
						error: {
							code: 'TIMEOUT',
							message: `Request timed out after ${timeout}ms`,
						},
						meta: {
							checked_at: new Date().toISOString(),
							user_agent: userAgent,
							max_redirects: maxRedirects,
						},
					};
				}

				// Connection or DNS error
				return {
					status: 'error',
					input_url: inputUrl,
					redirect_count: chain.length,
					total_time_ms: totalTime,
					chain,
					error: {
						code: 'CONNECTION_ERROR',
						message: `Failed to connect to ${currentUrl}`,
						details: {
							original_error: errorMessage,
						},
					},
					meta: {
						checked_at: new Date().toISOString(),
						user_agent: userAgent,
						max_redirects: maxRedirects,
					},
				};
			}

			const timeMs = Date.now() - start;
			totalTime += timeMs;

			// Record this step
			const stepData: RedirectStep = {
				step: chain.length + 1,
				url: currentUrl,
				status: response.status,
				status_text: getStatusText(response.status),
				headers: headersToObject(response.headers),
				time_ms: timeMs,
			};
			chain.push(stepData);

			// Check if this is a redirect
			if (!isRedirect(response.status)) {
				// We've reached the final destination
				clearTimeout(timeoutId);
				return {
					status: 'success',
					input_url: inputUrl,
					final_url: currentUrl,
					redirect_count: chain.length - 1,
					total_time_ms: totalTime,
					chain,
					meta: {
						checked_at: new Date().toISOString(),
						user_agent: userAgent,
						max_redirects: maxRedirects,
					},
				};
			}

			// Get the redirect location
			const location = response.headers.get('location');
			if (!location) {
				// Invalid redirect - no location header
				clearTimeout(timeoutId);
				return {
					status: 'error',
					input_url: inputUrl,
					redirect_count: chain.length,
					total_time_ms: totalTime,
					chain,
					error: {
						code: 'INVALID_REDIRECT',
						message: `Received ${response.status} redirect but no Location header`,
					},
					meta: {
						checked_at: new Date().toISOString(),
						user_agent: userAgent,
						max_redirects: maxRedirects,
					},
				};
			}

			// Handle relative URLs
			try {
				currentUrl = new URL(location, currentUrl).toString();
			} catch {
				clearTimeout(timeoutId);
				return {
					status: 'error',
					input_url: inputUrl,
					redirect_count: chain.length,
					total_time_ms: totalTime,
					chain,
					error: {
						code: 'INVALID_REDIRECT',
						message: `Invalid redirect URL: ${location}`,
					},
					meta: {
						checked_at: new Date().toISOString(),
						user_agent: userAgent,
						max_redirects: maxRedirects,
					},
				};
			}
		}

		// Too many redirects
		clearTimeout(timeoutId);
		return {
			status: 'error',
			input_url: inputUrl,
			redirect_count: chain.length,
			total_time_ms: totalTime,
			chain,
			error: {
				code: 'TOO_MANY_REDIRECTS',
				message: `Exceeded maximum of ${maxRedirects} redirects`,
			},
			meta: {
				checked_at: new Date().toISOString(),
				user_agent: userAgent,
				max_redirects: maxRedirects,
			},
		};
	} finally {
		clearTimeout(timeoutId);
	}
}

/**
 * Formats the redirect chain result for API response
 */
export function formatApiResponse(result: RedirectResult): object {
	return {
		status: result.status,
		input_url: result.input_url,
		final_url: result.final_url,
		redirect_count: result.redirect_count,
		total_time_ms: result.total_time_ms,
		chain: result.chain.map((step: RedirectStep) => ({
			step: step.step,
			url: step.url,
			status: step.status,
			status_text: step.status_text,
			headers: step.headers,
			time_ms: step.time_ms,
			ip: step.ip,
		})),
		error: result.error
			? {
					code: result.error.code,
					message: result.error.message,
					details: result.error.details,
				}
			: undefined,
		meta: result.meta,
	};
}
