import { createHash, randomBytes } from 'crypto'
import { ensureSchema, getSql } from './db'
import { ShortLinkURLResponse } from './type'
import { validateAndNormalizeUrl } from './url'

type UrlRow = {
	id: string | number
	key: string
	long_url: string
	created_at: string | Date
	updated_at: string | Date
}

function mapRow(row: UrlRow): ShortLinkURLResponse {
	return {
		id: Number(row.id),
		shortUrl: row.key,
		longUrl: row.long_url,
		createdAt:
			row.created_at instanceof Date
				? row.created_at.toISOString()
				: String(row.created_at),
		updatedAt:
			row.updated_at instanceof Date
				? row.updated_at.toISOString()
				: String(row.updated_at),
	}
}

export function hashUrl(url: string): string {
	return createHash('sha256').update(url, 'utf8').digest('hex')
}

export async function shortenUrl(rawUrl: string): Promise<ShortLinkURLResponse> {
	const longUrl = validateAndNormalizeUrl(rawUrl)
	const urlHash = hashUrl(longUrl)

	await ensureSchema()
	const sql = getSql()

	const existing = (await sql`
		SELECT id, key, long_url, created_at, updated_at
		FROM url_corto
		WHERE url_hash = ${urlHash}
		LIMIT 1
	`) as UrlRow[]

	if (existing.length > 0) {
		return mapRow(existing[0])
	}

	// Deterministic 6-char SHA-256 prefix (matches legacy backend), extending length on rare collision
	for (let length = 6; length <= 16; length++) {
		const candidateKey = urlHash.slice(0, length)
		const inserted = (await sql`
			INSERT INTO url_corto (long_url, url_hash, key)
			VALUES (${longUrl}, ${urlHash}, ${candidateKey})
			ON CONFLICT DO NOTHING
			RETURNING id, key, long_url, created_at, updated_at
		`) as UrlRow[]

		if (inserted.length > 0) {
			return mapRow(inserted[0])
		}

		// Re-check in case a concurrent request inserted the exact same url_hash
		const raced = (await sql`
			SELECT id, key, long_url, created_at, updated_at
			FROM url_corto
			WHERE url_hash = ${urlHash}
			LIMIT 1
		`) as UrlRow[]

		if (raced.length > 0) {
			return mapRow(raced[0])
		}
	}

	// Fallback random key in the astronomical case of a 16-char prefix collision
	const fallbackKey = randomBytes(6).toString('hex')
	const fallbackInserted = (await sql`
		INSERT INTO url_corto (long_url, url_hash, key)
		VALUES (${longUrl}, ${urlHash}, ${fallbackKey})
		RETURNING id, key, long_url, created_at, updated_at
	`) as UrlRow[]

	return mapRow(fallbackInserted[0])
}

export async function findUrlByKey(rawKey: string): Promise<string | null> {
	const key = rawKey.trim().toLowerCase()
	if (!/^[a-f0-9]{6,16}$/.test(key)) {
		return null
	}

	await ensureSchema()
	const sql = getSql()

	const rows = (await sql`
		SELECT long_url
		FROM url_corto
		WHERE key = ${key}
		LIMIT 1
	`) as { long_url: string }[]

	return rows[0]?.long_url ?? null
}
