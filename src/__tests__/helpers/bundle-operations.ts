import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Reads the persisted w:mex operations (id by name) from a downloaded WhatsApp Web
 * bundle snapshot, so tests can check the query ids Baileys sends against the ones
 * the client actually serves. Returns null when no snapshot is available.
 */
export const readBundleOperations = (): Record<string, string> | null => {
	const cache = join(process.cwd(), '.wa-bundle')
	if (!existsSync(cache)) return null
	const revisions = readdirSync(cache)
		.filter(entry => /^\d+$/.test(entry))
		.sort()
	if (!revisions.length) return null
	const directory = process.env.PROTO_BUNDLE_DIR ?? join(cache, revisions[revisions.length - 1]!)

	const operations: Record<string, string> = {}
	for (const entry of readdirSync(directory)) {
		if (!entry.endsWith('.js')) continue
		const source = readFileSync(join(directory, entry), 'utf8')
		for (const match of source.matchAll(/params:\{id:"(\d+)",metadata:\{[^}]*\},name:"([A-Za-z0-9_]+)"/g)) {
			operations[match[2]!] = match[1]!
		}
	}

	return operationCount(operations) ? operations : null
}

const operationCount = (operations: Record<string, string>) => Object.keys(operations).length

export const describeBundleOperations = () =>
	readBundleOperations() ? 'uses the query id WA Web persists for the mutation' : 'skips the bundle check'
