'use server'

import { generateQrPngBuffer } from '@/lib/qr'
import { shortenUrl } from '@/lib/shortener'
import { formatDisplayShortUrl, UrlValidationError } from '@/lib/url'

export type ActionResult = {
	data?: string
	error?: string
}

export const createShortURL = async (longUrl: string): Promise<ActionResult> => {
	try {
		const record = await shortenUrl(longUrl)
		return { data: formatDisplayShortUrl(record.shortUrl) }
	} catch (error) {
		if (error instanceof UrlValidationError) {
			return { error: error.message }
		}
		console.error('Failed to create short URL:', error)
		return { error: 'Could not shorten the URL right now. Please try again.' }
	}
}

export const getQRCode = async (longUrl: string): Promise<ActionResult> => {
	try {
		const buffer = await generateQrPngBuffer(longUrl)
		return { data: buffer.toString('base64') }
	} catch (error) {
		if (error instanceof UrlValidationError) {
			return { error: error.message }
		}
		console.error('Failed to generate QR code:', error)
		return { error: 'Could not generate the QR code right now. Please try again.' }
	}
}
