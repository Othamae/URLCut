import { findUrlByKey } from '@/lib/shortener'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(
	request: Request,
	{ params }: { params: { key: string } }
) {
	try {
		const longUrl = await findUrlByKey(params.key)

		if (!longUrl) {
			return new NextResponse(
				`<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<title>Link not found | UrlCut</title>
	<style>
		body { font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 100vh; margin: 0; color: #262626; background: #fafafa; }
		.box { text-align: center; padding: 2rem; }
		h1 { font-size: 2rem; margin-bottom: 0.5rem; }
		p { color: #666; margin-bottom: 1.5rem; }
		a { display: inline-block; background: #db2777; color: #fff; text-decoration: none; padding: 0.65rem 1.25rem; border-radius: 0.375rem; font-weight: 600; }
	</style>
</head>
<body>
	<div class="box">
		<h1>Link not found</h1>
		<p>This short link does not exist or may have expired.</p>
		<a href="/">Go to UrlCut</a>
	</div>
</body>
</html>`,
				{
					status: 404,
					headers: { 'Content-Type': 'text/html; charset=utf-8' },
				}
			)
		}

		return NextResponse.redirect(longUrl, { status: 301 })
	} catch (error) {
		console.error('Failed to resolve short URL:', error)
		return NextResponse.redirect(new URL('/', request.url), { status: 302 })
	}
}
