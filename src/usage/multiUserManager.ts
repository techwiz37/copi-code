/**
 * Multi-User Manager — Manages multiple users/accounts with API keys,
 * usage tracking, and statistics aggregation.
 *
 * This module extends the existing profile system to support:
 * - Multiple API keys per vendor with user association
 * - Rich user metadata (name, email, team)
 * - Cross-profile usage aggregation
 * - Team-level statistics
 *
 * @since 0.7.0
 */

import * as vscode from "vscode";
import { SECRET_KEY, ZEN_SECRET_KEY } from "../config";
import {
  type UsageProfile,
  readActiveProfile,
  readProfiles,
  writeActiveProfile,
  LEGACY_FINGERPRINT,
} from "./usageProfile";
import { GoUsageTracker, type UsageSummary } from "./tracker";

// ─── Extended User Types ─────────────────────────────────────────────────────

export interface UserProfile extends UsageProfile {
  /** User's display name (optional). */
  displayName?: string;
  /** User's email address (optional). */
  email?: string;
  /** Team/organization name (optional). */
  team?: string;
  /** User role: 'admin' | 'user' (default: 'user'). */
  role?: "admin" | "user";
  /** API key vendor this profile is associated with. */
  vendor?: "opencodego" | "opencodezen";
  /** When the user was created. */
  createdAt: number;
  /** When the user last accessed the system. */
  lastAccessedAt: number;
  /** Whether this user is currently active. */
  isActive: boolean;
}

export interface UserApiKey {
  /** Unique identifier for this API key entry. */
  id: string;
  /** The actual API key value (stored securely). */
  key: string;
  /** Vendor this key belongs to. */
  vendor: "opencodego" | "opencodezen";
  /** Associated user profile fingerprint. */
  userProfileFingerprint: string;
  /** Human-readable label for this key. */
  label: string;
  /** Whether this is the primary key for the user. */
  isPrimary: boolean;
  /** When the key was added. */
  createdAt: number;
  /** When the key was last used. */
  lastUsedAt: number;
  /** Whether the key is currently enabled. */
  enabled: boolean;
}

export interface TeamUsageSummary {
  /** Team name. */
  teamName: string;
  /** Per-user usage summaries. */
  userSummaries: Array<{
    userProfile: UserProfile;
    usage: UsageSummary;
    apiKeyCount: number;
    lastActive: number;
  }>;
  /** Aggregated totals across all team members. */
  aggregated: {
    totalCost: number;
    totalRequests: number;
    totalTokens: number;
    activeUsers: number;
    periodCosts: {
      session: number;
      weekly: number;
      monthly: number;
    };
  };
  /** When this summary was generated. */
  generatedAt: number;
}

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const MULTI_USER_PROFILES_KEY = "opencodego.multiUser.profiles.v1";
const MULTI_USER_API_KEYS_KEY = "opencodego.multiUser.apiKeys.v1";
const MULTI_USER_TEAMS_KEY = "opencodego.multiUser.teams.v1";

// ─── Multi-User Manager ──────────────────────────────────────────────────────

export class MultiUserManager {
  private profiles: UserProfile[] = [];
  private apiKeys: UserApiKey[] = [];
  private teams: Map<string, string[]> = new Map(); // team name -> profile fingerprints
  private trackers: Map<string, GoUsageTracker> = new Map(); // fingerprint -> tracker
  private readonly log?: (msg: string) => void;

  constructor(
    private readonly context: vscode.ExtensionContext,
    log?: (msg: string) => void,
  ) {
    this.log = log;
    this.loadProfiles();
    this.loadApiKeys();
    this.loadTeams();
    this.initializeTrackers();
  }

  // ─── Profile Management ──────────────────────────────────────────────────

  /**
   * Load all user profiles from storage.
   */
  private loadProfiles(): void {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const stored: unknown[] = (this.context.globalState.get as (key: string, def?: unknown) => unknown)(MULTI_USER_PROFILES_KEY, []);
    this.profiles = (Array.isArray(stored) ? stored : []).filter(
      (p): p is UserProfile =>
        p !== null &&
        typeof (p as Record<string, unknown>).fingerprint === "string" &&
        typeof (p as Record<string, unknown>).label === "string" &&
        typeof (p as Record<string, unknown>).lastSeenAt === "number" &&
        typeof (p as Record<string, unknown>).createdAt === "number",
    );

    // Migrate from legacy profile system if needed
    this.migrateFromLegacyProfiles();
  }

