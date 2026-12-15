const cache = new Map<string, Promise<unknown>>()

const MESSAGES: Record<string, string> = {
	sharp: 'sharp is an optional dependency. Install it with: npm i sharp',
	'fluent-ffmpeg': 'fluent-ffmpeg is an optional dependency. Install it with: npm i fluent-ffmpeg'
}

const isMissingModule = (error: unknown, name: string) => {
	const code = (error as NodeJS.ErrnoException)?.code
	if (code !== 'ERR_MODULE_NOT_FOUND' && code !== 'MODULE_NOT_FOUND') {
		return false
	}

	const message = String((error as Error)?.message ?? '')
	return message.includes(`'${name}'`) || message.includes(`"${name}"`)
}

const loadOptional = (name: string): Promise<unknown> => {
	if (!cache.has(name)) {
		cache.set(
			name,
			(import(name) as Promise<{ default?: unknown }>).then(
				loaded => loaded?.default ?? loaded,
				(error: unknown) => {
					cache.delete(name)
					if (isMissingModule(error, name)) {
						throw new Error(MESSAGES[name] ?? `${name} is an optional dependency. Install it with: npm i ${name}`)
					}

					throw error
				}
			)
		)
	}

	return cache.get(name)!
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadSharp = (): Promise<any> => loadOptional('sharp') as Promise<any>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadFfmpeg = (): Promise<any> => loadOptional('fluent-ffmpeg') as Promise<any>

export const hasOptionalMedia = async (name: string): Promise<boolean> => {
	try {
		await loadOptional(name)
		return true
	} catch {
		return false
	}
}
