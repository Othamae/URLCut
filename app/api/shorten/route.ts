import { shortenUrl } from '@/lib/shortener'
import { UrlValidationError } from '@/lib/url'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
	try {
		const body = await request.json().catch(() => null)
		const longUrl = typeof body?.longUrl === 'string' ? body.longUrl : ''
		const result = await shortenUrl(longUrl)
		return NextResponse.json(result, { status: 201 })
	} catch (error) {
		if (error instanceof UrlValidationError) {
			return NextResponse.json({ error: error.message }, { status: 400 })
		}
		console.error('POST /api/shorten failed:', error)
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
	}
}
