/**
 * Shared type definitions for Redirect Checker
 */

// HTTP status code descriptions
export const HTTP_STATUS_TEXT: Record<number, string> = {
	200: 'OK',
	201: 'Created',
	202: 'Accepted',
	204: 'No Content',
	// 3xx Redirection
	300: 'Multiple Choices',
	301: 'Moved Permanently',
	302: 'Found',
	303: 'See Other',
	304: 'Not Modified',
	307: 'Temporary Redirect',
	308: 'Permanent Redirect',
	// 4xx Client Errors
	400: 'Bad Request',
	401: 'Unauthorized',
	403: 'Forbidden',
	404: 'Not Found',
	405: 'Method Not Allowed',
	406: 'Not Acceptable',
	408: 'Request Timeout',
	410: 'Gone',
	429: 'Too Many Requests',
	// 5xx Server Errors
	500: 'Internal Server Error',
	502: 'Bad Gateway',
	503: 'Service Unavailable',
	504: 'Gateway Timeout',
};

// Predefined User-Agent presets
export const USER_AGENTS: Record<string, string> = {
	default: 'RedirectChecker/1.0 (+https://redirect-checker.autocompany.workers.dev)',
	googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
	bingbot: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
	mobile: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
	curl: 'curl/8.0',
	apiclient: 'API-Client/1.0',
};

// Single redirect step in the chain
export interface RedirectStep {
	step: number;
	url: string;
	status: number;
	status_text: string;
	headers: Record<string, string>;
	time_ms: number;
	ip?: string;
}

// Error types
export type RedirectErrorCode =
	| 'INVALID_URL'
	| 'REDIRECT_LOOP'
	| 'TOO_MANY_REDIRECTS'
	| 'INVALID_REDIRECT'
	| 'TIMEOUT'
	| 'CONNECTION_ERROR'
	| 'DNS_ERROR';

// Error details
export interface RedirectError {
	code: RedirectErrorCode;
	message: string;
	details?: {
		loop_start_step?: number;
		loop_url?: string;
		total_steps?: number;
		original_error?: string;
	};
}

// Full redirect check result
export interface RedirectResult {
	status: 'success' | 'error';
	input_url: string;
	final_url?: string;
	redirect_count: number;
	total_time_ms: number;
	chain: RedirectStep[];
	error?: RedirectError;
	meta: {
		checked_at: string;
		user_agent: string;
		max_redirects: number;
	};
}

// API request options
export interface CheckOptions {
	url: string;
	user_agent?: string; // key from USER_AGENTS or custom string
	max_redirects?: number; // default 20, max 50
	timeout?: number; // ms, default 10000
}

// API response wrapper
export interface ApiResponse<T> {
	success: boolean;
	data?: T;
	error?: {
		code: string;
		message: string;
		details?: unknown;
	};
}

// Redirect status codes
export const REDIRECT_STATUS_CODES = [301, 302, 303, 307, 308] as const;
export type RedirectStatusCode = (typeof REDIRECT_STATUS_CODES)[number];

// Check if a status code is a redirect
export function isRedirect(status: number): status is RedirectStatusCode {
	return REDIRECT_STATUS_CODES.includes(status as RedirectStatusCode);
}

// Get status text for a status code
export function getStatusText(status: number): string {
	return HTTP_STATUS_TEXT[status] || 'Unknown';
}
