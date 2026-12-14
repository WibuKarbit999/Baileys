// Ported from elaina-baileys (https://github.com/rexxzyid/elaina-baileys),
// maintained by RexxHayanasi (@rexxhayanasidev/elaina-baileys), adapted for this repository.
// Adds the fields and types the WhatsApp Web bundle declares but WAProto is missing.
// The codegen is additive and idempotent: running it twice changes nothing the second time.
// Usage: npm run sync:proto  (reads the newest snapshot in .wa-bundle, or PROTO_BUNDLE_DIR)

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { closingBrace, diffBundle, loadBundle, readForkInterfaces, root } from './protobundle.mjs'

const LONG_KINDS = new Set(['INT64', 'UINT64', 'SINT64', 'FIXED64', 'SFIXED64'])
const UNSIGNED_KINDS = new Set(['UINT64', 'FIXED64'])

const WRITERS = {
	STRING: 'string',
	BYTES: 'bytes',
	BOOL: 'bool',
	INT32: 'int32',
	UINT32: 'uint32',
	SINT32: 'sint32',
	INT64: 'int64',
	UINT64: 'uint64',
	SINT64: 'sint64',
	FIXED32: 'fixed32',
	SFIXED32: 'sfixed32',
	FIXED64: 'fixed64',
	SFIXED64: 'sfixed64',
	FLOAT: 'float',
	DOUBLE: 'double',
	ENUM: 'int32'
}

const wireOf = kind => {
	if (kind === 'STRING' || kind === 'BYTES' || kind === 'MESSAGE') return 2
	if (kind === 'FIXED32' || kind === 'SFIXED32' || kind === 'FLOAT') return 5
	if (kind === 'FIXED64' || kind === 'SFIXED64' || kind === 'DOUBLE') return 1
	return 0
}

const tagOf = field => (field.id << 3) | wireOf(field.kind)
const leaf = name => name.split('.').pop()
const qualify = name => '$root.proto.' + name
const interfaceOf = name =>
	'proto.' +
	name
		.split('.')
		.slice(0, -1)
		.concat('I' + leaf(name))
		.join('.')

const encodeField = (field, indent) => {
	const p = ' '.repeat(indent)
	const tag = tagOf(field)
	if (field.repeated) {
		const write =
			field.kind === 'MESSAGE'
				? `${qualify(field.ref)}.encode(m.${field.name}[i], w.uint32(${tag}).fork()).ldelim();`
				: `w.uint32(${tag}).${WRITERS[field.kind]}(m.${field.name}[i]);`
		return `${p}if (m.${field.name} != null && m.${field.name}.length) {\n${p} for (var i = 0; i < m.${field.name}.length; ++i)\n${p} ${write}\n${p}}\n`
	}
	const write =
		field.kind === 'MESSAGE'
			? `${qualify(field.ref)}.encode(m.${field.name}, w.uint32(${tag}).fork()).ldelim();`
			: `w.uint32(${tag}).${WRITERS[field.kind]}(m.${field.name});`
	return `${p}if (m.${field.name} != null && Object.hasOwnProperty.call(m, "${field.name}"))\n${p} ${write}\n`
}

const decodeField = (field, indent) => {
	const p = ' '.repeat(indent)
	const read =
		field.kind === 'MESSAGE'
			? `${qualify(field.ref)}.decode(r, r.uint32(), undefined, n + 1)`
			: `r.${WRITERS[field.kind]}()`
	if (field.repeated) {
		return `${p}case ${field.id}: {\n${p} if (!(m.${field.name} && m.${field.name}.length))\n${p} m.${field.name} = [];\n${p} m.${field.name}.push(${read});\n${p} break;\n${p} }\n`
	}
	return `${p}case ${field.id}: {\n${p} m.${field.name} = ${read};\n${p} break;\n${p} }\n`
}

const coerce = (kind, expression) => {
	if (kind === 'STRING') return `String(${expression})`
	if (kind === 'BOOL') return `Boolean(${expression})`
	if (kind === 'INT32' || kind === 'SINT32' || kind === 'SFIXED32') return `${expression} | 0`
	if (kind === 'UINT32' || kind === 'FIXED32' || kind === 'ENUM') return `${expression} >>> 0`
	if (kind === 'FLOAT' || kind === 'DOUBLE') return `Number(${expression})`
	return expression
}

