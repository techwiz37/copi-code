/**
 * Auto-update checker — queries the GitHub releases API and shows a
 * non-intrusive notification when a newer version is available.
 *
 * Only checks once per VS Code session to avoid hammering the API.
 */
import * as vscode from "vscode";

const GITHUB_RELEASES_URL = "https://api.github.com/repos/techwizch/multi-agent/releases/latest";

const LAST_CHECK_KEY = "openCodeGo.lastUpdateCheck";
const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface GitHubRelease {
  tag_name: string;
  html_url: string;
  body?: string;
}

interface UpdateInfo {
  currentVersion: string;
  latestVersion: string;
  releaseUrl: string;
  releaseNotes: string;
}

async function fetchLatestRelease(): Promise<GitHubRelease | null> {
  try {
    const response = await fetch(GITHUB_RELEASES_URL, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "multi-agent-vscode",
      },
    });
    if (!response.ok) return null;
    return (await response.json()) as GitHubRelease;
  } catch {
    return null;
  }
}

function parseVersion(version: string): string {
  // Strip leading 'v' if present (e.g. "v1.2.3" -> "1.2.3")
  return version.startsWith("v") ? version.slice(1) : version;
}

function isNewerThan(current: string, latest: string): boolean {
  const cur = parseVersion(current).split(".").map(Number);
  const lat = parseVersion(latest).split(".").map(Number);
  for (let i = 0; i < Math.max(cur.length, lat.length); i++) {
    const c = cur[i] ?? 0;
    const l = lat[i] ?? 0;
    if (l > c) return true;
    if (l < c) return false;
  }
  return false;
}

function getExtensionVersion(): string {
  const ext = vscode.extensions.getExtension<unknown>("Techwiz.multi-agent");
  const pkg = ext?.packageJSON as { version?: string } | undefined;
  return pkg?.version ?? "0.0.0";
}

export function getLastCheckTimestamp(context: vscode.ExtensionContext): number {
  return context.globalState.get<number>(LAST_CHECK_KEY, 0);
}

export function setLastCheckTimestamp(context: vscode.ExtensionContext): void {
  context.globalState.update(LAST_CHECK_KEY, Date.now());
}

export async function checkForUpdates(context: vscode.ExtensionContext, quiet = false): Promise<UpdateInfo | null> {
  const lastCheck = getLastCheckTimestamp(context);
  if (!quiet && lastCheck > 0 && Date.now() - lastCheck < CHECK_INTERVAL_MS) {
    return null;
  }

  const release = await fetchLatestRelease();
  setLastCheckTimestamp(context);

  if (!release) return null;

  const currentVersion = getExtensionVersion();
  if (!isNewerThan(currentVersion, release.tag_name)) return null;

  return {
    currentVersion,
    latestVersion: parseVersion(release.tag_name),
    releaseUrl: release.html_url,
    releaseNotes: release.body ?? "",
  };
}

export async function showUpdateNotification(context: vscode.ExtensionContext): Promise<void> {
  const update = await checkForUpdates(context);
  if (!update) return;

  const viewAction = "View Release";
  const dismissAction = "Later";
  const choice = await vscode.window.showInformationMessage(
    `🎉 **Multi Agent Update Available!**\n\n` +
      `You are running **v${update.currentVersion}**. ` +
      `A newer **v${update.latestVersion}** is available.\n\n` +
      `Please update to enjoy the latest features and fixes!`,
    { modal: false },
    viewAction,
    dismissAction,
  );

  if (choice === viewAction) {
    await vscode.env.openExternal(vscode.Uri.parse(update.releaseUrl));
  }
}
