import { neon, NeonQueryFunction } from '@neondatabase/serverless'

let sqlClient: NeonQueryFunction<false, false> | null = null
let schemaReadyPromise: Promise<void> | null = null

export function getDatabaseUrl(): string {
	const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
	if (!url) {
		throw new Error(
			'Database connection string is not configured. Set DATABASE_URL (or POSTGRES_URL) in your environment.'
		)
	}
	return url
}

export function getSql(): NeonQueryFunction<false, false> {
	if (!sqlClient) {
		sqlClient = neon(getDatabaseUrl())
	}
	return sqlClient
}

export async function ensureSchema(): Promise<void> {
	if (!schemaReadyPromise) {
		const sql = getSql()
		schemaReadyPromise = sql`
			CREATE TABLE IF NOT EXISTS url_corto (
				id BIGSERIAL PRIMARY KEY,
				long_url TEXT NOT NULL,
				url_hash CHAR(64) NOT NULL UNIQUE,
				key VARCHAR(16) NOT NULL UNIQUE,
				created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
				updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
			)
		`
			.then(() => undefined)
			.catch((err) => {
				schemaReadyPromise = null
				throw err
			})
	}
	await schemaReadyPromise
}
