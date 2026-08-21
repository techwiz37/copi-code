/**
 * Multi-User Commands — Command handlers for multi-user operations.
 *
 * @since 0.7.0
 */

import * as vscode from "vscode";
import type { MultiUserManager, UserProfile, UserApiKey } from "../usage/multiUserManager";
import { MultiUserDashboard } from "../usage/multiUserDashboard";

// ─── Command IDs ─────────────────────────────────────────────────────────────

export const COMMANDS = {
  SHOW_DASHBOARD: "opencodego.multiUser.showDashboard",
  CREATE_USER: "opencodego.multiUser.createUser",
  DELETE_USER: "opencodego.multiUser.deleteUser",
  SWITCH_USER: "opencodego.multiUser.switchUser",
  ADD_API_KEY: "opencodego.multiUser.addApiKey",
  DELETE_API_KEY: "opencodego.multiUser.deleteApiKey",
  CREATE_TEAM: "opencodego.multiUser.createTeam",
  ADD_TO_TEAM: "opencodego.multiUser.addToTeam",
  REMOVE_FROM_TEAM: "opencodego.multiUser.removeFromTeam",
  SHOW_ALL_USERS_USAGE: "opencodego.multiUser.showAllUsersUsage",
  SHOW_TEAM_USAGE: "opencodego.multiUser.showTeamUsage",
  SYNC_ALL_USAGE: "opencodego.multiUser.syncAllUsage",
  MIGRATE_SINGLE_USER: "opencodego.multiUser.migrateSingleUser",
} as const;

// ─── QuickPick Item Types ────────────────────────────────────────────────────

interface UserQuickPickItem extends vscode.QuickPickItem {
  profile: UserProfile;
}

interface KeyQuickPickItem extends vscode.QuickPickItem {
  apiKey: UserApiKey;
  /** Vendor display name. */
  vendorLabel: string;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface VendorQuickPickItem extends vscode.QuickPickItem {
  vendor: "opencodego" | "opencodezen";
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface PrimaryQuickPickItem extends vscode.QuickPickItem {
  isPrimary: boolean;
}

// ─── Command Registration ────────────────────────────────────────────────────

/**
 * Register all multi-user commands.
 */
export function registerMultiUserCommands(context: vscode.ExtensionContext, multiUserManager: MultiUserManager): vscode.Disposable[] {
  const disposables: vscode.Disposable[] = [];
  let dashboard: MultiUserDashboard | undefined;

  // Show Dashboard
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.SHOW_DASHBOARD, () => {
      if (!dashboard) {
        dashboard = new MultiUserDashboard(context, multiUserManager);
      }
      dashboard.show();
    }),
  );