  /**
   * Migrate existing profiles to the new multi-user format.
   */
  private migrateFromLegacyProfiles(): void {
    const legacyProfiles = readProfiles(this.context);
    let changed = false;

    for (const legacy of legacyProfiles) {
      const existing = this.profiles.find((p) => p.fingerprint === legacy.fingerprint);
      if (!existing) {
        // Convert legacy profile to new format
        const newProfile: UserProfile = {
          ...legacy,
          createdAt: legacy.lastSeenAt,
          lastAccessedAt: legacy.lastSeenAt,
          isActive: legacy.fingerprint === readActiveProfile(this.context),
        };
        this.profiles.push(newProfile);
        changed = true;
      }
    }

    if (changed) {
      this.saveProfiles();
    }
  }

  /**
   * Save all user profiles to storage.
   */
  private saveProfiles(): void {
    void this.context.globalState.update(MULTI_USER_PROFILES_KEY, this.profiles);
  }

  /**
   * Create a new user profile.
   */
  createProfile(
    label: string,
    options: {
      displayName?: string;
      email?: string;
      team?: string;
      role?: "admin" | "user";
      vendor?: "opencodego" | "opencodezen";
    } = {},
  ): UserProfile {
    const fingerprint = `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const now = Date.now();

    const profile: UserProfile = {
      fingerprint,
      label,
      lastSeenAt: now,
      displayName: options.displayName,
      email: options.email,
      team: options.team,
      role: options.role ?? "user",
      vendor: options.vendor,
      createdAt: now,
      lastAccessedAt: now,
      isActive: false,
    };

    this.profiles.push(profile);
    this.saveProfiles();
    this.log?.(`[multi-user] Created profile: ${label} (${fingerprint})`);

    return profile;
  }

  /**
   * Update an existing user profile.
   */
  updateProfile(fingerprint: string, updates: Partial<Omit<UserProfile, "fingerprint" | "createdAt">>): UserProfile | undefined {
    const index = this.profiles.findIndex((p) => p.fingerprint === fingerprint);
    if (index === -1) return undefined;

    this.profiles[index] = {
      ...this.profiles[index],
      ...updates,
      lastAccessedAt: Date.now(),
    };

    this.saveProfiles();
    this.log?.(`[multi-user] Updated profile: ${fingerprint}`);
    return this.profiles[index];
  }

  /**
   * Delete a user profile and all associated data.
   */
  deleteProfile(fingerprint: string): boolean {
    const index = this.profiles.findIndex((p) => p.fingerprint === fingerprint);
    if (index === -1) return false;

    // Remove associated API keys
    this.apiKeys = this.apiKeys.filter((k) => k.userProfileFingerprint !== fingerprint);
    this.saveApiKeys();

    // Remove from teams
    for (const [teamName, members] of this.teams) {
      const memberIndex = members.indexOf(fingerprint);
      if (memberIndex !== -1) {
        members.splice(memberIndex, 1);
        if (members.length === 0) {
          this.teams.delete(teamName);
        }
      }
    }
    this.saveTeams();

    // Remove tracker
    this.trackers.delete(fingerprint);

    // Remove profile
    this.profiles.splice(index, 1);
    this.saveProfiles();

    this.log?.(`[multi-user] Deleted profile: ${fingerprint}`);
    return true;
  }

  /**
   * Get all user profiles.
   */
  getProfiles(): UserProfile[] {
    return [...this.profiles];
  }

  /**
   * Get a specific user profile by fingerprint.
   */
  getProfile(fingerprint: string): UserProfile | undefined {
    return this.profiles.find((p) => p.fingerprint === fingerprint);
  }

  /**
   * Get the currently active user profile.
   */
  getActiveProfile(): UserProfile | undefined {
    const activeFingerprint = readActiveProfile(this.context);
    return this.profiles.find((p) => p.fingerprint === activeFingerprint);
  }

  /**
   * Set the active user profile.
   */
  async setActiveProfile(fingerprint: string): Promise<boolean> {
    const profile = this.profiles.find((p) => p.fingerprint === fingerprint);
    if (!profile) return false;

    // Deactivate all profiles
    this.profiles.forEach((p) => (p.isActive = false));

    // Activate the selected one
    profile.isActive = true;
    profile.lastAccessedAt = Date.now();

    await writeActiveProfile(this.context, fingerprint);
    this.saveProfiles();

    this.log?.(`[multi-user] Set active profile: ${profile.label} (${fingerprint})`);
    return true;
  }

  // ─── API Key Management ──────────────────────────────────────────────────

  /**
   * Load all API keys from storage.
   */
  private loadApiKeys(): void {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const stored: unknown[] = (this.context.globalState.get as (key: string, def?: unknown) => unknown)(MULTI_USER_API_KEYS_KEY, []);
    this.apiKeys = (Array.isArray(stored) ? stored : []).filter(
      (k): k is UserApiKey =>
        k !== null &&
        typeof (k as Record<string, unknown>).id === "string" &&
        typeof (k as Record<string, unknown>).key === "string" &&
        typeof (k as Record<string, unknown>).vendor === "string" &&
        typeof (k as Record<string, unknown>).userProfileFingerprint === "string",
    );
  }

  /**
   * Save all API keys to storage.
   */
  private saveApiKeys(): void {
    void this.context.globalState.update(MULTI_USER_API_KEYS_KEY, this.apiKeys);
  }

  /**
   * Add a new API key for a user.
   */
  async addApiKey(
    userProfileFingerprint: string,
    key: string,
    vendor: "opencodego" | "opencodezen",
    label: string,
    isPrimary = false,
  ): Promise<UserApiKey | undefined> {
    const profile = this.profiles.find((p) => p.fingerprint === userProfileFingerprint);
    if (!profile) return undefined;

    // Check if key already exists
    const existing = this.apiKeys.find((k) => k.key === key && k.vendor === vendor);
    if (existing) {
      this.log?.(`[multi-user] API key already exists: ${existing.id}`);
      return existing;
    }

    // If this is primary, unmark other primary keys for this vendor+user
    if (isPrimary) {
      this.apiKeys.forEach((k) => {
        if (k.userProfileFingerprint === userProfileFingerprint && k.vendor === vendor) {
          k.isPrimary = false;
        }
      });
    }

    const apiKey: UserApiKey = {
      id: `key-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      key,
      vendor,
      userProfileFingerprint,
      label,
      isPrimary,
      createdAt: Date.now(),
      lastUsedAt: Date.now(),
      enabled: true,
    };

