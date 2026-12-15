// Keeps src/Defaults/wap-dict.ts in step with the WhatsApp Web bundle.
// The bundle ships WAWapDict, so the token dictionaries and DICT_VERSION can be
// refreshed together with the rest of the client data instead of from an npm package.
// Usage: npm run sync:tokens [-- --check]
//   --check  exit 1 when the vendored file is stale instead of rewriting it

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { root } from './protobundle.mjs'

const target = join(root, 'src/Defaults/wap-dict.ts')
const checkOnly = process.argv.includes('--check')

const bundleDirectory = () => {
	if (process.env.PROTO_BUNDLE_DIR) return process.env.PROTO_BUNDLE_DIR
	const cache = join(root, '.wa-bundle')
	if (!existsSync(cache)) return undefined
	const revisions = readdirSync(cache)
		.filter(entry => /^\d+$/.test(entry))
		.sort()
	return revisions.length ? join(cache, revisions[revisions.length - 1]) : undefined
}

const directory = bundleDirectory()
if (!directory) {
	console.error('no bundle snapshot found, run npm run fetch:bundle or set PROTO_BUNDLE_DIR')
	process.exit(1)
}

const moduleOf = name => {
	for (const entry of readdirSync(directory)) {
		if (!entry.endsWith('.js')) continue
		const source = readFileSync(join(directory, entry), 'utf8')
		const at = source.indexOf(`__d("${name}"`)
		if (at === -1) continue
		const end = source.indexOf('\n__d(', at + 1)
		return source.slice(at, end === -1 ? undefined : end)
	}
	return undefined
}

const wap = moduleOf('WAWapDict')
if (!wap) {
	console.error(`WAWapDict not found in ${directory}`)
	process.exit(1)
}

const head = /var e=(\d+),l=(\[.*?\]),(\w)=\[/.exec(wap)
if (!head) {
	console.error('WAWapDict layout changed, update this script')
	process.exit(1)
}

const dictVersion = Number.parseInt(head[1], 10)
const single = JSON.parse(head[2])

// The four double byte dictionaries are declared in one statement and then ordered
// by `m=[s,u,c,d]`, so read the order rather than relying on the variable names.
const order = /m=\[([\w,]+)\]/.exec(wap)?.[1].split(',')
if (!order) {
	console.error('double byte dictionary order not found, update this script')
	process.exit(1)
}
const declared = Object.fromEntries(
	[...wap.slice(wap.indexOf(head[0])).matchAll(/(\w)=(\["(?:[^[\]]|"(?:[^"\\]|\\.)*")*\])/g)].map(entry => [
		entry[1],
		JSON.parse(entry[2])
	])
)
const doubles = order.map(name => {
	const value = declared[name]
	if (!value) {
		console.error(`double byte dictionary ${name} not found, update this script`)
		process.exit(1)
	}
	return value
})

const strings = (values, indent = '\t') => values.map(value => `${indent}${JSON.stringify(value)},`).join('\n')

const content = `// The WABinary token dictionaries (WAWapDict) from the WhatsApp Web bundle.
// Refresh with: npm run sync:tokens
// The bundle is the source of truth; do not edit by hand.

export const DICT_VERSION = ${dictVersion}

export const SINGLE_BYTE_TOKENS: string[] = [
${strings(single)}
]

export const DOUBLE_BYTE_TOKENS: string[][] = [
${doubles
	.map(dictionary => `\t[\n${strings(dictionary, '\t\t')}\n\t],`)
	.join('\n')}
]
`

const before = existsSync(target) ? readFileSync(target, 'utf8') : ''

if (before === content) {
	console.log(`wap-dict.ts is up to date (dict ${dictVersion}, ${single.length} single, ${doubles.length} double byte dictionaries).`)
	process.exit(0)
}

if (checkOnly) {
	console.error(`wap-dict.ts is stale against ${directory}; run npm run sync:tokens`)
	process.exitCode = 1
} else {
	writeFileSync(target, content)
	console.log(`wap-dict.ts updated from ${directory}: dict ${dictVersion}, ${single.length} single and ${doubles.length} double byte dictionaries.`)
}
