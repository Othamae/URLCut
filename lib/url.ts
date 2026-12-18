export const MAX_URL_LENGTH = 8192

export class UrlValidationError extends Error {
	constructor(message: string) {
		super(message)
		this.name = 'UrlValidationError'
	}
}

export function validateAndNormalizeUrl(rawInput: string): string {
	const trimmed = rawInput.trim()

	if (!trimmed) {
		throw new UrlValidationError('Please insert a long URL')
	}

	if (trimmed.length > MAX_URL_LENGTH) {
		throw new UrlValidationError(
			`URL is too long (maximum ${MAX_URL_LENGTH} characters)`
		)
	}

	if (/\s/.test(trimmed)) {
		throw new UrlValidationError('URL cannot contain spaces')
	}

	const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
	let candidate = trimmed

	if (!hasScheme) {
		if (!trimmed.includes('.') && !trimmed.startsWith('localhost')) {
			throw new UrlValidationError('Please enter a valid URL (e.g. https://example.com)')
		}
		candidate = `https://${trimmed}`
	}

	let parsed: URL
	try {
		parsed = new URL(candidate)
	} catch {
		throw new UrlValidationError('Please enter a valid URL (e.g. https://example.com)')
	}

	if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
		throw new UrlValidationError('Only http:// and https:// URLs are supported')
	}

	if (!parsed.hostname) {
		throw new UrlValidationError('Please enter a valid URL with a hostname')
	}

	return parsed.toString()
}

export function getPublicHost(): string {
	const raw =
		process.env.NEXT_PUBLIC_SITE_URL ||
		process.env.URL ||
		process.env.VERCEL_PROJECT_PRODUCTION_URL ||
		process.env.VERCEL_URL ||
		'localhost:3000'

	return raw.replace(/^https?:\/\//i, '').replace(/\/+$/, '')
}

export function formatDisplayShortUrl(key: string): string {
	return `${getPublicHost()}/${key}`
}

export function formatFullShortUrl(key: string): string {
	const host = getPublicHost()
	const protocol =
		host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https'
	return `${protocol}://${host}/${key}`
}
