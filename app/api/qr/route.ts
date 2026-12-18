import { generateQrPngBuffer } from '@/lib/qr'
import { UrlValidationError } from '@/lib/url'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
	try {
		const body = await request.json().catch(() => null)
		const longUrl = typeof body?.longUrl === 'string' ? body.longUrl : ''
		const png = await generateQrPngBuffer(longUrl)

		return new NextResponse(new Uint8Array(png), {
			status: 200,
			headers: {
				'Content-Type': 'image/png',
				'Content-Length': String(png.length),
			},
		})
	} catch (error) {
		if (error instanceof UrlValidationError) {
			return NextResponse.json({ error: error.message }, { status: 400 })
		}
		console.error('POST /api/qr failed:', error)
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
	}
}