const fromField = (field, indent) => {
	const p = ' '.repeat(indent)
	const name = field.name
	if (field.repeated) {
		const item =
			field.kind === 'MESSAGE'
				? `${p} if (typeof d.${name}[i] !== "object")\n${p} throw TypeError(".proto.${name}: object expected");\n${p} m.${name}[i] = ${qualify(field.ref)}.fromObject(d.${name}[i], n + 1);\n`
				: `${p} m.${name}[i] = ${coerce(field.kind, `d.${name}[i]`)};\n`
		return `${p}if (d.${name}) {\n${p} if (!Array.isArray(d.${name}))\n${p} throw TypeError(".proto.${name}: array expected");\n${p} m.${name} = [];\n${p} for (var i = 0; i < d.${name}.length; ++i) {\n${item}${p} }\n${p}}\n`
	}
	if (field.kind === 'MESSAGE') {
		return `${p}if (d.${name} != null) {\n${p} if (typeof d.${name} !== "object")\n${p} throw TypeError(".proto.${name}: object expected");\n${p} m.${name} = ${qualify(field.ref)}.fromObject(d.${name}, n + 1);\n${p}}\n`
	}
	if (field.kind === 'BYTES') {
		return `${p}if (d.${name} != null) {\n${p} if (typeof d.${name} === "string")\n${p} $util.base64.decode(d.${name}, m.${name} = $util.newBuffer($util.base64.length(d.${name})), 0);\n${p} else if (d.${name}.length >= 0)\n${p} m.${name} = d.${name};\n${p}}\n`
	}
	if (LONG_KINDS.has(field.kind)) {
		const unsigned = UNSIGNED_KINDS.has(field.kind)
		return `${p}if (d.${name} != null) {\n${p} if ($util.Long)\n${p} (m.${name} = $util.Long.fromValue(d.${name})).unsigned = ${unsigned};\n${p} else if (typeof d.${name} === "string")\n${p} m.${name} = parseInt(d.${name}, 10);\n${p} else if (typeof d.${name} === "number")\n${p} m.${name} = d.${name};\n${p} else if (typeof d.${name} === "object")\n${p} m.${name} = new $util.LongBits(d.${name}.low >>> 0, d.${name}.high >>> 0).toNumber(${unsigned});\n${p}}\n`
	}
	return `${p}if (d.${name} != null) {\n${p} m.${name} = ${coerce(field.kind, 'd.' + name)};\n${p}}\n`
}

const toField = (field, indent) => {
	const p = ' '.repeat(indent)
	const name = field.name
	if (field.repeated) {
		const item =
			field.kind === 'MESSAGE'
				? `${qualify(field.ref)}.toObject(m.${name}[j], o)`
				: field.kind === 'BYTES'
					? `o.bytes === String ? $util.base64.encode(m.${name}[j], 0, m.${name}[j].length) : o.bytes === Array ? Array.prototype.slice.call(m.${name}[j]) : m.${name}[j]`
					: `m.${name}[j]`
		return `${p}if (m.${name} && m.${name}.length) {\n${p} d.${name} = [];\n${p} for (var j = 0; j < m.${name}.length; ++j) {\n${p} d.${name}[j] = ${item};\n${p} }\n${p}}\n`
	}
	const head = `${p}if (m.${name} != null && m.hasOwnProperty("${name}")) {\n`
	const tail = `${p} if (o.oneofs)\n${p} d._${name} = "${name}";\n${p}}\n`
	if (field.kind === 'MESSAGE') return head + `${p} d.${name} = ${qualify(field.ref)}.toObject(m.${name}, o);\n` + tail
	if (field.kind === 'BYTES')
		return (
			head +
			`${p} d.${name} = o.bytes === String ? $util.base64.encode(m.${name}, 0, m.${name}.length) : o.bytes === Array ? Array.prototype.slice.call(m.${name}) : m.${name};\n` +
			tail
		)
	if (LONG_KINDS.has(field.kind)) {
		const unsigned = UNSIGNED_KINDS.has(field.kind)
		return (
			head +
			`${p} if (typeof m.${name} === "number")\n${p} d.${name} = o.longs === String ? String(m.${name}) : m.${name};\n${p} else\n${p} d.${name} = o.longs === String ? longToString(m.${name}, ${unsigned}) : o.longs === Number ? longToNumber(m.${name}, ${unsigned}) : m.${name};\n` +
			tail
		)
	}
	return head + `${p} d.${name} = m.${name};\n` + tail
}

