import { createRequire } from 'node:module'

/**
 * Resolusi paket rilis `baileys` lama untuk tes rollback/backlog.
 *
 * Di monorepo asli, `baileys@7.0.0-rc14` datang sebagai devDependency milik
 * `baileys-core`, sehingga `require.resolve('baileys')` dari folder core
 * menunjuk ke rilis lama itu. Di repo ini paket root sudah bernama `baileys`,
 * jadi rilis lama dipasang dengan alias `baileys-old`
 * (`npm i -D baileys-old@npm:baileys@7.0.0-rc14`) dan dicari lewat helper ini.
 */
const resolveFromCore = (name: string): string | undefined => {
	const require = createRequire(import.meta.resolve('baileys-core'))
	try {
		return require.resolve(name)
	} catch {
		return undefined
	}
}

const candidateNames = ['baileys-old', 'baileys']
const missingMessage =
	'paket rilis lama baileys tidak ditemukan. Pasang dengan: npm i -D baileys-old@npm:baileys@7.0.0-rc14'

/** Path entri (`lib/index.js`) paket rilis lama. */
export const releaseBaileysEntry = (): string => {
	for (const name of candidateNames) {
		const resolved = resolveFromCore(name)
		if (resolved) return resolved
	}

	throw new Error(missingMessage)
}

/** `require` yang berakar di folder paket rilis lama, untuk mengambil libsignal-nya. */
export const releaseBaileysRequire = (): NodeRequire => {
	for (const name of candidateNames) {
		const resolved = resolveFromCore(name)
		if (resolved) return createRequire(resolved)
	}

	throw new Error(missingMessage)
}
