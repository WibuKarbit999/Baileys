// Ported from elaina-baileys (https://github.com/rexxzyid/elaina-baileys),
// maintained by RexxHayanasi (@rexxhayanasidev/elaina-baileys), adapted for this repository.
// Downloads the live WhatsApp Web bundle into a directory for offline analysis.

import { snapshotBundle } from './protobundle.mjs'

const target = process.argv[2] || process.env.PROTO_BUNDLE_DIR || '.wa-bundle/manual'

const meta = await snapshotBundle({
	directory: target,
	onProgress: (done, total) => {
		if (done % 100 === 0 || done === total) console.log(` ${done}/${total} chunk`)
	}
})

console.log(
	`Saved ${meta.saved} of ${meta.total} chunks for revision ${meta.revision} to ${target}${meta.failed ? `, ${meta.failed} failed` : ''}`
)
