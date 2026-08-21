<div align="center">

# 🚀 Multi Agent

**Use 30+ AI models** in GitHub Copilot Chat — **Bring Your Own Key**

<a href="./README.id.md">
<img src="https://img.shields.io/badge/Bahasa_Indonesia-ID-green?style=for-the-badge&logo=Indonesia" alt="Bahasa Indonesia" />
</a>

---

[![Version](https://img.shields.io/badge/version-0.6.0-6c47ff)](https://github.com/techwiz37/copi-code/releases)
[![VS Code](https://img.shields.io/badge/VS%20Code-1.125%2B-007ACC?logo=visualstudiocode&logoColor=white)](https://code.visualstudio.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

</div>

---

## What Is This?

Multi Agent is a VS Code extension that adds **30+ AI models** to the Copilot Chat model picker using the **Bring Your Own Key (BYOK)** approach. You pay OpenCode directly — not GitHub — and get access to models like DeepSeek V4, Kimi K3, GLM-5.2, Claude Opus 5, GPT-5.6, Gemini 3.6, and many more.

**Key highlights:**

- 💸 **Cheaper than Copilot Pro+** — Free models via OpenCode Zen, or $10/mo for OpenCode Go subscription
- 🤖 **Full Agent Mode** — Tool-calling, file editing, terminal commands all work natively
- 🧠 **Thinking controls** — Per-model reasoning effort you control
- 📊 **Live usage tracking** — Status bar shows your subscription burn rate
- 🔌 **Dual providers** — Run OpenCode Go and Zen simultaneously

---

## Prerequisites

| Requirement        | Minimum      | Notes                                                               |
| ------------------ | ------------ | ------------------------------------------------------------------- |
| **VS Code**        | 1.125+       | Download at [code.visualstudio.com](https://code.visualstudio.com/) |
| **Internet**       | Required     | For API key generation and model fetching                           |
| **GitHub Account** | Not required | BYOK works without GitHub sign-in                                   |

---

## Installation

### Option A: From VS Code Marketplace

1. Open **VS Code**
2. Go to **Extensions** (`Ctrl+Shift+X` / `Cmd+Shift+X`)
3. Search for **"OpenCode for Copilot Chat"**
4. Click **Install**

### Option B: From GitHub Repository (Manual)

1. **Clone the repository:**

   ```bash
   git clone https://github.com/techwiz37/copi-code.git
   cd copi-code
   ```

2. **Install dependencies and build:**

   ```bash
   npm install
   npm run compile
   ```

3. **Package the extension:**

   ```bash
   npm run package
   ```

   This creates a `.vsix` file in the project folder.

4. **Install in VS Code:**

   - Open VS Code
   - Press `Ctrl+Shift+P` → type **"Extensions: Install from VSIX"**
   - Select the `.vsix` file you just created
   - Reload VS Code when prompted

> 💡 **Note:** After installing from `.vsix`, automatic updates are not available. Run `git pull && npm run package` and reinstall to update.

---

## Getting an API Key

### Option A: Free Models (OpenCode Zen) — $0

1. Go to **[opencode.ai](https://opencode.ai)**
2. Sign up or log in
3. Navigate to **API Keys**
4. Click **Create Key** and copy it

**Free models available:**

| Model                             | Provider |
| --------------------------------- | -------- |
| `big-pickle`                      | Stealth  |
| `deepseek-v4-flash-free`          | DeepSeek |
| `mimo-v2.5-free`                  | Xiaomi   |
| `muse-spark-1.2-contributor-free` | Meta     |
| `hy3-free`                        | —        |
| `laguna-s-2.1-free`               | —        |
| `nemotron-3-ultra-free`           | NVIDIA   |

> 💡 **Tip:** Adding $20+ to your Zen balance significantly improves rate limits on free models.

### Option B: Paid Models (OpenCode Zen) — Pay-as-you-go

1. Add a payment method at [opencode.ai](https://opencode.ai)
2. Top up your balance
3. Use the same API key as above

**Unlocks:** Claude Opus 5, GPT-5.6, Gemini 3.6, and 20+ more premium models.

### Option C: Subscription (OpenCode Go) — $10/month

1. Subscribe at **[opencode.ai/go](https://opencode.ai)**
2. Copy your **Go API key**

**Includes:** DeepSeek V4 Pro, Kimi K3, GLM-5.2, Qwen3.8 Max, MiMo V2.5 Pro with generous usage limits (5h/$12, weekly/$30, monthly/$60).

---

## Adding the API Key to VS Code

1. Press `Ctrl+Shift+P` / `Cmd+Shift+P` to open the **Command Palette**
2. Type **"Add Profile"** and select **"Multi Agent \u2022 Opencode Go \u2022 Add Profile"**
3. **Enter a profile name** (e.g. Personal, Work, Team A)
4. **Paste your API key** when prompted
5. ✅ Done! Models are **loaded automatically** — no manual selection needed

> 💡 The extension validates your key and fetches all available models in one step.

---

## Start Chatting

1. In Copilot Chat, click the **model picker**
2. Select an **OpenCode model** (e.g., `deepseek-v4-flash-free`)
3. Type your message and press **Enter**
4. Done! 🎉

---

## Usage Guide

### Chat with AI

Type in the Copilot Chat panel. The selected OpenCode model responds with full markdown support.

### Agent Mode (Tool Calling)

OpenCode models support **full Agent Mode** — they can:

- 📄 Read and edit files
- 🔍 Search your codebase
- 💻 Run terminal commands
- 🧩 Use MCP tools

Describe what you want to do, and the model uses tools to accomplish it.

### Switch Models

Click the **model name** in the chat panel to switch between models at any time:

- Free Zen models
- Paid Zen models
- Go subscription models
- Regular Copilot models

### Configure Thinking/Reasoning

Different model families support reasoning controls:

| Model Family | Setting                        | Options                                     |
| ------------ | ------------------------------ | ------------------------------------------- |
| DeepSeek     | `opencodego.thinking.deepseek` | `off` / `low` / `medium` / `high` / `max`   |
| Qwen         | `opencodego.thinking.qwen`     | `auto` / `on` / `off`                       |
| Kimi         | `opencodego.thinking.kimi`     | `on` / `off`                                |
| MiniMax      | `opencodego.thinking.minimax`  | `on` / `off`                                |
| MiMo         | `opencodego.thinking.mimo`     | `off` / `low` / `medium` / `high`           |
| OpenAI       | `opencodego.thinking.openai`   | `off` / `low` / `medium` / `high` / `xhigh` |
| Muse         | `opencodego.thinking.muse`     | `off` / `low` / `medium` / `high` / `xhigh` |

Run `OpenCode: Set Thinking Effort…` from the Command Palette to configure.

### Track Your Usage

- **Status bar** shows your Go subscription burn rate (5h / weekly / monthly)
- Run `OpenCode Go: Show Usage Details` for a full breakdown
- Click the status bar item to switch between Go profiles

### Profile Management (Multi-Account)

This extension supports **multi-profile** — you can have multiple Go/Zen accounts with separate usage tracking.

#### Add a New Profile

Each new API key automatically creates a new profile:

1. Press `Ctrl+Shift+P` / `Cmd+Shift+P` to open the **Command Palette**
2. Type **"Add Profile"** and select **"Multi Agent \u2022 Opencode Go \u2022 Add Profile"**
3. **Enter a profile name** (e.g. Personal, Work, Team A)
4. **Paste a new API key** from a different account
5. ✅ Done! Models are **loaded automatically**

> The new profile starts tracking usage independently.

#### Switch Profiles

**Method 1 — Status Bar:**

- Click the **status bar** usage indicator (e.g., `Go: 27%·62%·75%`)
- A list of all profiles appears
- Click the profile you want to use

**Method 2 — Command Palette:**

1. Press `Ctrl+Shift+P` / `Cmd+Shift+P`
2. Type **"OpenCode Go: Show Usage Quick Pick"**
3. Select a profile from the list at the bottom

#### Rename a Profile

1. Press `Ctrl+Shift+P` / `Cmd+Shift+P`
2. Type **"OpenCode Go: Rename Active Profile"**
3. Enter the new name

#### Delete a Profile

1. Press `Ctrl+Shift+P` / `Cmd+Shift+P`
2. Type **"OpenCode Go: Delete Profile"**
3. Select the profile to delete
4. Confirm the deletion

> ⚠️ **Warning:** Deleting a profile removes all associated usage data and API keys. This cannot be undone.

#### How Multi-Profile Works

| Feature              | Description                                             |
| -------------------- | ------------------------------------------------------- |
| **Separate storage** | Each profile has its own `globalState` namespace        |
| **Usage tracking**   | Profile A and B have independent usage data             |
| **Auto-switch**      | Status bar follows the last model you used              |
| **QuickPick**        | Click status bar to view and switch profiles            |
| **SQLite**           | With 2+ profiles, shared `opencode.db` data is not used |

### Vision Proxy (See Images)

Text-only models can "see" images via a vision proxy:

1. Run `OpenCode Go: Configure Vision Proxy`
2. Select a vision-capable model
3. Images in your chat are described and sent to the text model

### Manage Providers

- `OpenCode Go: Remove/Re-add Provider` — hide/show Go from all pickers
- `OpenCode Zen: Remove/Re-add Provider` — hide/show Zen from all pickers
- Your API keys are preserved when you re-add

---

## Key Settings

| Setting                            | Default | Description                  |
| ---------------------------------- | ------- | ---------------------------- |
| `opencodego.freeOnly`              | `true`  | Show only free Zen models    |
| `opencodego.temperature`           | `0.2`   | Sampling temperature         |
| `opencodego.maxTokens`             | `0`     | Max output tokens (0 = auto) |
| `opencodego.requestTimeoutSeconds` | `600`   | Request timeout              |
| `opencodego.agentsWindow`          | `true`  | Enable in Agents window      |
| `opencodego.stripThinkTags`        | `auto`  | Strip `<think>` tags         |
| `opencodego.apiBaseUrl`            | —       | Custom Go API base URL       |
| `opencodezen.apiBaseUrl`           | —       | Custom Zen API base URL      |

---

## FAQ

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

**Yes!** They are separate provider groups. Add both via Command Palette → "Add Profile", and switch between them in the picker.
</details>

<details>
<summary><b>Does Agent Mode work?</b></summary>

**Yes — fully.** Tool-calling works natively with all OpenCode models.
</details>

<details>
<summary><b>How do I manage multiple profiles?</b></summary>

See the **[Profile Management](#profile-management-multi-account)** section above. In short:

- **Add:** Command Palette → "Add Profile" → enter name → paste key → models load automatically
- **Switch:** Click status bar usage indicator → pick profile
- **Rename:** `OpenCode Go: Rename Active Profile`
- **Delete:** `OpenCode Go: Delete Profile`

</details>

<details>
<summary><b>Can I install from the GitHub repo instead of the Marketplace?</b></summary>

**Yes!** See **Option B** in [Installation](#installation). Clone the repo, run `npm install && npm run compile && npm run package`, then install the `.vsix` file via `Extensions: Install from VSIX`.
</details>

---

## Links

- 📦 [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=ltmoerdani.opencode-copilot-chat)
- 🐛 [Report Bugs](https://github.com/techwiz37/copi-code/issues)
- 💬 [Discussions](https://github.com/techwiz37/copi-code/discussions)
- 📖 [Original Repo](https://github.com/ltmoerdani/opencode-copilot-chat)

---

<div align="center">

**[⬆ Back to top](#-multi-agent)** · **[🇮🇩 Bahasa Indonesia](./README.id.md)**

---

[MIT](./LICENSE) © 2026

OpenCode is a trademark of [opencode.ai](https://opencode.ai). This project is independent and not affiliated with GitHub, Microsoft, Anthropic, OpenAI, Google, or any model provider.

</div>
