/**
 * Multi-User Dashboard — Webview panel for managing multiple users,
 * viewing aggregated statistics, and team usage.
 *
 * @since 0.7.0
 */

import * as vscode from "vscode";
import type { MultiUserManager, UserProfile } from "./multiUserManager";

// ─── Message Types ───────────────────────────────────────────────────────────

interface DashboardMessage {
  command: string;
  data?: Record<string, string>;
  fingerprint?: string;
  name?: string;
  teamName?: string;
}

// ─── Dashboard Panel ─────────────────────────────────────────────────────────

export class MultiUserDashboard {
  private panel: vscode.WebviewPanel | undefined;
  private readonly disposables: vscode.Disposable[] = [];

  constructor(
    private readonly context: vscode.ExtensionContext,
    private readonly multiUserManager: MultiUserManager,
  ) {}

  /**
   * Show the multi-user dashboard.
   */
  show(): void {
    if (this.panel) {
      this.panel.reveal(vscode.ViewColumn.One);
      return;
    }

    this.panel = vscode.window.createWebviewPanel("multiUserDashboard", "Multi-User Dashboard", vscode.ViewColumn.One, {
      enableScripts: true,
      retainContextWhenHidden: true,
    });

    this.panel.webview.html = this.getWebviewContent();

    // Handle messages from the webview
    this.panel.webview.onDidReceiveMessage(
      async (message: DashboardMessage) => {
        switch (message.command) {
          case "refresh":
            if (this.panel) {
              this.panel.webview.html = this.getWebviewContent();
            }
            break;
          case "createUser":
            if (message.data) {
              await this.createUser(message.data);
            }
            if (this.panel) {
              this.panel.webview.html = this.getWebviewContent();
            }
            break;
          case "deleteUser":
            if (message.fingerprint) {
              this.multiUserManager.deleteProfile(message.fingerprint);
            }
            if (this.panel) {
              this.panel.webview.html = this.getWebviewContent();
            }
            break;
          case "setActiveUser":
            if (message.fingerprint) {
              await this.multiUserManager.setActiveProfile(message.fingerprint);
            }
            if (this.panel) {
              this.panel.webview.html = this.getWebviewContent();
            }
            break;
          case "createTeam":
            if (message.name) {
              this.multiUserManager.createTeam(message.name);
            }
            if (this.panel) {
              this.panel.webview.html = this.getWebviewContent();
            }
            break;
          case "addToTeam":
            if (message.teamName && message.fingerprint) {
              this.multiUserManager.addToTeam(message.teamName, message.fingerprint);
            }
            if (this.panel) {
              this.panel.webview.html = this.getWebviewContent();
            }
            break;
          case "removeFromTeam":
            if (message.teamName && message.fingerprint) {
              this.multiUserManager.removeFromTeam(message.teamName, message.fingerprint);
            }
            if (this.panel) {
              this.panel.webview.html = this.getWebviewContent();
            }
            break;
          case "syncAll":
            await this.multiUserManager.syncAllServerUsage();
            if (this.panel) {
              this.panel.webview.html = this.getWebviewContent();
            }
            break;
        }
      },
      undefined,
      this.disposables,
    );

    this.panel.onDidDispose(
      () => {
        this.panel = undefined;
      },
      null,
      this.disposables,
    );
  }

  /**
   * Create a new user via webview input.
   */
  private async createUser(data: { label: string; displayName?: string; email?: string; team?: string }): Promise<void> {
    const profile = this.multiUserManager.createProfile(data.label, {
      displayName: data.displayName,
      email: data.email,
      team: data.team,
      role: "user",
    });

    // Prompt for API key
    const apiKey = await vscode.window.showInputBox({
      prompt: `Enter OpenCode Go API key for ${data.label}`,
      password: true,
      placeHolder: "sk-...",
    });

    if (apiKey) {
      await this.multiUserManager.addApiKey(profile.fingerprint, apiKey, "opencodego", "Primary Key", true);
    }
  }

  /**
   * Generate the webview HTML content.
   */
  private getWebviewContent(): string {
    const profiles = this.multiUserManager.getProfiles();
    const teams = this.multiUserManager.getTeams();
    const aggregated = this.multiUserManager.getAggregatedUsage();

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
  <title>Multi-User Dashboard</title>
  <style>
    :root {
      --bg-primary: #1e1e1e;
      --bg-secondary: #252526;
      --bg-tertiary: #2d2d2d;
      --text-primary: #cccccc;
      --text-secondary: #969696;
      --accent: #007acc;
      --accent-hover: #0098ff;
      --success: #4ec9b0;
      --warning: #dcdcaa;
      --error: #f14c4c;
      --border: #3c3c3c;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
      background: var(--bg-primary);
      color: var(--text-primary);
      padding: 20px;
      line-height: 1.5;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
    }

    .header h1 {
      font-size: 24px;
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      gap: 8px;
    }

    .btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      transition: background 0.2s;
    }

