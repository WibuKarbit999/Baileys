# Panduan Baileys (fork WibuKarbit999)

Panduan singkat pemakaian dan perawatan fork ini. Dokumentasi API lengkap tetap ada di
[docs/](docs/) (situs Mintlify) dan [baileys.wiki](https://baileys.wiki).

## Daftar isi

1. [Instalasi](#1-instalasi)
2. [Menyambung ke WhatsApp](#2-menyambung-ke-whatsapp)
3. [Mengirim pesan](#3-mengirim-pesan)
4. [Menerima pesan](#4-menerima-pesan)
5. [Update WhatsApp Web](#5-update-whatsapp-web)
6. [Menjalankan test](#6-menjalankan-test)
7. [Masalah umum](#7-masalah-umum)

## 1. Instalasi

Butuh Node.js >= 20.

```bash
npm install
```

Kalau memakai paket ini sebagai dependency di proyek lain:

```bash
npm install baileys
```

## 2. Menyambung ke WhatsApp

```ts
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from 'baileys'
import { Boom } from '@hapi/boom'

async function mulai() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info')
  const sock = makeWASocket({ auth: state })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      // Tampilkan qr, lalu scan dari WhatsApp > Perangkat tertaut
      console.log('QR:', qr)
    }
    if (connection === 'close') {
      const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode
      const harusSambungUlang = statusCode !== DisconnectReason.loggedOut
      if (harusSambungUlang) mulai()
    } else if (connection === 'open') {
      console.log('Terhubung')
    }
  })

  return sock
}
```

`auth_info/` menyimpan kunci Signal jangka panjang. Perlakukan seperti private key SSH:
jangan di-commit, jangan dibagikan, jangan ditempel ke tool AI.

## 3. Mengirim pesan

```ts
await sock.sendMessage('6281234567890@s.whatsapp.net', { text: 'Halo dari Baileys' })
```

Media:

```ts
await sock.sendMessage(jid, { image: { url: './foto.jpg' }, caption: 'Foto' })
```

## 4. Menerima pesan

```ts
sock.ev.on('messages.upsert', async ({ messages, type }) => {
  if (type !== 'notify') return
  for (const msg of messages) {
    if (!msg.message || msg.key.fromMe) continue
    const teks =
      msg.message.conversation ??
      msg.message.extendedTextMessage?.text
    if (teks) {
      await sock.sendMessage(msg.key.remoteJid!, { text: `Kamu bilang: ${teks}` })
    }
  }
})
```

## 5. Update WhatsApp Web

WhatsApp Web sering berubah. Pipeline di `scripts/wa/` mengecek dan menyelaraskan repo ini.

```bash
npm run wa:update            # cek: unduh bundle, diff, verifikasi proto
npm run wa:update -- --apply # terapkan revisi baru kalau aman
npm run proto:update         # rantai lengkap: sync proto, verifikasi, token, versi
```

Arti verdict `wa:update`:

| Verdict | Arti |
|---|---|
| `no-change` | Bundle sama dengan snapshot terakhir |
| `bump-only` | Hanya revisi berubah, tidak ada perubahan struktur |
| `bump-and-review` | Ada perubahan yang perlu ditinjau |
| `needs-work` | Ada field/query yang belum ada di repo, jalankan `proto:update` |
| `blocked` | Gagal mengunduh atau bundle tidak bisa diproses |

Snapshot bundle disimpan di `.wa-bundle/<revisi>/` (di-ignore git). Jadi folder itu boleh besar (ratusan MB), jangan dipindah ke repo.

## 6. Menjalankan test

Suite lengkap mewarisi test resmi Baileys dan cukup berat. Di mesin kecil, jalankan bertahap:

```bash
npm run test:utils   # src/__tests__/Utils
npm run test:socket  # src/__tests__/Socket
npm run test:proto   # src/__tests__/WAProto
npm run test:signal  # src/__tests__/Signal
npm run test:e2e     # end-to-end (butuh mock server bartender)
```

Kalau VPS kecil sampai OOM (heap habis), jangan jalankan semua sekaligus. Satu folder dalam satu proses sudah cukup.

## 7. Masalah umum

**QR terus muncul ulang.** `auth_info/` ditulis ulang tiap kali; pastikan `saveCreds` terpasang di `creds.update`.

**`connection closed` berulang.** Sering karena versi WhatsApp Web di repo tertinggal. Jalankan `npm run wa:update`, lalu cek verdict.

**Jest kehabisan memori (`JavaScript heap out of memory`).** Jalankan per folder seperti di bagian 6, atau naikkan heap: `NODE_OPTIONS=--max-old-space-size=2048 npm run test:utils`.

**`Cannot find module 'baileys-core'`.** Dependency native belum terpasang: jalankan `npm install` ulang.
