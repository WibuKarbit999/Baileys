// Build helper: compile TS -> JS into src/, lalu fix ekstensi import ESM.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const bin = name => join(root, 'node_modules', '.bin', process.platform === 'win32' ? `${name}.cmd` : name)
const entry = join(root, 'src', 'index.js')
const run = (cmd, args) => spawnSync(cmd, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' })

if (!existsSync(bin('tsc')) || !existsSync(bin('tsc-esm-fix'))) {
	if (existsSync(entry)) {
		console.log('[build] typescript tidak ada, tapi src/index.js sudah ada (prebuilt). Lewati build.')
		process.exit(0)
	}
	console.error(
		'\n[build] GAGAL: typescript/tsc-esm-fix tidak ke-install (devDependencies di-skip?) dan src/index.js belum ada.\n' +
			'Build di lokal: npm install && npm run build, lalu pakai npm pack / commit hasil build-nya.\n'
	)
	process.exit(1)
}

const tsc = run(bin('tsc'), ['-P', 'tsconfig.build.json'])
if (tsc.status !== 0) console.warn('[build] tsc melaporkan error tipe (lihat di atas); lanjut karena JS tetap di-emit.')

const fix = run(bin('tsc-esm-fix'), ['--tsconfig=tsconfig.build.json', '--ext=.js'])
if (fix.status !== 0) {
	console.error('[build] GAGAL: tsc-esm-fix error.')
	process.exit(1)
}

if (!existsSync(entry)) {
	console.error('[build] GAGAL: src/index.js tidak terbentuk.')
	process.exit(1)
}
console.log('[build] OK: src/index.js terbentuk.')