    .btn-primary {
      background: var(--accent);
      color: white;
    }

    .btn-primary:hover {
      background: var(--accent-hover);
    }

    .btn-secondary {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border);
    }

    .btn-secondary:hover {
      background: var(--border);
    }

    .btn-danger {
      background: var(--error);
      color: white;
    }

    .btn-danger:hover {
      background: #d32f2f;
    }

    .btn-sm {
      padding: 4px 8px;
      font-size: 12px;
    }

    .section {
      margin-bottom: 24px;
    }

    .section-title {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 12px;
      color: var(--text-primary);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .stat-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 16px;
    }

    .stat-label {
      font-size: 12px;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 4px;
    }

    .stat-value {
      font-size: 24px;
      font-weight: 600;
      color: var(--accent);
    }

    .stat-sub {
      font-size: 12px;
      color: var(--text-secondary);
      margin-top: 4px;
    }

    .users-table {
      width: 100%;
      border-collapse: collapse;
      background: var(--bg-secondary);
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid var(--border);
    }

    .users-table th,
    .users-table td {
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid var(--border);
    }

    .users-table th {
      background: var(--bg-tertiary);
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-secondary);
    }

    .users-table tr:last-child td {
      border-bottom: none;
    }

    .users-table tr:hover td {
      background: var(--bg-tertiary);
    }

    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 500;
    }

    .badge-active {
      background: rgba(78, 201, 176, 0.2);
      color: var(--success);
    }

    .badge-inactive {
      background: rgba(150, 150, 150, 0.2);
      color: var(--text-secondary);
    }

    .badge-admin {
      background: rgba(0, 122, 204, 0.2);
      color: var(--accent);
    }

    .badge-user {
      background: rgba(150, 150, 150, 0.2);
      color: var(--text-secondary);
    }

    .progress-bar {
      width: 100%;
      height: 6px;
      background: var(--bg-tertiary);
      border-radius: 3px;
      overflow: hidden;
      margin-top: 8px;
    }

    .progress-fill {
      height: 100%;
      background: var(--accent);
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    .progress-fill.warning {
      background: var(--warning);
    }

    .progress-fill.danger {
      background: var(--error);
    }

    .team-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
    }

    .team-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .team-name {
      font-size: 16px;
      font-weight: 600;
    }

    .team-members {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .member-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      background: var(--bg-tertiary);
      border-radius: 16px;
      font-size: 12px;
    }

    .member-avatar {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--accent);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 10px;
      font-weight: 600;
      color: white;
    }

    .empty-state {
      text-align: center;
      padding: 40px;
      color: var(--text-secondary);
    }

    .empty-state-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .modal-overlay {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 1000;
      align-items: center;
      justify-content: center;
    }

    .modal-overlay.active {
      display: flex;
    }

    .modal {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 24px;
      width: 400px;
      max-width: 90%;
    }

    .modal-title {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 16px;
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-label {
      display: block;
      font-size: 13px;
      color: var(--text-secondary);
      margin-bottom: 6px;
    }

    .form-input {
      width: 100%;
      padding: 8px 12px;
      background: var(--bg-tertiary);
      border: 1px solid var(--border);
      border-radius: 4px;
      color: var(--text-primary);
      font-size: 14px;
    }

    .form-input:focus {
      outline: none;
      border-color: var(--accent);
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 24px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>👥 Multi-User Dashboard</h1>
    <div class="header-actions">
      <button class="btn btn-secondary" onclick="refresh()">🔄 Refresh</button>
      <button class="btn btn-primary" onclick="showCreateUserModal()">+ Add User</button>
      <button class="btn btn-primary" onclick="showCreateTeamModal()">+ Create Team</button>
    </div>
  </div>

  <!-- Aggregated Stats -->
  <div class="section">
    <h2 class="section-title">📊 Aggregated Statistics</h2>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Total Users</div>
        <div class="stat-value">${profiles.length}</div>
        <div class="stat-sub">${aggregated.activeUsers} active</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Cost</div>
        <div class="stat-value">$${aggregated.totalCost.toFixed(2)}</div>
        <div class="stat-sub">Across all users</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Requests</div>
        <div class="stat-value">${aggregated.totalRequests.toLocaleString()}</div>
        <div class="stat-sub">Today + Yesterday</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Session Usage</div>
        <div class="stat-value">$${aggregated.periodCosts.session.toFixed(2)}</div>
        <div class="stat-sub">Last 5 hours</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Weekly Usage</div>
        <div class="stat-value">$${aggregated.periodCosts.weekly.toFixed(2)}</div>
        <div class="stat-sub">This week</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Monthly Usage</div>
        <div class="stat-value">$${aggregated.periodCosts.monthly.toFixed(2)}</div>
        <div class="stat-sub">This month</div>
      </div>
    </div>
  </div>

  <!-- Users Table -->
  <div class="section">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
      <h2 class="section-title" style="margin-bottom: 0;">👥 Users</h2>
      <button class="btn btn-secondary btn-sm" onclick="syncAll()">🔄 Sync All</button>
    </div>
    ${
      profiles.length === 0
        ? `
      <div class="empty-state">
        <div class="empty-state-icon">👤</div>
        <p>No users configured yet.</p>
        <p>Click "Add User" to get started.</p>
      </div>
    `
        : `
      <table class="users-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>API Keys</th>
            <th>Session</th>
            <th>Weekly</th>
            <th>Monthly</th>
            <th>Last Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${profiles
            .map((profile) => {
              const usage = this.multiUserManager.getUserUsage(profile.fingerprint);
              const apiKeys = this.multiUserManager.getApiKeys({ userProfileFingerprint: profile.fingerprint });
              const sessionPercent = usage?.session.percent ?? 0;
              const weeklyPercent = usage?.weekly.percent ?? 0;
              const monthlyPercent = usage?.monthly.percent ?? 0;
              const lastActive = profile.lastAccessedAt ? new Date(profile.lastAccessedAt).toLocaleDateString() : "Never";
              const isActive = profile.isActive;

              return `
              <tr>
                <td>
                  <div style="display: flex; align-items: center; gap: 10px;">
                    <div class="member-avatar">${(profile.displayName ?? profile.label).charAt(0).toUpperCase()}</div>
                    <div>
                      <div style="font-weight: 500;">${profile.displayName ?? profile.label}</div>
                      <div style="font-size: 12px; color: var(--text-secondary);">${profile.email ?? profile.fingerprint.slice(0, 16) + "..."}</div>
                    </div>
                  </div>
                </td>
                <td><span class="badge badge-${profile.role === "admin" ? "admin" : "user"}">${profile.role ?? "user"}</span></td>
                <td>${apiKeys.length}</td>
                <td>
                  <div>$${(usage?.session.spent ?? 0).toFixed(2)} / $${(usage?.session.limit ?? 0).toFixed(2)}</div>
                  <div class="progress-bar"><div class="progress-fill ${sessionPercent > 80 ? "danger" : sessionPercent > 60 ? "warning" : ""}" style="width: ${sessionPercent}%"></div></div>
                </td>
                <td>
                  <div>$${(usage?.weekly.spent ?? 0).toFixed(2)} / $${(usage?.weekly.limit ?? 0).toFixed(2)}</div>
                  <div class="progress-bar"><div class="progress-fill ${weeklyPercent > 80 ? "danger" : weeklyPercent > 60 ? "warning" : ""}" style="width: ${weeklyPercent}%"></div></div>
                </td>
                <td>
                  <div>$${(usage?.monthly.spent ?? 0).toFixed(2)} / $${(usage?.monthly.limit ?? 0).toFixed(2)}</div>
                  <div class="progress-bar"><div class="progress-fill ${monthlyPercent > 80 ? "danger" : monthlyPercent > 60 ? "warning" : ""}" style="width: ${monthlyPercent}%"></div></div>
                </td>
                <td>${lastActive}</td>
                <td>
                  <div style="display: flex; gap: 4px;">
                    ${isActive ? '<span class="badge badge-active">Active</span>' : `<button class="btn btn-secondary btn-sm" onclick="setActive('${profile.fingerprint}')">Activate</button>`}
                    <button class="btn btn-danger btn-sm" onclick="deleteUser('${profile.fingerprint}')">Delete</button>
                  </div>
                </td>
              </tr>
            `;
            })
            .join("")}
        </tbody>
      </table>
    `
    }
  </div>

  <!-- Teams Section -->
  <div class="section">
    <h2 class="section-title">🏢 Teams</h2>
    ${
      teams.size === 0
        ? `
      <div class="empty-state">
        <div class="empty-state-icon">🏢</div>
        <p>No teams created yet.</p>
        <p>Click "Create Team" to group users.</p>
      </div>
    `
        : Array.from(teams.entries())
            .map(([teamName, memberFingerprints]) => {
              const members = memberFingerprints
                .map((fp) => profiles.find((p) => p.fingerprint === fp))
                .filter((p): p is UserProfile => p !== undefined);

              const teamUsage = this.multiUserManager.getTeamUsageSummary(teamName);

              return `
            <div class="team-card">
              <div class="team-header">
                <div class="team-name">🏢 ${teamName}</div>
                <div>
                  <span style="font-size: 12px; color: var(--text-secondary);">${members.length} members</span>
                </div>
              </div>
              <div class="team-members">
                ${members
                  .map(
                    (m) => `
                  <div class="member-chip">
                    <div class="member-avatar">${(m.displayName ?? m.label).charAt(0).toUpperCase()}</div>
                    <span>${m.displayName ?? m.label}</span>
                    <button class="btn btn-danger btn-sm" style="padding: 2px 6px; font-size: 10px;" onclick="removeFromTeam('${teamName}', '${m.fingerprint}')">×</button>
                  </div>
                `,
                  )
                  .join("")}
              </div>
              ${
                teamUsage
                  ? `
                <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border);">
                  <div style="display: flex; gap: 16px; font-size: 13px;">
                    <span>Total: $${teamUsage.aggregated.totalCost.toFixed(2)}</span>
                    <span>Active: ${teamUsage.aggregated.activeUsers}/${members.length}</span>
                    <span>Session: $${teamUsage.aggregated.periodCosts.session.toFixed(2)}</span>
                  </div>
                </div>
              `
                  : ""
              }
            </div>
          `;
            })
            .join("")
    }
  </div>

  <!-- Create User Modal -->
  <div class="modal-overlay" id="createUserModal">
    <div class="modal">
      <div class="modal-title">Create New User</div>
      <div class="form-group">
        <label class="form-label">User Label *</label>
        <input type="text" class="form-input" id="userLabel" placeholder="e.g., John Doe">
      </div>
      <div class="form-group">
        <label class="form-label">Display Name</label>
        <input type="text" class="form-input" id="userDisplayName" placeholder="e.g., John">
      </div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input type="email" class="form-input" id="userEmail" placeholder="john@example.com">
      </div>
      <div class="form-group">
        <label class="form-label">Team</label>
        <input type="text" class="form-input" id="userTeam" placeholder="e.g., Engineering">
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" onclick="hideCreateUserModal()">Cancel</button>
        <button class="btn btn-primary" onclick="createUser()">Create User</button>
      </div>
    </div>
  </div>

  <!-- Create Team Modal -->
  <div class="modal-overlay" id="createTeamModal">
    <div class="modal">
      <div class="modal-title">Create New Team</div>
      <div class="form-group">
        <label class="form-label">Team Name *</label>
        <input type="text" class="form-input" id="teamName" placeholder="e.g., Engineering">
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" onclick="hideCreateTeamModal()">Cancel</button>
        <button class="btn btn-primary" onclick="createTeam()">Create Team</button>
      </div>
    </div>
  </div>

  <script>
    const vscode = acquireVsCodeApi();

    function refresh() {
      vscode.postMessage({ command: 'refresh' });
    }

    function showCreateUserModal() {
      document.getElementById('createUserModal').classList.add('active');
    }

    function hideCreateUserModal() {
      document.getElementById('createUserModal').classList.remove('active');
    }

    function showCreateTeamModal() {
      document.getElementById('createTeamModal').classList.add('active');
    }

    function hideCreateTeamModal() {
      document.getElementById('createTeamModal').classList.remove('active');
    }

    function createUser() {
      const label = document.getElementById('userLabel').value;
      if (!label) {
        alert('User label is required');
        return;
      }

      vscode.postMessage({
        command: 'createUser',
        data: {
          label,
          displayName: document.getElementById('userDisplayName').value,
          email: document.getElementById('userEmail').value,
          team: document.getElementById('userTeam').value,
        }
      });

      hideCreateUserModal();
    }

    function createTeam() {
      const name = document.getElementById('teamName').value;
      if (!name) {
        alert('Team name is required');
        return;
      }

      vscode.postMessage({ command: 'createTeam', name });
      hideCreateTeamModal();
    }

    function deleteUser(fingerprint) {
      if (confirm('Are you sure you want to delete this user?')) {
        vscode.postMessage({ command: 'deleteUser', fingerprint });
      }
    }

    function setActive(fingerprint) {
      vscode.postMessage({ command: 'setActiveUser', fingerprint });
    }

    function removeFromTeam(teamName, fingerprint) {
      vscode.postMessage({ command: 'removeFromTeam', teamName, fingerprint });
    }

    function syncAll() {
      vscode.postMessage({ command: 'syncAll' });
    }
  </script>
</body>
</html>
    `;
  }

  /**
   * Dispose of resources.
   */
  dispose(): void {
    this.panel?.dispose();
    for (const disposable of this.disposables) {
      disposable.dispose();
    }
  }
}
