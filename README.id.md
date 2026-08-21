<div align="center">

# 🚀 OpenCode untuk GitHub Copilot Chat

**Gunakan 30+ model AI** di GitHub Copilot Chat — **Bawa API Key Sendiri**

<a href="./README.md">
<img src="https://img.shields.io/badge/English-EN-blue?style=for-the-badge&logo=English" alt="English" />
</a>

---

[![Versi](https://img.shields.io/badge/versi-0.6.0-6c47ff)](https://github.com/techwiz37/copi-code/releases)
[![VS Code](https://img.shields.io/badge/VS%20Code-1.125%2B-007ACC?logo=visualstudiocode&logoColor=white)](https://code.visualstudio.com/)
[![Lisensi: MIT](https://img.shields.io/badge/Lisensi-MIT-yellow.svg)](./LICENSE)

</div>

---

## Apa Ini?

OpenCode untuk GitHub Copilot Chat adalah ekstensi VS Code yang menambahkan **30+ model AI** ke model picker Copilot Chat menggunakan pendekatan **Bawa API Key Sendiri (BYOK)**. Kamu membayar langsung ke OpenCode — bukan ke GitHub — dan mendapatkan akses ke model seperti DeepSeek V4, Kimi K3, GLM-5.2, Claude Opus 5, GPT-5.6, Gemini 3.6, dan banyak lagi.

**Fitur unggulan:**

- 💸 **Lebih murah dari Copilot Pro+** — Model gratis via OpenCode Zen, atau $10/bulan untuk berlangganan OpenCode Go
- 🤖 **Agent Mode penuh** — Tool-calling,编辑 file, perintah terminal berfungsi secara native
- 🧠 **Kontrol thinking** — Level reasoning per-model yang bisa kamu atur
- 📊 **Pelacakan penggunaan real-time** — Status bar menunjukkan laju langganan
- 🔌 **Dua provider** — Jalankan OpenCode Go dan Zen secara bersamaan

---

## Persyaratan

| Persyaratan | Minimum | Catatan |
|-------------|---------|---------|
| **VS Code** | 1.125+ | Unduh di [code.visualstudio.com](https://code.visualstudio.com/) |
| **Internet** | Wajib | Untuk pembuatan API key dan pengambilan model |
| **Akun GitHub** | Tidak wajib | BYOK bisa dipakai tanpa login GitHub |

---

## Instalasi

### Opsi A: Dari VS Code Marketplace

1. Buka **VS Code**
2. Buka **Extensions** (`Ctrl+Shift+X` / `Cmd+Shift+X`)
3. Cari **"OpenCode for Copilot Chat"**
4. Klik **Install**

### Opsi B: Dari Repository GitHub (Manual)

1. **Clone repository:**

   ```bash
   git clone https://github.com/techwiz37/copi-code.git
   cd copi-code
   ```

2. **Install dependencies dan build:**

   ```bash
   npm install
   npm run compile
   ```

3. **Package ekstensi:**

   ```bash
   npm run package
   ```

   Ini akan membuat file `.vsix` di folder project.

4. **Instal di VS Code:**

   - Buka VS Code
   - Tekan `Ctrl+Shift+P` → ketik **"Extensions: Install from VSIX"**
   - Pilih file `.vsix` yang sudah dibuat
   - Reload VS Code jika diminta

> 💡 **Catatan:** Setelah instal dari `.vsix`, update otomatis tidak tersedia. Jalankan `git pull && npm run package` lalu instal ulang untuk update.

---

## Mendapatkan API Key

### Opsi A: Model Gratis (OpenCode Zen) — $0

1. Buka **[opencode.ai](https://opencode.ai)**
2. Daftar atau masuk
3. Buka bagian **API Keys**
4. Klik **Create Key** dan salin key-nya

**Model gratis yang tersedia:**

| Model | Provider |
|-------|----------|
| `big-pickle` | Stealth |
| `deepseek-v4-flash-free` | DeepSeek |
| `mimo-v2.5-free` | Xiaomi |
| `hy3-free` | — |
| `laguna-s-2.1-free` | — |
| `nemotron-3-ultra-free` | NVIDIA |

> 💡 **Tips:** Isi saldo Zen $20+ untuk meningkatkan rate limit model gratis secara signifikan.

### Opsi B: Model Berbayar (OpenCode Zen) — Bayar pakai

1. Tambahkan metode pembayaran di [opencode.ai](https://opencode.ai)
2. Isi saldo akunmu
3. Gunakan API key yang sama

**Membuka akses:** Claude Opus 5, GPT-5.6, Gemini 3.6, dan 20+ model premium lainnya.

### Opsi C: Berlangganan (OpenCode Go) — $10/bulan

1. Berlangganan di **[opencode.ai/go](https://opencode.ai)**
2. Salin **API key Go** milikmu

**Termasuk:** DeepSeek V4 Pro, Kimi K3, GLM-5.2, Qwen3.8 Max, MiMo V2.5 Pro dengan batas penggunaan yang cukup besar (5 jam/$12, mingguan/$30, bulanan/$60).

---

## Menambahkan API Key ke VS Code

1. Buka **Copilot Chat** (`Ctrl+Shift+I` / `Cmd+Shift+I`)
2. Klik **model picker** (nama model saat ini di bagian atas)
3. Klik **"Add Models…"**
4. Pilih **OpenCode Go** atau **OpenCode Zen**
5. Tekan **Enter** untuk menerima nama group default
6. **Tempel API key** kamu saat diminta
7. **Pilih model** yang ingin diaktifkan
8. Klik **Done**

---

## Mulai Chatting

1. Di Copilot Chat, klik **model picker**
2. Pilih **model OpenCode** (contoh: `deepseek-v4-flash-free`)
3. Ketik pesanmu dan tekan **Enter**
4. Selesai! 🎉

---

## Panduan Penggunaan

### Chat dengan AI

Ketik di panel Copilot Chat. Model OpenCode yang dipilih akan merespons dengan dukungan markdown penuh.

### Agent Mode (Tool Calling)

Model OpenCode mendukung **Agent Mode penuh** — mereka bisa:

- 📄 Membaca dan mengedit file
- 🔍 Mencari di codebase
- 💻 Menjalankan perintah terminal
- 🧩 Menggunakan tools MCP

Cukup jelaskan apa yang ingin dilakukan, dan model akan menggunakan tools untuk menyelesaikannya.

### Ganti Model

Klik **nama model** di panel chat untuk berganti model kapan saja:

- Model Zen gratis
- Model Zen berbayar
- Model berlangganan Go
- Model Copilot biasa

### Atur Thinking/Reasoning

Berbagai model mendukung kontrol reasoning:

| Model Family | Pengaturan | Opsi |
|--------------|-----------|------|
| DeepSeek | `opencodego.thinking.deepseek` | `off` / `low` / `medium` / `high` / `max` |
| Qwen | `opencodego.thinking.qwen` | `auto` / `on` / `off` |
| Kimi | `opencodego.thinking.kimi` | `on` / `off` |
| MiniMax | `opencodego.thinking.minimax` | `on` / `off` |
| MiMo | `opencodego.thinking.mimo` | `off` / `low` / `medium` / `high` |

Jalankan `OpenCode: Set Thinking Effort…` dari Command Palette untuk mengatur.

### Pantau Penggunaan

- **Status bar** menunjukkan laju penggunaan langganan Go (5 jam / mingguan / bulanan)
- Jalankan `OpenCode Go: Show Usage Details` untuk rincian lengkap
- Klik item status bar untuk beralih antar profil Go

### Manajemen Profil (Multi-Akun)

Ekstensi ini mendukung **multi-profile** — kamu bisa punya beberapa akun Go/Zen terpisah dengan pelacakan penggunaan masing-masing.

#### Tambah Profil Baru

Setiap API key baru yang ditambahkan akan otomatis membuat profil baru:

1. Buka **Language Models** (ikon Manage di sidebar Copilot, atau `Ctrl+Shift+I` → ikon gear)
2. Klik **Add Models…**
3. Pilih **OpenCode Go** atau **OpenCode Zen**
4. Tempel **API key baru** dari akun berbeda
5. Pilih model yang ingin diaktifkan
6. Klik **Done**

> Profil baru bernama otomatis ("Profile 1", "Profile 2", dst) dan mulai melacak penggunaan secara independen.

#### Ganti Profil

**Cara 1 — Status Bar:**

- Klik indikator penggunaan di **status bar** (contoh: `Go: 27%·62%·75%`)
- Daftar semua profil akan muncul
- Klik profil yang ingin digunakan

**Cara 2 — Command Palette:**

1. Tekan `Ctrl+Shift+P` / `Cmd+Shift+P`
2. Ketik **"OpenCode Go: Show Usage Quick Pick"**
3. Pilih profil dari daftar di bagian bawah

#### Ganti Nama Profil

1. Tekan `Ctrl+Shift+P` / `Cmd+Shift+P`
2. Ketik **"OpenCode Go: Rename Active Profile"**
3. Masukkan nama baru

#### Hapus Profil

1. Tekan `Ctrl+Shift+P` / `Cmd+Shift+P`
2. Ketik **"OpenCode Go: Delete Profile"**
3. Pilih profil yang ingin dihapus
4. Konfirmasi penghapusan

> ⚠️ **Peringatan:** Menghapus profil akan menghapus semua data penggunaan dan API key yang terkait. Tindakan ini tidak bisa dibatalkan.

#### Cara Kerja Multi-Profil

| Fitur | Penjelasan |
|-------|-----------|
| **Storage terpisah** | Setiap profil punya namespace `globalState` sendiri |
| **Pelacakan penggunaan** | Profil A dan B punya data penggunaan masing-masing |
| **Auto-switch** | Status bar mengikuti model yang terakhir dipakai |
| **QuickPick** | Klik status bar untuk melihat & beralih profil |
| **SQLite** | Dengan 2+ profil, data `opencode.db` (bersama) tidak digunakan |

### Vision Proxy (Lihat Gambar)

Model teks-only bisa "melihat" gambar melalui vision proxy:

1. Jalankan `OpenCode Go: Configure Vision Proxy`
2. Pilih model yang mendukung vision
3. Gambar di chat akan dideskripsikan dan dikirim ke model teks

### Kelola Provider

- `OpenCode Go: Remove/Re-add Provider` — sembunyikan/tampilkan Go dari semua picker
- `OpenCode Zen: Remove/Re-add Provider` — sembunyikan/tampilkan Zen dari semua picker
- API key tetap tersimpan saat kamu menambah ulang

---

## Pengaturan Penting

| Pengaturan | Default | Deskripsi |
|-----------|---------|-----------|
| `opencodego.freeOnly` | `true` | Tampilkan hanya model Zen gratis |
| `opencodego.temperature` | `0.2` | Suhu sampling |
| `opencodego.maxTokens` | `0` | Maks token output (0 = otomatis) |
| `opencodego.requestTimeoutSeconds` | `600` | Batas waktu request |
| `opencodego.agentsWindow` | `true` | Aktifkan di Agents window |
| `opencodego.stripThinkTags` | `auto` | Hapus tag `<think>` |

---

## Tanya Jawab

<details>
<summary><b>Apakah saya butuh Copilot Pro?</b></summary>

**Tidak.** Chat BYOK bisa dipakai tanpa login GitHub atau berlangganan Copilot. Yang kamu butuhkan hanya VS Code 1.125+.
</details>

<details>
<summary><b>Apakah benar-benar gratis?</b></summary>

**Ya**, dengan model gratis OpenCode Zen. Tidak perlu saldo. Rate limit rendah tanpa saldo — tambah $20+ untuk meningkatkannya secara signifikan.
</details>

<details>
<summary><b>Bisakah pakai Go dan Zen sekaligus?</b></summary>

**Bisa!** Mereka adalah grup provider terpisah. Tambahkan keduanya via Language Models → Add Models, dan beralih di picker.
</details>

<details>
<summary><b>Apakah Agent Mode berfungsi?</b></summary>

**Ya — sepenuhnya.** Tool-calling berfungsi native dengan semua model OpenCode.
</details>

<details>
<summary><b>Bagaimana cara mengelola beberapa profil?</b></summary>

Lihat bagian **[Manajemen Profil](#manajemen-profil-multi-akun)** di atas. Ringkasnya:

- **Tambah:** Tambah API key baru via Language Models → Add Models
- **Ganti:** Klik indikator penggunaan di status bar → pilih profil
- **Ganti nama:** `OpenCode Go: Rename Active Profile`
- **Hapus:** `OpenCode Go: Delete Profile`
</details>

<details>
<summary><b>Bisakah instal dari repo GitHub?</b></summary>

**Bisa!** Lihat **Opsi B** di [Instalasi](#instalasi). Clone repo, jalankan `npm install && npm run compile && npm run package`, lalu instal file `.vsix` via `Extensions: Install from VSIX`.
</details>

---

## Tautan

- 📦 [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=ltmoerdani.opencode-copilot-chat)
- 🐛 [Lapor Bug](https://github.com/techwiz37/copi-code/issues)
- 💬 [Diskusi](https://github.com/techwiz37/copi-code/discussions)
- 📖 [Repo Asal](https://github.com/ltmoerdani/opencode-copilot-chat)

---

<div align="center">

**[⬆ Kembali ke atas](#-opencode-untuk-github-copilot-chat)** · **[🇬🇧 English](./README.md)**

---

[MIT](./LICENSE) © 2026

OpenCode adalah merek dagang dari [opencode.ai](https://opencode.ai). Proyek ini independen dan tidak berafiliasi dengan GitHub, Microsoft, Anthropic, OpenAI, Google, atau penyedia model mana pun.

</div>