const tsTypeOf = field => {
	let type
	if (field.kind === 'MESSAGE') type = interfaceOf(field.ref)
	else if (field.kind === 'STRING') type = 'string'
	else if (field.kind === 'BYTES') type = 'Uint8Array'
	else if (field.kind === 'BOOL') type = 'boolean'
	else if (LONG_KINDS.has(field.kind)) type = 'number|Long'
	else type = 'number'
	return field.repeated ? `${type}[]` : type
}


const patchRuntime = (source, gaps, needed, specs) => {
	let src = source

	// The WAProto runtime file mixes indentation levels, so blocks are located by name and
	// balanced with brace matching instead of guessing from leading spaces.
	const methodBlock = (local, method) => {
		const header = src.match(new RegExp(`\\n( +)${local}\\.${method} = function ${method}\\(`))
		if (!header) throw new Error(`method not found: ${local}.${method}`)
		const open = header.index + header[0].length - 1
		return { open, close: closingBrace(src, open), indent: header[1].length }
	}

	const insertInMethod = (local, method, needlePattern, build) => {
		const { open, close, indent } = methodBlock(local, method)
		const region = src.slice(open, close)
		const needle = region.match(needlePattern)
		if (!needle) throw new Error(`anchor not found in ${local}.${method}`)
		const at = open + needle.index + 1
		const text = build(needle[1] ? needle[1].length : indent)
		src = src.slice(0, at) + text + src.slice(at)
	}

	const typeBlock = local => {
		const header = src.match(new RegExp(`\\n( +)(?:proto\\.)?${local} = \\(function\\(\\) \\{`))
		if (!header) throw new Error(`type block not found: ${local}`)
		const open = header.index + 1
		return { open, close: closingBrace(src, src.indexOf('{', open)), indent: header[1].length }
	}

	const insertInType = (local, needlePattern, build) => {
		const { open, close } = typeBlock(local)
		const region = src.slice(open, close)
		const needle = region.match(needlePattern)
		if (!needle) throw new Error(`anchor not found in ${local}`)
		const at = open + needle.index + 1
		const text = build(needle[1] ? needle[1].length : 0)
		src = src.slice(0, at) + text + src.slice(at)
	}

	const buildType = (name, fields, indent) => {

		const local = leaf(name)
		const owner = name.includes('.') ? leaf(name.split('.').slice(0, -1).join('.')) : 'proto'
		const p = ' '.repeat(indent)
		const out = []
		out.push(`${p}${owner}.${local} = (function() {\n\n`)
		out.push(
			`${p} function ${local}(p) {\n${p} if (p)\n${p} for (var ks = Object.keys(p), i = 0; i < ks.length; ++i)\n${p} if (p[ks[i]] != null && ks[i] !== "__proto__")\n${p} this[ks[i]] = p[ks[i]];\n${p} }\n\n`
		)
		for (const field of fields) out.push(`${p} ${local}.prototype.${field.name} = ${field.repeated ? '$util.emptyArray' : 'null'};\n`)
		out.push(`\n${p} let $oneOfFields;\n`)
		for (const field of fields.filter(entry => !entry.repeated)) {
			out.push(
				`\n${p} Object.defineProperty(${local}.prototype, "_${field.name}", {\n${p} get: $util.oneOfGetter($oneOfFields = ["${field.name}"]),\n${p} set: $util.oneOfSetter($oneOfFields)\n${p} });\n`
			)
		}
		out.push(`\n${p} ${local}.create = function create(properties) {\n${p} return new ${local}(properties);\n${p} };\n\n`)
		out.push(`${p} ${local}.encode = function encode(m, w) {\n${p} if (!w)\n${p} w = $Writer.create();\n`)
		for (const field of fields) out.push(encodeField(field, indent + 8))
		out.push(
			`${p} return w;\n${p} };\n\n`
		)
		out.push(
			`${p} ${local}.decode = function decode(r, l, e, n) {\n${p} if (!(r instanceof $Reader))\n${p} r = $Reader.create(r);\n${p} if (n === undefined)\n${p} n = 0;\n${p} if (n > $Reader.recursionLimit)\n${p} throw Error("maximum nesting depth exceeded");\n${p} var c = l === undefined ? r.len : r.pos + l, m = new ${qualify(name)}();\n${p} while (r.pos < c) {\n${p} var t = r.uint32();\n${p} if (t === e)\n${p} break;\n${p} switch (t >>> 3) {\n`
		)
		for (const field of fields) out.push(decodeField(field, indent + 12))
		out.push(`${p} default:\n${p} r.skipType(t & 7, n);\n${p} break;\n${p} }\n${p} }\n${p} return m;\n${p} };\n\n`)
		out.push(
			`${p} ${local}.fromObject = function fromObject(d, n) {\n${p} if (d instanceof ${qualify(name)})\n${p} return d;\n${p} if (n === undefined)\n${p} n = 0;\n${p} if (n > $util.recursionLimit)\n${p} throw Error("maximum nesting depth exceeded");\n${p} var m = new ${qualify(name)}();\n`
		)
		for (const field of fields) out.push(fromField(field, indent + 8))
		out.push(`${p} return m;\n${p} };\n\n`)
		out.push(`${p} ${local}.toObject = function toObject(m, o) {\n${p} if (!o)\n${p} o = {};\n${p} var d = {};\n`)
		if (fields.some(field => field.repeated)) {
			out.push(
				`${p} if (o.arrays || o.defaults) {\n` +
					fields
						.filter(field => field.repeated)
						.map(field => `${p} d.${field.name} = [];\n`)
						.join('') +
					`${p} }\n`
			)
		}
		for (const field of fields) out.push(toField(field, indent + 8))
		out.push(`${p} return d;\n${p} };\n\n`)
		out.push(`${p} ${local}.prototype.toJSON = function toJSON() {\n${p} return this.constructor.toObject(this, $protobuf.util.toJSONOptions);\n${p} };\n\n`)
		out.push(
			`${p} ${local}.getTypeUrl = function getTypeUrl(typeUrlPrefix) {\n${p} if (typeUrlPrefix === undefined) {\n${p} typeUrlPrefix = "type.googleapis.com";\n${p} }\n${p} return typeUrlPrefix + "/proto.${name}";\n${p} };\n\n`
		)
		out.push(`${p} return ${local};\n${p}})();\n\n`)
		return out.join('')
	}

	const addType = name => {
		const fields = specs.get(name)
		const parts = name.split('.')
		if (parts.length === 1) {
			const anchor = src.match(/\n(\s+)proto\.ReportingTokenInfo = \(function\(\) \{/)
			if (!anchor) throw new Error('top level anchor missing')
			const at = anchor.index + 1
			src = src.slice(0, at) + buildType(name, fields, anchor[1].length) + src.slice(at)
			return
		}
		const parent = parts[parts.length - 2]
		const parentMatch = src.match(new RegExp(`\\n( +)(?:proto\\.)?${parent} = \\(function\\(\\) \\{`))
		if (!parentMatch) throw new Error(`parent block not found: ${name}`)
		const open = parentMatch.index + 1
		const close = closingBrace(src, src.indexOf('{', open))
		const returns = [...src.slice(0, close).matchAll(new RegExp(`\\n( +)return ${parent};`, 'g'))]
		const last = returns[returns.length - 1]
		if (!last) throw new Error(`parent return anchor missing: ${name}`)
		const at = last.index + 1
		src = src.slice(0, at) + buildType(name, fields, parentMatch[1].length) + src.slice(at)
	}

	const addFields = (name, fields) => {
		const local = leaf(name)

		insertInType(local, /\n( +)let \$oneOfFields;/, indent =>
			fields.map(field => `${' '.repeat(indent)}${local}.prototype.${field.name} = ${field.repeated ? '$util.emptyArray' : 'null'};\n`).join('')
		)

		const singles = fields.filter(field => !field.repeated)
		if (singles.length) {
			const existing = src.match(new RegExp(`\\n( +)Object\\.defineProperty\\(${local}\\.prototype, "_`))
			insertInType(local, new RegExp(`\\n( +)${local}\\.create = function create\\(`), indent => {
				const width = existing ? existing[1].length : indent
				const p = ' '.repeat(width)
				return singles
					.map(
						field =>
							`${p}Object.defineProperty(${local}.prototype, "_${field.name}", {\n${p} get: $util.oneOfGetter($oneOfFields = ["${field.name}"]),\n${p} set: $util.oneOfSetter($oneOfFields)\n${p}});\n`
					)
					.join('')
			})
		}

		insertInMethod(local, 'encode', /\n( +)return w;/, indent => fields.map(field => encodeField(field, indent)).join(''))
		insertInMethod(local, 'decode', /\n( +)default:/, indent => fields.map(field => decodeField(field, indent)).join(''))
		insertInMethod(local, 'fromObject', /\n( +)return m;/, indent => fields.map(field => fromField(field, indent)).join(''))
		insertInMethod(local, 'toObject', /\n( +)return d;/, indent => fields.map(field => toField(field, indent)).join(''))
	}

	for (const name of [...needed].sort((a, b) => a.split('.').length - b.split('.').length)) addType(name)
	for (const gap of gaps) addFields(gap.type, gap.fields)
	return src
}

const patchTypings = (source, gaps, needed, specs) => {
	let src = source

	const anchorAt = match => ({
		open: match.index + match[0].length - 1,
		indent: match.index - src.lastIndexOf('\n', match.index) - 1
	})

	const findInterface = wanted => {
		const scope = []
		let depth = 0
		for (const match of src.matchAll(/namespace\s+([A-Za-z0-9_]+)\s*\{|interface\s+I([A-Za-z0-9_]+)\s*\{|\{|\}/g)) {
			if (match[0] === '}') {
				depth--
				while (scope.length && scope[scope.length - 1].depth >= depth) scope.pop()
				continue
			}
			if (match[2]) {
				const path = [...scope.map(entry => entry.name), match[2]].join('.').replace(/^proto\./, '')
				if (path === wanted) return anchorAt(match)
			} else if (match[1]) scope.push({ name: match[1], depth })
			depth++
		}
		return null
	}

	const findNamespace = wanted => {
		const scope = []
		let depth = 0
		for (const match of src.matchAll(/namespace\s+([A-Za-z0-9_]+)\s*\{|\{|\}/g)) {
			if (match[0] === '}') {
				depth--
				while (scope.length && scope[scope.length - 1].depth >= depth) scope.pop()
				continue
			}
			if (match[1]) {
				const path = [...scope.map(entry => entry.name), match[1]].join('.').replace(/^proto\./, '')
				if (path === wanted) return anchorAt(match)
				scope.push({ name: match[1], depth })
			}
			depth++
		}
		return null
	}

	const findClass = name => {
		const local = leaf(name)
		const hits = [...src.matchAll(new RegExp(`class ${local} implements I${local} \\{`, 'g'))]
		if (hits.length !== 1) return null
		return { open: hits[0].index + hits[0][0].length - 1, indent: hits[0].index - src.lastIndexOf('\n', hits[0].index) - 1 }
	}

	const buildTypings = (name, indent) => {
		const local = leaf(name)
		const fields = specs.get(name)
		const p = ' '.repeat(indent)
		const iface = interfaceOf(name)
		const declaration =
			`${p}interface I${local} {\n` + fields.map(field => `${p} ${field.name}?: (${tsTypeOf(field)}|null);\n`).join('') + `${p}}\n\n`
		const klass =
			`${p}class ${local} implements I${local} {\n` +
			`${p} constructor(p?: ${iface});\n` +
			fields.map(field => `${p} public ${field.name}?: (${tsTypeOf(field)}|null);\n`).join('') +
			fields.filter(field => !field.repeated).map(field => `${p} public _${field.name}?: "${field.name}";\n`).join('') +
			`${p} public static create(properties?: ${iface}): proto.${name};\n` +
			`${p} public static encode(m: ${iface}, w?: $protobuf.Writer): $protobuf.Writer;\n` +
			`${p} public static decode(r: ($protobuf.Reader|Uint8Array), l?: number): proto.${name};\n` +
			`${p} public static fromObject(d: { [k: string]: any }): proto.${name};\n` +
			`${p} public static toObject(m: proto.${name}, o?: $protobuf.IConversionOptions): { [k: string]: any };\n` +
			`${p} public toJSON(): { [k: string]: any };\n` +
			`${p} public static getTypeUrl(typeUrlPrefix?: string): string;\n` +
			`${p}}\n\n`
		return declaration + klass
	}

	for (const gap of gaps) {
		const iface = findInterface(gap.type)
		if (iface) {
			const p = ' '.repeat(iface.indent + 4)
			const lines = gap.fields.map(field => `${p}${field.name}?: (${tsTypeOf(field)}|null);\n`).join('')
			src = src.slice(0, iface.open + 1) + '\n' + lines.replace(/\n$/, '') + src.slice(iface.open + 1)
		}
		const klass = findClass(gap.type)
		if (klass) {
			const p = ' '.repeat(klass.indent + 4)
			const lines = gap.fields.map(field => `${p}public ${field.name}?: (${tsTypeOf(field)}|null);\n`).join('')
			src = src.slice(0, klass.open + 1) + '\n' + lines.replace(/\n$/, '') + src.slice(klass.open + 1)
		}
	}

	const ordered = [...needed].sort((a, b) => a.split('.').length - b.split('.').length)
	const deferred = []
	for (const name of ordered) {
		if (!name.includes('.')) {
			const at = src.indexOf(' interface IReportingTokenInfo {')
			src = src.slice(0, at) + buildTypings(name, 4) + src.slice(at)
			continue
		}
		const parent = name.split('.').slice(0, -1).join('.')
		const namespace = findNamespace(parent)
		if (!namespace) {
			deferred.push(name)
			continue
		}
		src = src.slice(0, namespace.open + 1) + '\n' + buildTypings(name, namespace.indent + 4) + src.slice(namespace.open + 1)
	}

	for (const name of deferred) {
		const parent = name.split('.').slice(0, -1).join('.')
		let namespace = findNamespace(parent)
		if (!namespace) {
			const local = leaf(parent)
			const hit = src.match(new RegExp(`class ${local} implements I${local} \\{`))
			if (!hit) throw new Error(`cannot place nested typing: ${name}`)
			const open = hit.index + hit[0].length - 1
			const end = closingBrace(src, open)
			const indent = hit.index - src.lastIndexOf('\n', hit.index) - 1
			const p = ' '.repeat(indent)
			src = src.slice(0, end + 1) + `\n\n${p}namespace ${local} {\n${p}}\n` + src.slice(end + 1)
			namespace = findNamespace(parent)
		}
		if (!namespace) throw new Error(`cannot place nested typing: ${name}`)
		src = src.slice(0, namespace.open + 1) + '\n' + buildTypings(name, namespace.indent + 4) + src.slice(namespace.open + 1)
	}

	return src
}

/**
 * WAProto is generated from the WhatsApp Web bundle. A second source - the
 * Android APK, via a gaps JSON file - can supply the same gap shape, so a
 * field only the Android client declares still gets patched in by this codegen
 * rather than by hand.
 */
const gapsFileAt = process.argv.indexOf('--gaps')
const gapsFile = gapsFileAt !== -1 ? process.argv[gapsFileAt + 1] : null

const load = async () => {
	if (!gapsFile) {
		const bundle = await loadBundle({ directory: process.env.PROTO_BUNDLE_DIR })
		const fork = readForkInterfaces()
		return { specs: bundle.specs, ...diffBundle(bundle, fork) }
	}
	let external
	try {
		external = JSON.parse(readFileSync(gapsFile, 'utf8'))
	} catch (error) {
		console.error(`cannot read gaps from ${gapsFile}: ${error.message}`)
		process.exit(1)
	}
	return {
		specs: new Map(Object.entries(external.specs ?? {})),
		missingMessage: [],
		gaps: external.gaps ?? [],
		needed: external.needed ?? []
	}
}

const { specs, missingMessage, gaps, needed } = await load()

/**
 * A Message field is reported as a bare name and id, without the kind or the
 * type it points at, so it cannot be generated from that alone. The bundle spec
 * for Message carries the rest, and every member of Message is a proto3
 * optional - a synthetic one-member oneof, exactly the shape addFields already
 * emits for every other type. Resolve them and let the same codegen run.
 */
if (missingMessage.length) {
	const spec = specs.get('Message') ?? []
	const byName = new Map(spec.map(field => [field.name, field]))
	const resolved = []
	const unresolved = []

	for (const [name, id] of missingMessage) {
		const field = byName.get(name)
		if (field && field.id === id) resolved.push(field)
		else unresolved.push([name, id])
	}

	if (unresolved.length) {
		console.error('Message fields the bundle spec does not describe; cannot generate:')
		for (const [name, id] of unresolved) console.error(` - ${name} (field ${id})`)
		process.exit(2)
	}

	gaps.unshift({ type: 'Message', fields: resolved })
}

if (!gaps.length && !needed.length) {
	console.log(gapsFile ? `No fields to patch from ${gapsFile}.` : 'WAProto already declares every field the bundle does.')
	process.exit(0)
}

const runtimePath = join(root, 'WAProto/index.js')
const typingsPath = join(root, 'WAProto/index.d.ts')

writeFileSync(runtimePath, patchRuntime(readFileSync(runtimePath, 'utf8'), gaps, needed, specs))
writeFileSync(typingsPath, patchTypings(readFileSync(typingsPath, 'utf8'), gaps, needed, specs))

const added = gaps.reduce((total, gap) => total + gap.fields.length, 0)
console.log(`Added ${added} fields across ${gaps.length} types and ${needed.length} new types.`)
for (const gap of gaps) console.log(` - ${gap.type}: ${gap.fields.map(field => field.name).join(', ')}`)