  // Create User
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.CREATE_USER, async () => {
      const label = await vscode.window.showInputBox({
        prompt: "Enter user label (required)",
        placeHolder: "e.g., John Doe",
        validateInput: (value: string) => (value.trim() ? null : "Label is required"),
      });

      if (!label) return;

      const displayName = await vscode.window.showInputBox({
        prompt: "Enter display name (optional)",
        placeHolder: "e.g., John",
      });

      const email = await vscode.window.showInputBox({
        prompt: "Enter email address (optional)",
        placeHolder: "john@example.com",
      });

      const team = await vscode.window.showInputBox({
        prompt: "Enter team name (optional)",
        placeHolder: "e.g., Engineering",
      });

      const profile = multiUserManager.createProfile(label, {
        displayName,
        email,
        team,
        role: "user",
      });

      // Prompt for API key
      const apiKey = await vscode.window.showInputBox({
        prompt: `Enter OpenCode Go API key for ${label}`,
        password: true,
        placeHolder: "sk-...",
      });

      if (apiKey) {
        await multiUserManager.addApiKey(profile.fingerprint, apiKey, "opencodego", "Primary Key", true);
      }

      vscode.window.showInformationMessage(`User "${label}" created successfully.`);
    }),
  );

  // Delete User
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.DELETE_USER, async () => {
      const profiles = multiUserManager.getProfiles();
      if (profiles.length === 0) {
        vscode.window.showWarningMessage("No users to delete.");
        return;
      }

      const items: UserQuickPickItem[] = profiles.map((p: UserProfile) => ({
        label: p.displayName ?? p.label,
        description: p.email ?? p.fingerprint,
        profile: p,
      }));

      const selected = await vscode.window.showQuickPick(items, {
        placeHolder: "Select user to delete",
        matchOnDescription: true,
      });

      if (!selected) return;

      const confirm = await vscode.window.showWarningMessage(
        `Are you sure you want to delete "${selected.label}"? This will remove all associated API keys and data.`,
        { modal: true },
        "Delete",
      );

      if (confirm !== "Delete") return;

      const success = multiUserManager.deleteProfile(selected.profile.fingerprint);
      if (success) {
        vscode.window.showInformationMessage(`User "${selected.label}" deleted.`);
      } else {
        vscode.window.showErrorMessage("Failed to delete user.");
      }
    }),
  );

  // Switch User
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.SWITCH_USER, async () => {
      const profiles = multiUserManager.getProfiles();
      if (profiles.length === 0) {
        vscode.window.showWarningMessage("No users configured. Create a user first.");
        return;
      }

      const activeProfile = multiUserManager.getActiveProfile();

      const items = profiles.map((p) => ({
        label: p.displayName ?? p.label,
        description: p.fingerprint === activeProfile?.fingerprint ? "(Active)" : "",
        detail: p.email,
        profile: p,
      }));

      const selected = await vscode.window.showQuickPick(items, {
        placeHolder: "Select user to switch to",
        matchOnDescription: true,
      });

      if (!selected) return;

      const success = await multiUserManager.setActiveProfile(selected.profile.fingerprint);
      if (success) {
        vscode.window.showInformationMessage(`Switched to user "${selected.label}".`);
      } else {
        vscode.window.showErrorMessage("Failed to switch user.");
      }
    }),
  );

  // Add API Key
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.ADD_API_KEY, async () => {
      const profiles = multiUserManager.getProfiles();
      if (profiles.length === 0) {
        vscode.window.showWarningMessage("No users configured. Create a user first.");
        return;
      }

      const userItems = profiles.map((p) => ({
        label: p.displayName ?? p.label,
        description: p.email,
        profile: p,
      }));

      const selectedUser = await vscode.window.showQuickPick(userItems, {
        placeHolder: "Select user to add API key for",
      });

      if (!selectedUser) return;

      const vendorItems = [
        { label: "OpenCode Go", description: "opencodego", vendor: "opencodego" as const },
        { label: "OpenCode Zen", description: "opencodezen", vendor: "opencodezen" as const },
      ];

      const selectedVendor = await vscode.window.showQuickPick(vendorItems, {
        placeHolder: "Select vendor",
      });

      if (!selectedVendor) return;

      const apiKey = await vscode.window.showInputBox({
        prompt: `Enter ${selectedVendor.label} API key`,
        password: true,
        placeHolder: "sk-...",
      });

      if (!apiKey) return;

      const keyLabel = await vscode.window.showInputBox({
        prompt: "Enter a label for this API key",
        placeHolder: "e.g., Primary Key",
        value: "Primary Key",
      });

      if (!keyLabel) return;

      const isPrimary = await vscode.window.showQuickPick(
        [
          { label: "Yes", description: "This will be the primary key for this vendor", isPrimary: true },
          { label: "No", description: "This is a secondary key", isPrimary: false },
        ],
        {
          placeHolder: "Is this the primary API key for this vendor?",
        },
      );

      if (isPrimary === undefined) return;

      const key = await multiUserManager.addApiKey(
        selectedUser.profile.fingerprint,
        apiKey,
        selectedVendor.vendor,
        keyLabel,
        isPrimary.isPrimary,
      );

      if (key) {
        vscode.window.showInformationMessage(`API key added for "${selectedUser.label}".`);
      } else {
        vscode.window.showErrorMessage("Failed to add API key.");
      }
    }),
  );

  // Delete API Key
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.DELETE_API_KEY, async () => {
      const profiles = multiUserManager.getProfiles();
      if (profiles.length === 0) {
        vscode.window.showWarningMessage("No users configured.");
        return;
      }

      const userItems = profiles.map((p) => ({
        label: p.displayName ?? p.label,
        description: p.email,
        profile: p,
      }));

      const selectedUser = await vscode.window.showQuickPick(userItems, {
        placeHolder: "Select user",
      });

      if (!selectedUser) return;

      const apiKeys = multiUserManager.getApiKeys({
        userProfileFingerprint: selectedUser.profile.fingerprint,
      });

      if (apiKeys.length === 0) {
        vscode.window.showWarningMessage("No API keys for this user.");
        return;
      }

      const keyItems: KeyQuickPickItem[] = apiKeys.map((k) => ({
        label: k.label,
        description: `${k.vendor} ${k.isPrimary ? "(Primary)" : ""}`,
        apiKey: k,
        vendorLabel: k.vendor,
      }));

      const selectedKey = await vscode.window.showQuickPick(keyItems, {
        placeHolder: "Select API key to delete",
      });

      if (!selectedKey) return;

      const confirm = await vscode.window.showWarningMessage(`Delete API key "${selectedKey.label}"?`, { modal: true }, "Delete");

      if (confirm !== "Delete") return;

      const success = await multiUserManager.deleteApiKey(selectedKey.apiKey.id);
      if (success) {
        vscode.window.showInformationMessage("API key deleted.");
      } else {
        vscode.window.showErrorMessage("Failed to delete API key.");
      }
    }),
  );

  // Create Team
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.CREATE_TEAM, async () => {
      const name = await vscode.window.showInputBox({
        prompt: "Enter team name",
        placeHolder: "e.g., Engineering",
        validateInput: (value) => (value.trim() ? null : "Team name is required"),
      });

      if (!name) return;

      const success = multiUserManager.createTeam(name);
      if (success) {
        vscode.window.showInformationMessage(`Team "${name}" created.`);
      } else {
        vscode.window.showErrorMessage(`Team "${name}" already exists.`);
      }
    }),
  );

  // Add to Team
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.ADD_TO_TEAM, async () => {
      const teams = multiUserManager.getTeams();
      const profiles = multiUserManager.getProfiles();

      if (profiles.length === 0) {
        vscode.window.showWarningMessage("No users configured.");
        return;
      }

      if (teams.size === 0) {
        vscode.window.showWarningMessage("No teams created. Create a team first.");
        return;
      }

      const teamItems = Array.from(teams.keys()).map((name) => ({
        label: name,
        description: `${teams.get(name)?.length ?? 0} members`,
      }));

      const selectedTeam = await vscode.window.showQuickPick(teamItems, {
        placeHolder: "Select team",
      });

      if (!selectedTeam) return;

      const memberFingerprints = teams.get(selectedTeam.label) ?? [];
      const availableUsers = profiles.filter((p) => !memberFingerprints.includes(p.fingerprint));

      if (availableUsers.length === 0) {
        vscode.window.showWarningMessage("All users are already in this team.");
        return;
      }

      const userItems = availableUsers.map((p) => ({
        label: p.displayName ?? p.label,
        description: p.email,
        profile: p,
      }));

      const selectedUser = await vscode.window.showQuickPick(userItems, {
        placeHolder: "Select user to add to team",
      });

      if (!selectedUser) return;

      const success = multiUserManager.addToTeam(selectedTeam.label, selectedUser.profile.fingerprint);
      if (success) {
        vscode.window.showInformationMessage(`"${selectedUser.label}" added to team "${selectedTeam.label}".`);
      } else {
        vscode.window.showErrorMessage("Failed to add user to team.");
      }
    }),
  );

  // Remove from Team
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.REMOVE_FROM_TEAM, async () => {
      const teams = multiUserManager.getTeams();

      if (teams.size === 0) {
        vscode.window.showWarningMessage("No teams configured.");
        return;
      }

      const teamItems = Array.from(teams.keys()).map((name) => ({
        label: name,
        description: `${teams.get(name)?.length ?? 0} members`,
      }));

      const selectedTeam = await vscode.window.showQuickPick(teamItems, {
        placeHolder: "Select team",
      });

      if (!selectedTeam) return;

      const memberFingerprints = teams.get(selectedTeam.label) ?? [];
      const members = memberFingerprints.map((fp) => multiUserManager.getProfile(fp)).filter((p): p is UserProfile => p !== undefined);

      if (members.length === 0) {
        vscode.window.showWarningMessage("No members in this team.");
        return;
      }

      const memberItems = members.map((p) => ({
        label: p.displayName ?? p.label,
        description: p.email,
        profile: p,
      }));

      const selectedMember = await vscode.window.showQuickPick(memberItems, {
        placeHolder: "Select member to remove",
      });

      if (!selectedMember) return;

      const success = multiUserManager.removeFromTeam(selectedTeam.label, selectedMember.profile.fingerprint);
      if (success) {
        vscode.window.showInformationMessage(`"${selectedMember.label}" removed from team "${selectedTeam.label}".`);
      } else {
        vscode.window.showErrorMessage("Failed to remove user from team.");
      }
    }),
  );

  // Show All Users Usage
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.SHOW_ALL_USERS_USAGE, async () => {
      const allUsersUsage = multiUserManager.getAllUsersUsage();

      if (allUsersUsage.length === 0) {
        vscode.window.showInformationMessage("No users configured.");
        return;
      }

      const items = allUsersUsage.map((u) => ({
        label: `$(account) ${u.userProfile.displayName ?? u.userProfile.label}`,
        description: `Session: $${u.usage.session.spent.toFixed(2)} | Weekly: $${u.usage.weekly.spent.toFixed(2)} | Monthly: $${u.usage.monthly.spent.toFixed(2)}`,
        detail: `API Keys: ${u.apiKeyCount} | Last Active: ${new Date(u.lastActive).toLocaleDateString()}`,
      }));

      await vscode.window.showQuickPick(items, {
        placeHolder: "All Users Usage Summary",
        matchOnDescription: true,
      });
    }),
  );

  // Show Team Usage
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.SHOW_TEAM_USAGE, async () => {
      const teams = multiUserManager.getTeams();

      if (teams.size === 0) {
        vscode.window.showInformationMessage("No teams configured.");
        return;
      }

      const teamItems = Array.from(teams.keys()).map((name) => ({
        label: name,
        description: `${teams.get(name)?.length ?? 0} members`,
      }));

      const selectedTeam = await vscode.window.showQuickPick(teamItems, {
        placeHolder: "Select team to view usage",
      });

      if (!selectedTeam) return;

      const teamUsage = multiUserManager.getTeamUsageSummary(selectedTeam.label);
      if (!teamUsage) {
        vscode.window.showWarningMessage("No usage data for this team.");
        return;
      }

      const items = teamUsage.userSummaries.map((u) => ({
        label: `$(account) ${u.userProfile.displayName ?? u.userProfile.label}`,
        description: `Session: $${u.usage.session.spent.toFixed(2)} | Weekly: $${u.usage.weekly.spent.toFixed(2)} | Monthly: $${u.usage.monthly.spent.toFixed(2)}`,
        detail: `API Keys: ${u.apiKeyCount} | Last Active: ${new Date(u.lastActive).toLocaleDateString()}`,
      }));

      // Add aggregate summary at the top
      items.unshift({
        label: "$(graph) Team Aggregate",
        description: `Session: $${teamUsage.aggregated.periodCosts.session.toFixed(2)} | Weekly: $${teamUsage.aggregated.periodCosts.weekly.toFixed(2)} | Monthly: $${teamUsage.aggregated.periodCosts.monthly.toFixed(2)}`,
        detail: `Active Users: ${teamUsage.aggregated.activeUsers}/${teamUsage.userSummaries.length} | Total Cost: $${teamUsage.aggregated.totalCost.toFixed(2)}`,
      });

      await vscode.window.showQuickPick(items, {
        placeHolder: `Usage for team "${selectedTeam.label}"`,
        matchOnDescription: true,
      });
    }),
  );

  // Sync All Usage
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.SYNC_ALL_USAGE, async () => {
      vscode.window.showInformationMessage("Syncing usage for all users...");
      await multiUserManager.syncAllServerUsage();
      vscode.window.showInformationMessage("Usage sync completed.");
    }),
  );

  // Migrate Single User
  disposables.push(
    vscode.commands.registerCommand(COMMANDS.MIGRATE_SINGLE_USER, async () => {
      const confirm = await vscode.window.showInformationMessage(
        "This will migrate your current single-user setup to multi-user format. Your existing API key will be associated with a new 'Default User' profile.",
        { modal: true },
        "Migrate",
      );

      if (confirm !== "Migrate") return;

      const success = await multiUserManager.migrateFromSingleUser();
      if (success) {
        vscode.window.showInformationMessage("Migration completed successfully. You can now manage multiple users.");
      } else {
        vscode.window.showWarningMessage("No existing single-user data found to migrate.");
      }
    }),
  );

  return disposables;
}