    this.apiKeys.push(apiKey);
    this.saveApiKeys();

    // Store in SecretStorage for the provider
    const secretKey = `${vendor}.apiKey.${userProfileFingerprint}`;
    await this.context.secrets.store(secretKey, key);

    this.log?.(`[multi-user] Added API key: ${apiKey.id} for profile ${userProfileFingerprint}`);
    return apiKey;
  }

  /**
   * Update an API key.
   */
  updateApiKey(keyId: string, updates: Partial<Omit<UserApiKey, "id" | "key" | "createdAt">>): UserApiKey | undefined {
    const index = this.apiKeys.findIndex((k) => k.id === keyId);
    if (index === -1) return undefined;

    // If making primary, unmark others
    if (updates.isPrimary) {
      const current = this.apiKeys[index];
      this.apiKeys.forEach((k) => {
        if (k.userProfileFingerprint === current.userProfileFingerprint && k.vendor === current.vendor && k.id !== keyId) {
          k.isPrimary = false;
        }
      });
    }

    this.apiKeys[index] = {
      ...this.apiKeys[index],
      ...updates,
    };

    this.saveApiKeys();
    this.log?.(`[multi-user] Updated API key: ${keyId}`);
    return this.apiKeys[index];
  }

  /**
   * Delete an API key.
   */
  async deleteApiKey(keyId: string): Promise<boolean> {
    const index = this.apiKeys.findIndex((k) => k.id === keyId);
    if (index === -1) return false;

    const apiKey = this.apiKeys[index];

    // Remove from SecretStorage
    const secretKey = `${apiKey.vendor}.apiKey.${apiKey.userProfileFingerprint}`;
    await this.context.secrets.delete(secretKey);

    this.apiKeys.splice(index, 1);
    this.saveApiKeys();

    this.log?.(`[multi-user] Deleted API key: ${keyId}`);
    return true;
  }

  /**
   * Get all API keys, optionally filtered by user or vendor.
   */
  getApiKeys(filters?: { userProfileFingerprint?: string; vendor?: "opencodego" | "opencodezen" }): UserApiKey[] {
    let result = [...this.apiKeys];

    if (filters?.userProfileFingerprint) {
      result = result.filter((k) => k.userProfileFingerprint === filters.userProfileFingerprint);
    }

    if (filters?.vendor) {
      result = result.filter((k) => k.vendor === filters.vendor);
    }

    return result;
  }

  /**
   * Get the primary API key for a user and vendor.
   */
  getPrimaryKey(userProfileFingerprint: string, vendor: "opencodego" | "opencodezen"): UserApiKey | undefined {
    return this.apiKeys.find((k) => k.userProfileFingerprint === userProfileFingerprint && k.vendor === vendor && k.isPrimary && k.enabled);
  }

  /**
   * Get any enabled API key for a user and vendor (falls back to non-primary).
   */
  getApiKey(userProfileFingerprint: string, vendor: "opencodego" | "opencodezen"): UserApiKey | undefined {
    return (
      this.getPrimaryKey(userProfileFingerprint, vendor) ??
      this.apiKeys.find((k) => k.userProfileFingerprint === userProfileFingerprint && k.vendor === vendor && k.enabled)
    );
  }

  /**
   * Resolve the actual API key value for a user profile.
   */
  async resolveApiKey(fingerprint: string, vendor: "opencodego" | "opencodezen"): Promise<string | undefined> {
    const apiKey = this.getApiKey(fingerprint, vendor);
    if (!apiKey) return undefined;

    // Update last used
    apiKey.lastUsedAt = Date.now();
    this.saveApiKeys();

    // Retrieve from SecretStorage
    const secretKey = `${vendor}.apiKey.${fingerprint}`;
    return this.context.secrets.get(secretKey);
  }

  // ─── Team Management ─────────────────────────────────────────────────────

  /**
   * Load teams from storage.
   */
  private loadTeams(): void {
    const stored = this.context.globalState.get<Record<string, string[]>>(MULTI_USER_TEAMS_KEY, {});
    this.teams = new Map(Object.entries(stored));
  }

  /**
   * Save teams to storage.
   */
  private saveTeams(): void {
    const obj: Record<string, string[]> = {};
    for (const [key, value] of this.teams) {
      obj[key] = value;
    }
    void this.context.globalState.update(MULTI_USER_TEAMS_KEY, obj);
  }

  /**
   * Create a new team.
   */
  createTeam(name: string): boolean {
    if (this.teams.has(name)) return false;
    this.teams.set(name, []);
    this.saveTeams();
    this.log?.(`[multi-user] Created team: ${name}`);
    return true;
  }

  /**
   * Add a user to a team.
   */
  addToTeam(teamName: string, userProfileFingerprint: string): boolean {
    const members = this.teams.get(teamName);
    if (!members) return false;
    if (members.includes(userProfileFingerprint)) return false;

    members.push(userProfileFingerprint);
    this.saveTeams();

    // Update user's team field
    const profile = this.profiles.find((p) => p.fingerprint === userProfileFingerprint);
    if (profile) {
      profile.team = teamName;
      this.saveProfiles();
    }

    this.log?.(`[multi-user] Added ${userProfileFingerprint} to team ${teamName}`);
    return true;
  }

  /**
   * Remove a user from a team.
   */
  removeFromTeam(teamName: string, userProfileFingerprint: string): boolean {
    const members = this.teams.get(teamName);
    if (!members) return false;

    const index = members.indexOf(userProfileFingerprint);
    if (index === -1) return false;

    members.splice(index, 1);
    if (members.length === 0) {
      this.teams.delete(teamName);
    }

    this.saveTeams();

    // Update user's team field
    const profile = this.profiles.find((p) => p.fingerprint === userProfileFingerprint);
    if (profile && profile.team === teamName) {
      profile.team = undefined;
      this.saveProfiles();
    }

    this.log?.(`[multi-user] Removed ${userProfileFingerprint} from team ${teamName}`);
    return true;
  }

  /**
   * Get all teams and their members.
   */
  getTeams(): Map<string, string[]> {
    return new Map(this.teams);
  }

  /**
   * Get team members.
   */
  getTeamMembers(teamName: string): UserProfile[] {
    const memberFingerprints = this.teams.get(teamName) ?? [];
    return memberFingerprints.map((fp) => this.profiles.find((p) => p.fingerprint === fp)).filter((p): p is UserProfile => p !== undefined);
  }

  // ─── Usage Aggregation ───────────────────────────────────────────────────

  /**
   * Initialize trackers for all profiles.
   */
  private initializeTrackers(): void {
    for (const profile of this.profiles) {
      this.ensureTracker(profile.fingerprint);
    }
  }

  /**
   * Ensure a tracker exists for a profile.
   */
  private ensureTracker(fingerprint: string): GoUsageTracker {
    let tracker = this.trackers.get(fingerprint);
    if (!tracker) {
      tracker = new GoUsageTracker(this.context, this.log, undefined, fingerprint);
      this.trackers.set(fingerprint, tracker);
    }
    return tracker;
  }

  /**
   * Get usage summary for a specific user.
   */
  getUserUsage(fingerprint: string): UsageSummary | undefined {
    const tracker = this.trackers.get(fingerprint);
    if (!tracker) return undefined;
    return tracker.getSummary();
  }

  /**
   * Get aggregated usage across all users.
   */
  getAggregatedUsage(): TeamUsageSummary["aggregated"] {
    let totalCost = 0;
    let totalRequests = 0;
    let totalTokens = 0;
    let activeUsers = 0;
    const periodCosts = { session: 0, weekly: 0, monthly: 0 };

    for (const profile of this.profiles) {
      const tracker = this.trackers.get(profile.fingerprint);
      if (!tracker) continue;

      const summary = tracker.getSummary();
      if (summary.hasData) {
        activeUsers++;
      }

      totalCost += summary.session.spent + summary.weekly.spent + summary.monthly.spent;
      totalRequests += summary.today.requests + summary.yesterday.requests;
      totalTokens += summary.today.tokens + summary.yesterday.tokens;

      periodCosts.session += summary.session.spent;
      periodCosts.weekly += summary.weekly.spent;
      periodCosts.monthly += summary.monthly.spent;
    }

    return {
      totalCost,
      totalRequests,
      totalTokens,
      activeUsers,
      periodCosts,
    };
  }

  /**
   * Get team usage summary.
   */
  getTeamUsageSummary(teamName: string): TeamUsageSummary | undefined {
    const members = this.getTeamMembers(teamName);
    if (members.length === 0) return undefined;

    const userSummaries = members
      .map((profile) => {
        const tracker = this.trackers.get(profile.fingerprint);
        const usage = tracker?.getSummary();
        const apiKeys = this.getApiKeys({ userProfileFingerprint: profile.fingerprint });

        return {
          userProfile: profile,
          usage: usage ?? {
            session: { spent: 0, limit: 0, percent: 0, resetsAt: new Date() },
            weekly: { spent: 0, limit: 0, percent: 0, resetsAt: new Date() },
            monthly: { spent: 0, limit: 0, percent: 0, resetsAt: new Date() },
            today: { cost: 0, requests: 0, tokens: 0 },
            yesterday: { cost: 0, requests: 0, tokens: 0 },
            codebase: { cost: 0, requests: 0, tokens: 0 },
            hasData: false,
            sqliteAvailable: false,
          },
          apiKeyCount: apiKeys.length,
          lastActive: profile.lastAccessedAt,
        };
      })
      .sort((a, b) => b.lastActive - a.lastActive);

    // Aggregate totals
    let totalCost = 0;
    let totalRequests = 0;
    let totalTokens = 0;
    let activeUsers = 0;
    const periodCosts = { session: 0, weekly: 0, monthly: 0 };

    for (const summary of userSummaries) {
      if (summary.usage.hasData) activeUsers++;
      totalCost += summary.usage.session.spent + summary.usage.weekly.spent + summary.usage.monthly.spent;
      totalRequests += summary.usage.today.requests + summary.usage.yesterday.requests;
      totalTokens += summary.usage.today.tokens + summary.usage.yesterday.tokens;
      periodCosts.session += summary.usage.session.spent;
      periodCosts.weekly += summary.usage.weekly.spent;
      periodCosts.monthly += summary.usage.monthly.spent;
    }

    return {
      teamName,
      userSummaries,
      aggregated: {
        totalCost,
        totalRequests,
        totalTokens,
        activeUsers,
        periodCosts,
      },
      generatedAt: Date.now(),
    };
  }

  /**
   * Get usage summary for all users (not grouped by team).
   */
  getAllUsersUsage(): TeamUsageSummary["userSummaries"] {
    return this.profiles
      .map((profile) => {
        const tracker = this.trackers.get(profile.fingerprint);
        const usage = tracker?.getSummary();
        const apiKeys = this.getApiKeys({ userProfileFingerprint: profile.fingerprint });

        return {
          userProfile: profile,
          usage: usage ?? {
            session: { spent: 0, limit: 0, percent: 0, resetsAt: new Date() },
            weekly: { spent: 0, limit: 0, percent: 0, resetsAt: new Date() },
            monthly: { spent: 0, limit: 0, percent: 0, resetsAt: new Date() },
            today: { cost: 0, requests: 0, tokens: 0 },
            yesterday: { cost: 0, requests: 0, tokens: 0 },
            codebase: { cost: 0, requests: 0, tokens: 0 },
            hasData: false,
            sqliteAvailable: false,
          },
          apiKeyCount: apiKeys.length,
          lastActive: profile.lastAccessedAt,
        };
      })
      .sort((a, b) => b.lastActive - a.lastActive);
  }

  // ─── Sync Server Usage ───────────────────────────────────────────────────

  /**
   * Sync server usage for a specific user.
   */
  async syncUserServerUsage(fingerprint: string): Promise<boolean> {
    const tracker = this.trackers.get(fingerprint);
    if (!tracker) return false;

    const apiKey = await this.resolveApiKey(fingerprint, "opencodego");
    if (!apiKey) return false;

    return tracker.syncServerUsage(apiKey);
  }

  /**
   * Sync server usage for all users.
   */
  async syncAllServerUsage(): Promise<void> {
    const promises = this.profiles.map((profile) => this.syncUserServerUsage(profile.fingerprint));
    await Promise.allSettled(promises);
  }

  // ─── Migration ───────────────────────────────────────────────────────────

  /**
   * Migrate existing single-user data to multi-user format.
   */
  async migrateFromSingleUser(): Promise<boolean> {
    const legacyFingerprint = LEGACY_FINGERPRINT;
    const existingProfile = this.profiles.find((p) => p.fingerprint === legacyFingerprint);
    if (existingProfile) return false; // Already migrated

    // Get legacy API key
    const legacyGoKey = await this.context.secrets.get(SECRET_KEY);
    const legacyZenKey = await this.context.secrets.get(ZEN_SECRET_KEY);

    if (!legacyGoKey && !legacyZenKey) return false; // No legacy data

    // Create profile for legacy user
    const profile = this.createProfile("Default User", {
      displayName: "Default User",
      role: "admin",
    });

    // Add legacy API keys
    if (legacyGoKey) {
      await this.addApiKey(profile.fingerprint, legacyGoKey, "opencodego", "Primary Go Key", true);
    }

    if (legacyZenKey) {
      await this.addApiKey(profile.fingerprint, legacyZenKey, "opencodezen", "Primary Zen Key", true);
    }

    // Set as active profile
    await this.setActiveProfile(profile.fingerprint);

    this.log?.(`[multi-user] Migrated from single-user to multi-user: ${profile.fingerprint}`);
    return true;
  }

  // ─── Cleanup ─────────────────────────────────────────────────────────────

  /**
   * Clean up unused resources.
   */
  cleanup(): void {
    // Remove trackers for deleted profiles
    for (const fingerprint of this.trackers.keys()) {
      if (!this.profiles.find((p) => p.fingerprint === fingerprint)) {
        this.trackers.delete(fingerprint);
      }
    }
  }
}
