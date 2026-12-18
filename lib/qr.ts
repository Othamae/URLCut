import QRCode from 'qrcode'
import { shortenUrl } from './shortener'
import { formatFullShortUrl, UrlValidationError, validateAndNormalizeUrl } from './url'

const QR_AUTO_SHORTEN_THRESHOLD = 300
const QR_DIRECT_MAX_LENGTH = 1800

export async function generateQrPngBuffer(rawUrl: string): Promise<Buffer> {
	const normalizedUrl = validateAndNormalizeUrl(rawUrl)
	let contentToEncode = normalizedUrl

	// Very long URLs produce dense, hard-to-scan QRs (or exceed QR capacity).
	// Automatically shorten them first so the QR stays clean and scannable.
	if (normalizedUrl.length > QR_AUTO_SHORTEN_THRESHOLD) {
		try {
			const shortened = await shortenUrl(normalizedUrl)
			contentToEncode = formatFullShortUrl(shortened.shortUrl)
		} catch (error) {
			if (normalizedUrl.length > QR_DIRECT_MAX_LENGTH) {
				throw new UrlValidationError(
					'URL is too long for a QR code and could not be shortened right now'
				)
			}
			// If DB is unavailable locally and URL still fits in a QR, fall back to direct encoding
			console.warn('Could not auto-shorten long URL for QR; encoding directly:', error)
		}
	}

	return QRCode.toBuffer(contentToEncode, {
		type: 'png',
		width: 250,
		margin: 2,
		errorCorrectionLevel: 'M',
		color: {
			dark: '#000002',
			light: '#ffffff',
		},
	})
}
