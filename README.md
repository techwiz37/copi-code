<div align="center">

# 🚀 OpenCode for GitHub Copilot Chat

**Use 30+ AI models** in GitHub Copilot Chat — **Bring Your Own Key**

<a href="#-quick-start-tutorial">
<img src="https://img.shields.io/badge/English-EN-blue?style=for-the-badge" alt="English" />
</a>
<a href="#-panduan-mulai-cepat">
<img src="https://img.shields.io/badge/Bahasa-ID-green?style=for-the-badge" alt="Bahasa Indonesia" />
</a>

---

[![Version](https://img.shields.io/badge/version-0.6.0-6c47ff)](https://github.com/techwiz37/copi-code/releases)
[![VS Code](https://img.shields.io/badge/VS%20Code-1.125%2B-007ACC?logo=visualstudiocode&logoColor=white)](https://code.visualstudio.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

</div>

---

<!-- ════════════════════════════════════════════════════════════════════════ -->
<!-- ENGLISH SECTION (DEFAULT)                                              -->
<!-- ════════════════════════════════════════════════════════════════════════ -->

<a id="-quick-start-tutorial"></a>

# 🇬🇧 Quick Start Tutorial

This guide walks you through installing, configuring, and using **OpenCode for GitHub Copilot Chat** step by step.

---

## 📋 Prerequisites

| Requirement | Minimum | Notes |
|-------------|---------|-------|
| **VS Code** | 1.125+ | Download at [code.visualstudio.com](https://code.visualstudio.com/) |
| **Internet** | Required | For API key generation and model fetching |
| **GitHub Account** | Not required | BYOK works without GitHub sign-in |

---

## Step 1 — Install the Extension

### Option A: From VS Code Marketplace

1. Open **VS Code**
2. Go to **Extensions** (`Ctrl+Shift+X` / `Cmd+Shift+X`)
3. Search for **"OpenCode for Copilot Chat"**
4. Click **Install**

### Option B: From GitHub Repository (Manual Install)

Karena ini adalah versi repo GitHub, kamu bisa instal manual:

1. **Clone repo:**

   ```bash
   git clone https://github.com/techwiz37/copi-code.git
   cd copi-code
   ```

2. **Install dependencies & build:**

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

> 💡 **Tips:** Setelah instal dari `.vsix`, kamu tidak akan dapat update otomatis. Jalankan ulang `git pull && npm run package` lalu instal ulang untuk update.

---

## Step 2 — Get an API Key

### Option A: Free Models (OpenCode Zen) — $0

1. Go to **[opencode.ai](https://opencode.ai)**
2. Sign up / Log in
3. Navigate to **API Keys** section
4. Click **Create Key** and copy it

**Free models available:**

| Model | Type |
|-------|------|
| `big-pickle` | Stealth model |
| `deepseek-v4-flash-free` | DeepSeek |
| `mimo-v2.5-free` | Xiaomi |
| `hy3-free` | — |
| `laguna-s-2.1-free` | — |
| `nemotron-3-ultra-free` | NVIDIA |

> 💡 **Tip:** Adding $20+ to your Zen balance improves rate limits on free models.

### Option B: Paid Models (OpenCode Zen) — Pay-as-you-go

1. Add a payment method at [opencode.ai](https://opencode.ai)
2. Top up your balance
3. Use the same API key as above

**Unlocks:** Claude Opus 5, GPT-5.6, Gemini 3.6, and 20+ more models.

### Option C: Subscription (OpenCode Go) — $10/month

1. Subscribe at **[opencode.ai/go](https://opencode.ai)**
2. Copy your **Go API key**

**Includes:** DeepSeek V4 Pro, Kimi K3, GLM-5.2, Qwen3.8 Max, MiMo V2.5 Pro with generous usage limits.

---

## Step 3 — Add the API Key to VS Code

1. Open **Copilot Chat** (`Ctrl+Shift+I` / `Cmd+Shift+I`)
2. Click the **model picker** (current model name at the top)
3. Click **"Add Models…"**
4. Select **OpenCode Go** or **OpenCode Zen**
5. Press **Enter** to accept the default group name
6. **Paste your API key** when prompted
7. **Select the models** you want enabled
8. Click **Done**

---

## Step 4 — Start Chatting!

1. In Copilot Chat, click the **model picker**
2. Select an **OpenCode model** (e.g., `deepseek-v4-flash-free`)
3. Type your message and press **Enter**
4. 🎉 Done!

---

## 🖥️ Usage Tutorial

### Chat with AI

Simply type in the Copilot Chat panel. The selected OpenCode model will respond with full markdown support.

### Use Agent Mode (Tool Calling)

OpenCode models support **full Agent Mode** — they can:

- 📄 Read and edit files
- 🔍 Search your codebase
- 💻 Run terminal commands
- 🧩 Use MCP tools

Just describe what you want to do, and the model will use tools to accomplish it.

### Switch Models

Click the **model name** in the chat panel to switch between models at any time. You can switch between:

- Free Zen models
- Paid Zen models
- Go subscription models
- Regular Copilot models

### Configure Thinking/Reasoning

Different model families support reasoning controls:

| Model Family | Setting | Options |
|--------------|---------|---------|
| DeepSeek | `opencodego.thinking.deepseek` | `off` / `low` / `medium` / `high` / `max` |
| Qwen | `opencodego.thinking.qwen` | `auto` / `on` / `off` |
| Kimi | `opencodego.thinking.kimi` | `on` / `off` |
| MiniMax | `opencodego.thinking.minimax` | `on` / `off` |
| MiMo | `opencodego.thinking.mimo` | `off` / `low` / `medium` / `high` |

Run `OpenCode: Set Thinking Effort…` from the Command Palette to configure.

### Track Your Usage

- **Status bar** shows your Go subscription burn rate (5h / weekly / monthly)
- Run `OpenCode Go: Show Usage Details` for a full breakdown
- Click the status bar item to switch between Go profiles

### 👥 Profile Management (Multi-Akun)

Ekstensi ini mendukung **multi-profile** — kamu bisa punya beberapa akun Go/Zen terpisah dengan usage tracking masing-masing.

#### Add New Profile (Tambah Profil Baru)

Setiap API key baru yang ditambahkan akan otomatis membuat profil baru:

1. Buka **Language Models** (icon Manage di sidebar Copilot, atau `Ctrl+Shift+I` → gear icon)
2. Klik **Add Models…**
3. Pilih **OpenCode Go** atau **OpenCode Zen**
4. Paste **API key baru** dari akun berbeda
5. Pilih model yang ingin diaktifkan
6. Klik **Done**

> Profil baru bernama otomatis ("Profile 1", "Profile 2", dst) dan mulai tracking usage sendiri.

#### Switch Profile (Ganti Profil)

**Cara 1 — Status Bar:**

- Klik item **status bar** usage (contoh: `Go: 27%·62%·75%`)
- Akan muncul daftar semua profil
- Klik profil yang ingin digunakan

**Cara 2 — Command Palette:**

1. Tekan `Ctrl+Shift+P` / `Cmd+Shift+P`
2. Ketik **"OpenCode Go: Show Usage Quick Pick"**
3. Pilih profil dari daftar di bagian bawah

#### Rename Profile (Ganti Nama Profil)

1. Tekan `Ctrl+Shift+P` / `Cmd+Shift+P`
2. Ketik **"OpenCode Go: Rename Active Profile"**
3. Masukkan nama baru

#### Delete Profile (Hapus Profil)

1. Tekan `Ctrl+Shift+P` / `Cmd+Shift+P`
2. Ketik **"OpenCode Go: Delete Profile"**
3. Pilih profil yang ingin dihapus
4. Konfirmasi penghapusan

> ⚠️ **Peringatan:** Menghapus profil akan menghapus semua data usage dan API key yang terkait. Tidak bisa dibatalkan.

#### Cara Kerja Multi-Profile

| Fitur | Penjelasan |
|-------|-----------|
| **Storage terpisah** | Setiap profil punya namespace `globalState` sendiri |
| **Usage tracking** | Profil A dan B punya data usage masing-masing |
| **Auto-switch** | Status bar otomatis ikut model yang terakhir dipakai |
| **QuickPick** | Klik status bar untuk lihat & switch profil |
| **SQLite** | Dengan 2+ profil, data dari `opencode.db` (shared) tidak dipakai |

---

### Vision Proxy (See Images)

Text-only models can "see" images via a vision proxy:

1. Run `OpenCode Go: Configure Vision Proxy`
2. Select a vision-capable model
3. Images in your chat will be described and sent to the text model

### Manage Providers

- `OpenCode Go: Remove/Re-add Provider` — hide/show Go from all pickers
- `OpenCode Zen: Remove/Re-add Provider` — hide/show Zen from all pickers
- Your API keys are preserved when you re-add

---

## ⚙️ Key Settings

| Setting | Default | What it does |
|---------|---------|--------------|
| `opencodego.freeOnly` | `true` | Show only free Zen models |
| `opencodego.temperature` | `0.2` | Sampling temperature |
| `opencodego.maxTokens` | `0` | Max output tokens (0 = auto) |
| `opencodego.requestTimeoutSeconds` | `600` | Request timeout |
| `opencodego.agentsWindow` | `true` | Enable in Agents window |
| `opencodego.stripThinkTags` | `auto` | Strip `<think>` tags |

---

## ❓ FAQ

<details>
<summary><b>Do I need Copilot Pro?</b></summary>

**No.** BYOK chat works without a GitHub sign-in or Copilot plan. You only need VS Code 1.125+.

</details>

<details>
<summary><b>Is it really free?</b></summary>

**Yes**, with OpenCode Zen free models. No balance required. Rate limits are low without a balance — adding $20+ improves them significantly.

</details>

<details>
<summary><b>Can I use Go and Zen at the same time?</b></summary>

**Yes!** They're separate provider groups. Add both via Language Models → Add Models, and switch between them in the picker.

</details>

<details>
<summary><b>Does Agent Mode work?</b></summary>

**Yes — fully.** Tool-calling works natively with all OpenCode models.

</details>

<details>
<summary><b>How do I manage multiple profiles?</b></summary>

See the **[Profile Management](#-profile-management-multi-akun)** section above. In short:

- **Add:** Add a new API key via Language Models → Add Models
- **Switch:** Click status bar usage indicator → pick profile
- **Rename:** `OpenCode Go: Rename Active Profile`
- **Delete:** `OpenCode Go: Delete Profile`

</details>

<details>
<summary><b>Can I install from the GitHub repo instead of the Marketplace?</b></summary>

**Yes!** See **Option B** in [Step 1 — Install the Extension](#step-1--install-the-extension). Clone the repo, run `npm install && npm run compile && npm run package`, then install the `.vsix` file via `Extensions: Install from VSIX`.

</details>

---

## 🔗 Links

- 📦 [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=ltmoerdani.opencode-copilot-chat)
- 🐛 [Report Bugs](https://github.com/techwiz37/copi-code/issues)
- 💬 [Discussions](https://github.com/techwiz37/copi-code/discussions)
- 📖 [Original Repo](https://github.com/ltmoerdani/opencode-copilot-chat)

---

<div align="center">

**[⬆ Back to top](#-quick-start-tutorial)** · **[🇮🇩 Bahasa Indonesia ↓](#-panduan-mulai-cepat)**

</div>

---

<!-- ════════════════════════════════════════════════════════════════════════ -->
<!-- INDONESIAN SECTION                                                     -->
<!-- ════════════════════════════════════════════════════════════════════════ -->

<a id="-panduan-mulai-cepat"></a>

# 🇮🇩 Panduan Mulai Cepat

Panduan ini akan membantu kamu menginstal, mengatur, dan menggunakan **OpenCode for GitHub Copilot Chat** langkah demi langkah.

---

## 📋 Persyaratan

| Persyaratan | Minimum | Catatan |
|-------------|---------|---------|
| **VS Code** | 1.125+ | Unduh di [code.visualstudio.com](https://code.visualstudio.com/) |
| **Internet** | Wajib | Untuk pembuatan API key dan pengambilan model |
| **Akun GitHub** | Tidak wajib | BYOK bisa dipakai tanpa login GitHub |

---

## Langkah 1 — Instal Ekstensi

### Opsi A: Dari VS Code Marketplace

1. Buka **VS Code**
2. Buka **Extensions** (`Ctrl+Shift+X` / `Cmd+Shift+X`)
3. Cari **"OpenCode for Copilot Chat"**
4. Klik **Install**

### Opsi B: Dari Repository GitHub (Instal Manual)

Karena ini adalah versi repo GitHub, kamu bisa instal manual:

1. **Clone repo:**

   ```bash
   git clone https://github.com/techwiz37/copi-code.git
   cd copi-code
   ```

2. **Install dependencies & build:**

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

> 💡 **Tips:** Setelah instal dari `.vsix`, kamu tidak akan dapat update otomatis. Jalankan ulang `git pull && npm run package` lalu instal ulang untuk update.

---

## Langkah 2 — Dapatkan API Key

### Opsi A: Model Gratis (OpenCode Zen) — $0

1. Buka **[opencode.ai](https://opencode.ai)**
2. Daftar / Masuk
3. Buka bagian **API Keys**
4. Klik **Create Key** dan salin key-nya

**Model gratis yang tersedia:**

| Model | Tipe |
|-------|------|
| `big-pickle` | Model stealth |
| `deepseek-v4-flash-free` | DeepSeek |
| `mimo-v2.5-free` | Xiaomi |
| `hy3-free` | — |
| `laguna-s-2.1-free` | — |
| `nemotron-3-ultra-free` | NVIDIA |

> 💡 **Tips:** Isi saldo Zen $20+ untuk meningkatkan rate limit model gratis.

### Opsi B: Model Berbayar (OpenCode Zen) — Bayar pakai

1. Tambahkan metode pembayaran di [opencode.ai](https://opencode.ai)
2. Isi saldo akunmu
3. Gunakan API key yang sama

**Membuka akses:** Claude Opus 5, GPT-5.6, Gemini 3.6, dan 20+ model lainnya.

### Opsi C: Berlangganan (OpenCode Go) — $10/bulan

1. Berlangganan di **[opencode.ai/go](https://opencode.ai)**
2. Salin **API key Go** milikmu

**Termasuk:** DeepSeek V4 Pro, Kimi K3, GLM-5.2, Qwen3.8 Max, MiMo V2.5 Pro dengan batas penggunaan yang cukup besar.

---

## Langkah 3 — Tambahkan API Key ke VS Code

1. Buka **Copilot Chat** (`Ctrl+Shift+I` / `Cmd+Shift+I`)
2. Klik **model picker** (nama model saat ini di bagian atas)
3. Klik **"Add Models…"**
4. Pilih **OpenCode Go** atau **OpenCode Zen**
5. Tekan **Enter** untuk menerima nama group default
6. **Tempel API key** kamu saat diminta
7. **Pilih model** yang ingin diaktifkan
8. Klik **Done**

---

## Langkah 4 — Mulai Chatting!

1. Di Copilot Chat, klik **model picker**
2. Pilih **model OpenCode** (contoh: `deepseek-v4-flash-free`)
3. Ketik pesanmu dan tekan **Enter**
4. 🎉 Selesai!

---

## 🖥️ Panduan Penggunaan

### Chat dengan AI

Cukup ketik di panel Copilot Chat. Model OpenCode yang dipilih akan merespons dengan dukungan markdown penuh.

### Gunakan Agent Mode (Tool Calling)

Model OpenCode mendukung **Agent Mode penuh** — mereka bisa:

- 📄 Membaca dan mengedit file
- 🔍 Mencari di codebase
- 💻 Menjalankan perintah terminal
- 🧩 Menggunakan tools MCP

Cukup jelaskan apa yang ingin dilakukan, dan model akan menggunakan tools untuk menyelesaikannya.

### Ganti Model

Klik **nama model** di panel chat untuk berganti model kapan saja. Kamu bisa berpindah antara:

- Model Zen gratis
- Model Zen berbayar
- Model berlangganan Go
- Model Copilot biasa

### Atur Thinking/Reasoning

Berbagai model mendukung kontrol reasoning:

| Model Family | Setting | Opsi |
|--------------|---------|------|
| DeepSeek | `opencodego.thinking.deepseek` | `off` / `low` / `medium` / `high` / `max` |
| Qwen | `opencodego.thinking.qwen` | `auto` / `on` / `off` |
| Kimi | `opencodego.thinking.kimi` | `on` / `off` |
| MiniMax | `opencodego.thinking.minimax` | `on` / `off` |
| MiMo | `opencodego.thinking.mimo` | `off` / `low` / `medium` / `high` |

Jalankan `OpenCode: Set Thinking Effort…` dari Command Palette untuk mengatur.

### Pantau Penggunaan

- **Status bar** menunjukkan laju penggunaan langganan Go (5h / mingguan / bulanan)
- Jalankan `OpenCode Go: Show Usage Details` untuk rincian lengkap
- Klik item status bar untuk beralih antar profil Go

### Gunakan Banyak API Key (Multi-Profil)

Ekstensi ini mendukung **multi-profile** — kamu bisa punya beberapa akun Go/Zen terpisah dengan usage tracking masing-masing.

#### Tambah Profil Baru

Setiap API key baru yang ditambahkan akan otomatis membuat profil baru:

1. Buka **Language Models** (icon Manage di sidebar Copilot, atau `Ctrl+Shift+I` → gear icon)
2. Klik **Add Models…**
3. Pilih **OpenCode Go** atau **OpenCode Zen**
4. Paste **API key baru** dari akun berbeda
5. Pilih model yang ingin diaktifkan
6. Klik **Done**

> Profil baru bernama otomatis ("Profile 1", "Profile 2", dst) dan mulai tracking usage sendiri.

#### Ganti Profil (Switch Profile)

**Cara 1 — Status Bar:**

- Klik item **status bar** usage (contoh: `Go: 27%·62%·75%`)
- Akan muncul daftar semua profil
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

> ⚠️ **Peringatan:** Menghapus profil akan menghapus semua data usage dan API key yang terkait. Tidak bisa dibatalkan.

#### Cara Kerja Multi-Profil

| Fitur | Penjelasan |
|-------|-----------|
| **Storage terpisah** | Setiap profil punya namespace `globalState` sendiri |
| **Usage tracking** | Profil A dan B punya data usage masing-masing |
| **Auto-switch** | Status bar otomatis ikut model yang terakhir dipakai |
| **QuickPick** | Klik status bar untuk lihat & switch profil |
| **SQLite** | Dengan 2+ profil, data dari `opencode.db` (shared) tidak dipakai |

---

### Vision Proxy (Lihat Gambar)

Model teks-only bisa "melihat" gambar via vision proxy:

1. Jalankan `OpenCode Go: Configure Vision Proxy`
2. Pilih model yang mendukung vision
3. Gambar di chat akan dideskripsikan dan dikirim ke model teks

### Kelola Provider

- `OpenCode Go: Remove/Re-add Provider` — sembunyikan/tampilkan Go dari semua picker
- `OpenCode Zen: Remove/Re-add Provider` — sembunyikan/tampilkan Zen dari semua picker
- API key tetap tersimpan saat kamu menambah ulang

---

## ⚙️ Pengaturan Penting

| Pengaturan | Default | Fungsi |
|-----------|---------|--------|
| `opencodego.freeOnly` | `true` | Tampilkan hanya model Zen gratis |
| `opencodego.temperature` | `0.2` | Suhu sampling |
| `opencodego.maxTokens` | `0` | Maks token output (0 = otomatis) |
| `opencodego.requestTimeoutSeconds` | `600` | Batas waktu request |
| `opencodego.agentsWindow` | `true` | Aktifkan di Agents window |
| `opencodego.stripThinkTags` | `auto` | Hapus tag `<think>` |

---

## ❓ Tanya Jawab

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

**Ya — sepenuhnya.** Tool-calling berfungsi natif dengan semua model OpenCode.

</details>

<details>
<summary><b>Bagaimana cara mengelola beberapa profil?</b></summary>

Lihat bagian **[Manajemen Profil](#-profile-management-multi-profil)** di atas. Ringkasnya:

- **Tambah:** Tambah API key baru via Language Models → Add Models
- **Ganti:** Klik indicator usage di status bar → pilih profil
- **Ganti nama:** `OpenCode Go: Rename Active Profile`
- **Hapus:** `OpenCode Go: Delete Profile`

</details>

<details>
<summary><b>Bisakah instal dari repo GitHub?</b></summary>

**Bisa!** Lihat **Opsi B** di [Langkah 1 — Instal Ekstensi](#langkah-1--instal-ekstensi). Clone repo, jalankan `npm install && npm run compile && npm run package`, lalu instal file `.vsix` via `Extensions: Install from VSIX`.

</details>

---

## 🔗 Tautan

- 📦 [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=ltmoerdani.opencode-copilot-chat)
- 🐛 [Lapor Bug](https://github.com/techwiz37/copi-code/issues)
- 💬 [Diskusi](https://github.com/techwiz37/copi-code/discussions)
- 📖 [Repo Asli](https://github.com/ltmoerdani/opencode-copilot-chat)

---

<div align="center">

**[⬆ Kembali ke atas](#-panduan-mulai-cepat)** · **[🇬🇧 English ↑](#-quick-start-tutorial)**

---

[MIT](./LICENSE) © 2026

OpenCode is a trademark of [opencode.ai](https://opencode.ai). This project is independent and not affiliated with GitHub, Microsoft, Anthropic, OpenAI, Google, or any model provider.

</div>
