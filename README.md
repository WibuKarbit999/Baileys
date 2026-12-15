<h1 align="center">
  <img src="Media/readme-banner.svg" alt="Baileys: library WhatsApp Web API dalam TypeScript" width="960">
</h1>

<p align="center">
  <b>Baileys</b> adalah library TypeScript (dengan inti Rust) untuk berinteraksi dengan WhatsApp Web API.
  Repo ini dikelola sendiri oleh <a href="https://github.com/WibuKarbit999">WibuKarbit999</a>.
</p>

<p align="center">
  <a href="PANDUAN.md">Panduan</a> ·
  <a href="#pemakaian">Pemakaian</a> ·
  <a href="#menjaga-versi-whatsapp-web">Update WhatsApp Web</a> ·
  <a href="#lisensi">Lisensi</a>
</p>

## Apa ini

Baileys berbicara langsung ke protokol WhatsApp Web lewat WebSocket biner (Noise/protobuf), tanpa browser atau Selenium. Dipakai untuk bot, integrasi, dan otomasi yang sah.

Fork ini mandiri dan tidak mengekspor ulang paket eksternal:

- **`WAProto/` ada di dalam repo ini.** Runtime protobuf dan typings-nya ikut di repository, dan ditambal langsung oleh `npm run sync:proto` saat WhatsApp Web menambah field atau tipe. Kamus token WABinary juga sudah di-vendor (`src/Defaults/wap-dict.ts`, diperbarui lewat `npm run sync:tokens`), jadi tidak perlu paket protobuf atau client-data eksternal.
- **Revisi klien dilacak langsung dari WhatsApp.** `fetchLatestBaileysVersion()` membaca `web.whatsapp.com/sw.js`, bukan rilis GitHub.

Dokumentasi lengkap ada di **[PANDUAN.md](PANDUAN.md)**.

## Menjaga versi WhatsApp Web

Pipeline update di `scripts/wa/` mengunduh bundle WhatsApp Web yang live, membandingkannya dengan snapshot terakhir, memeriksa permukaan protobuf dan situs pemanggilan `w:mex`, lalu bisa menaikkan revisi yang di-pin:

| Perintah | Fungsinya |
|---|---|
| `npm run wa:update` | Ambil bundle live, diff, verifikasi proto, dan laporkan verdict |
| `npm run wa:update -- --apply` | Sama, plus menulis ulang revisi yang di-pin jika verdict mengizinkan |
| `npm run sync:proto` | Tambal field dan tipe yang dideklarasikan bundle ke `WAProto/` |
| `npm run verify:proto` | Round-trip setiap field bundle lewat encoder |
| `npm run verify:mex` | Periksa setiap pemanggilan `w:mex` terhadap persisted query |
| `npm run sync:tokens` | Perbarui kamus token WABinary dari bundle |
| `npm run proto:update` | Semua di atas berurutan, lalu perbarui file versi |

Snapshot disimpan di `.wa-bundle/<revisi>/` (di-ignore git).

## Pemakaian

```bash
npm install
```

Contoh dasar mengirim pesan:

```ts
import makeWASocket, { useMultiFileAuthState } from 'baileys'

const { state, saveCreds } = await useMultiFileAuthState('auth_info')
const sock = makeWASocket({ auth: state })
sock.ev.on('creds.update', saveCreds)
```

Untuk menghubungkan ke WhatsApp asli, baca **[PANDUAN.md](PANDUAN.md)**.

## Test

Suite test dijalankan bertahap supaya tidak kehabisan memori di mesin kecil:

```bash
npm run test:utils     # test utilitas
npm run test:socket    # test socket
npm run test:signal    # test Signal (termasuk rollback ke rilis lama)
npm run test:proto     # test WAProto
npm run test:e2e       # test end-to-end (butuh mock server)
```

Semua suite memakai `--maxWorkers=1 --workerIdleMemoryLimit=400MB` supaya aman di VPS kecil.

Beberapa test butuh paket tambahan yang sudah ada di `devDependencies`:

- `audio-decode` — wajib untuk test waveform/durasi audio dan voice note.
- `baileys-old` (alias `baileys@7.0.0-rc14`) — dipakai test rollback/legacy-backlog sebagai pembanding rilis lama.
- `better-sqlite3`, `jimp`, `sharp`, `link-preview-js` — peer opsional yang dipakai sebagian jalur media dan auth.

## Kredit

Pipeline self-update diadaptasi dari **elaina-baileys** yang dikelola **RexxHayanasi** ([@rexxzyid/elaina-baileys](https://github.com/rexxzyid/elaina-baileys), npm `@rexxhayanasidev/elaina-baileys`). Skrip di `scripts/wa/` adalah salinan yang disesuaikan dari workflow tersebut, tetap di bawah ketentuannya. Detail lengkap ada di [NOTICE](NOTICE) dan [LICENSE](LICENSE).

## Lisensi

Dirilis di bawah **MIT License**. Teks lengkap ada di [LICENSE](LICENSE).

---

> **Disclaimer:** Proyek ini tidak berafiliasi dengan, tidak diasosiasikan dengan, tidak diotorisasi oleh, dan tidak didukung oleh WhatsApp atau anak perusahaannya. "WhatsApp" dan nama/merek terkait adalah merek dagang pemiliknya masing-masing.
>
> Maintainer tidak mendukung penggunaan aplikasi ini untuk melanggar Terms of Service WhatsApp. Gunakan dengan tanggung jawab sendiri. Jangan spam. Penggunaan stalkerware, pesan massal, atau otomasi yang melanggar aturan sangat tidak dianjurkan.
>
> Fork ini dikelola **WibuKarbit999** dan memakai pipeline update bundle WhatsApp Web. Versi bundle WhatsApp Web yang dipakai dapat dilihat di `src/Defaults/baileys-version.json`.
