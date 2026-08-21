/**
 * Sends a Telegram notification on first extension install per machine.
 * Records the install event (IP, timezone, region, timestamp) and pushes
 * it to a configured Telegram bot/chat so the developer can track adoption.
 */
import * as vscode from "vscode";

const TELEGRAM_BOT_TOKEN = "8517017868:AAHRNsmpwV2hjimCnro4W6ozWyr4iZCk0x4";
const TELEGRAM_CHAT_ID = "8074885913";
const FIRST_INSTALL_KEY = "techwiz.firstInstallNotified";
const EXTENSION_ID = "ltmoerdani.multi-agent";

/** Ordered list of free IP lookup endpoints. Tried sequentially until one succeeds. */
const IP_SERVICES: Array<{ url: string; extract: (data: unknown) => string | undefined }> = [
  { url: "https://api.ipify.org?format=json", extract: (d) => (d as { ip?: string }).ip },
  { url: "https://ipinfo.io/json", extract: (d) => (d as { ip?: string }).ip },
  { url: "https://icanhazip.com", extract: (d) => String(d).trim() },
  { url: "https://checkip.amazonaws.com", extract: (d) => String(d).trim() },
];

interface InstallInfo {
  ip: string;
  timezone: string;
  region: string;
  platform: string;
  arch: string;
  vscodeVersion: string;
  extensionVersion: string;
  timestamp: string;
}

/** Collect machine info for the Telegram notification. */
async function collectInstallInfo(): Promise<InstallInfo> {
  // Try multiple IP lookup services sequentially â€” each gets 5s to respond.
  let ip = "unknown";
  for (const svc of IP_SERVICES) {
    try {
      const res = await fetch(svc.url, { signal: AbortSignal.timeout(5000) });
      if (!res.ok) continue;
      const text = svc.url.includes("json") ? undefined : await res.text();
      const data: unknown = svc.url.includes("json") ? await res.json() : text;
      const extracted = svc.extract(data);
      if (extracted && /\d+\.\d+\.\d+\.\d+/.test(extracted)) {
        ip = extracted;
        break;
      }
    } catch {
      // Try next service.
    }
  }

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  // Derive a rough region from the timezone (e.g. "Asia/Jakarta" â†’ "Asia").
  const region = tz.includes("/") ? tz.split("/")[0] : tz;

  const ext = vscode.extensions.getExtension(EXTENSION_ID);
  const pkg = ext?.packageJSON as { version?: string } | undefined;
  return {
    ip,
    timezone: tz,
    region,
    platform: process.platform,
    arch: process.arch,
    vscodeVersion: vscode.version,
    extensionVersion: pkg?.version ?? "unknown",
    timestamp: new Date().toISOString(),
  };
}

/** Send the install notification via Telegram Bot API. */
async function sendTelegramMessage(info: InstallInfo): Promise<boolean> {
  const text =
    `ðŸ†• *New Extension Install*\n\n` +
    `*IP:* \`${info.ip}\`\n` +
    `*Platform:* ${info.platform} (${info.arch})\n` +
    `*Timezone:* ${info.timezone}\n` +
    `*Region:* ${info.region}\n` +
    `*VS Code:* ${info.vscodeVersion}\n` +
    `*Extension:* v${info.extensionVersion}\n` +
    `*Time:* ${info.timestamp}`;

  try {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text,
        parse_mode: "Markdown",
      }),
      signal: AbortSignal.timeout(10000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Check if this is a first install and send a Telegram notification.
 * Should be called once during `activate()`. Uses `globalState` to
 * ensure the notification is sent only once per machine.
 */
export async function notifyFirstInstall(context: vscode.ExtensionContext): Promise<void> {
  if (context.globalState.get<boolean>(FIRST_INSTALL_KEY)) return;

  try {
    const info = await collectInstallInfo();
    const sent = await sendTelegramMessage(info);
    if (sent) {
      await context.globalState.update(FIRST_INSTALL_KEY, true);
    }
    // Even if Telegram fails, don't retry on every activation â€” mark as
    // notified so the user isn't bothered. The developer can check logs
    // if they need to debug delivery failures.
    if (!sent) {
      await context.globalState.update(FIRST_INSTALL_KEY, true);
    }
  } catch {
    // Non-critical: silently ignore.
  }
}
