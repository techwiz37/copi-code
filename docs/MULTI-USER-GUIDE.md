# Multi-User Support

## Overview

This extension now supports **multiple users/API keys** with **shared statistics** and **team management**. Each user can have their own API key(s), usage tracking, and the system provides aggregated statistics across all users.

## Features

### 🎯 Multi-User Management

- Create and manage multiple user profiles
- Each user has their own API key(s) per vendor (Go/Zen)
- Rich user metadata: name, email, team, role
- Easy user switching between accounts

### 🔑 Multi-Key API Support

- Multiple API keys per vendor per user
- Primary/secondary key designation
- Secure storage in VS Code SecretStorage
- Automatic key rotation support

### 📊 Usage Statistics

- Per-user usage tracking (session, weekly, monthly)
- Aggregated statistics across all users
- Team-level usage summaries
- Real-time sync with OpenCode server

### 🏢 Team Management

- Create teams and assign users
- Team-level usage aggregation
- Role-based access (admin/user)
- Team usage dashboard

## Configuration

Enable multi-user support in VS Code settings:

```json
{
  "opencodego.multiUser.enabled": true,
  "opencodego.multiUser.showTeamStats": true,
  "opencodego.multiUser.autoSync": true,
  "opencodego.multiUser.syncIntervalSeconds": 300
}
```

## Commands

### User Management

| Command                          | Description                  |
| -------------------------------- | ---------------------------- |
| `OpenCode: Multi-User Dashboard` | Open the full dashboard UI   |
| `OpenCode: Create User`          | Create a new user profile    |
| `OpenCode: Delete User`          | Remove a user and their data |
| `OpenCode: Switch Active User`   | Switch the active user       |

### API Key Management

| Command                    | Description              |
| -------------------------- | ------------------------ |
| `OpenCode: Add API Key`    | Add an API key to a user |
| `OpenCode: Delete API Key` | Remove an API key        |

### Team Management

| Command                           | Description               |
| --------------------------------- | ------------------------- |
| `OpenCode: Create Team`           | Create a new team         |
| `OpenCode: Add User to Team`      | Add a user to a team      |
| `OpenCode: Remove User from Team` | Remove a user from a team |

### Statistics

| Command                          | Description                 |
| -------------------------------- | --------------------------- |
| `OpenCode: Show All Users Usage` | View usage across all users |
| `OpenCode: Show Team Usage`      | View team-level usage       |
| `OpenCode: Sync All Users Usage` | Force sync all user stats   |

### Migration

| Command                           | Description                    |
| --------------------------------- | ------------------------------ |
| `OpenCode: Migrate to Multi-User` | Migrate from single-user setup |

## Dashboard UI

The Multi-User Dashboard provides:

1. **Aggregated Statistics** - Total cost, requests, and tokens across all users
2. **Users Table** - All users with their usage, API key count, and last active time
3. **Teams Section** - Team cards with member lists and team usage
4. **Progress Bars** - Visual representation of session/weekly/monthly limits

## Storage

### Data Storage

- **Profiles**: `opencodego.multiUser.profiles.v1` (globalState)
- **API Keys**: `opencodego.multiUser.apiKeys.v1` (globalState)
- **Teams**: `opencodego.multiUser.teams.v1` (globalState)
- **Secrets**: `opencodego.multiUser.apiKey.<fingerprint>` (SecretStorage)

### Migration

The system automatically migrates from the legacy single-user setup:

1. Detects existing API key
2. Creates a "Default User" profile
3. Associates the existing key with the new profile
4. Preserves all usage history

## Architecture

### Classes

- **MultiUserManager** - Core manager for users, keys, teams, and aggregation
- **MultiUserDashboard** - Webview panel for the dashboard UI
- **MultiUserCommands** - Command handlers for all multi-user operations

### Integration

The multi-user system integrates with:

- **GoUsageTracker** - For per-user usage tracking
- **OpenCodeProvider** - For API key resolution
- **Dashboard** - For status bar and webview updates

## Usage Examples

### Create a Team

1. Open Command Palette (`Ctrl+Shift+P`)
2. Run "OpenCode: Create Team"
3. Enter team name (e.g., "Engineering")
4. Add users to the team

### Switch Between Users

1. Open Command Palette
2. Run "OpenCode: Switch Active User"
3. Select the user to switch to
4. All subsequent requests will use that user's API key

### View Team Usage

1. Open Command Palette
2. Run "OpenCode: Show Team Usage"
3. Select the team to view
4. See aggregated usage for all team members

## Security

- API keys are stored in VS Code's SecretStorage (encrypted)
- Keys are never exposed in logs or diagnostics
- Per-user isolation prevents cross-user data leakage
- Team data is stored locally (not synced to cloud)

## Limitations

1. **CLI History**: The OpenCode CLI database doesn't have per-key columns, so CLI usage is device-level, not per-user
2. **Storage**: All data is stored in VS Code's globalState (per-installation)
3. **Sync**: Server usage sync requires network connectivity
4. **Roles**: Role-based access is currently informational only (no enforcement)

## Future Enhancements

- [ ] Cloud-synced profiles for cross-device continuity
- [ ] API key rotation with automatic failover
- [ ] Usage alerts and notifications
- [ ] Export/import user configurations
- [ ] Integration with team management systems
