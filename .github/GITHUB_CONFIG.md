# GitHub Configuration

> **Note:** This file documents GitHub-specific configuration. For the main project README, see [`/README.md`](../README.md) in the repository root.

This directory contains GitHub configuration files for the video-stream-now project, including workflows, Dependabot, and branch protection settings.

## 🔒 Branch Protection

### `BRANCH_PROTECTION.md`

**Complete guide for setting up branch protection rules** to ensure PRs can only be merged when all workflows pass.

Read this file for:
- ✅ Step-by-step GitHub UI setup instructions
- ✅ Required status checks configuration  
- ✅ Automated setup using the Settings app
- ✅ Troubleshooting tips

**Quick Start:** See `BRANCH_PROTECTION.md` for detailed instructions on protecting your `main` and `develop` branches.

### `settings.yml`

Repository settings configuration for the [Probot Settings App](https://probot.github.io/apps/settings/).

Automatically configures:
- Branch protection rules for `main` and `develop` branches
- Required status checks (`build-and-test` workflow)
- Repository settings (merge strategies, security, etc.)

**To use:**
1. Install the **Settings** GitHub App on your repository
2. The app will automatically apply these configurations from this file

## 🔄 Workflows

### `workflows/ci.yml` - Main CI Workflow

Runs on **all pull requests** to ensure code quality:

✅ Linting (`npm run lint`)  
✅ Type checking (`npm run typecheck`)  
✅ Building (`npm run build`)  
✅ Future: Tests (when implemented)

**Important:** The `build-and-test` status check from this workflow should be required for merging PRs. See `BRANCH_PROTECTION.md` for setup.

### `workflows/dependabot-auto-merge.yml` - Dependabot Automation

Automatically handles Dependabot PRs with smart auto-merge logic:

- **Patch & Minor Updates**: Auto-approved and merged if all checks pass
  - Runs same checks as CI workflow
- **Major Updates**: Adds warning comment for manual review
- **Merge Strategy**: Squash merge for clean history

## 📦 Dependency Management

### `dependabot.yml`

Configures Dependabot to check for dependency updates:

- **npm packages**: Checks root level, main-app, and monochrome workspaces
- **GitHub Actions**: Keeps workflow actions up to date
- **Schedule**: Runs every Monday
- **Grouping**: Groups production and development dependencies separately
- **Labels**: Automatically adds labels for easy identification

## 🚀 Getting Started

### For Repository Maintainers

1. **Enable Branch Protection** (Required)
   - Follow the guide in `BRANCH_PROTECTION.md`
   - Or install the Settings app to use `settings.yml`

2. **Enable Auto-Merge** (Optional, for Dependabot)
   - Go to Settings → General → Pull Requests
   - Check "Allow auto-merge"

3. **Verify Setup**
   - Create a test PR
   - Confirm workflows run
   - Confirm merge button is disabled until checks pass

## 📋 How It Works

### For Regular PRs

1. Developer creates a PR targeting `main` or `develop`
2. CI workflow (`ci.yml`) runs automatically
3. Status checks must pass before PR can be merged:
   - Linting
   - Type checking
   - Build
4. After approval + passing checks → PR can be merged

### For Dependabot PRs

1. Dependabot opens a PR every Monday (or as configured)
2. CI workflow runs (same as regular PRs)
3. Dependabot auto-merge workflow evaluates the update:
   - **Patch/Minor**: Auto-approved and merged if checks pass
   - **Major**: Comment added, manual review required
4. If checks fail → PR stays open for manual investigation

## 🔐 Security

- Only patch and minor Dependabot updates are auto-merged
- All updates must pass linting, type checking, and builds
- Major version updates always require manual approval
- Branch protection ensures no commits bypass checks
- Automated security fixes are enabled via `settings.yml`

## 📚 Further Reading

- [GitHub Docs: About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [Probot Settings App](https://probot.github.io/apps/settings/)
- [Dependabot Configuration Options](https://docs.github.com/en/code-security/dependabot/dependabot-version-updates/configuration-options-for-the-dependabot.yml-file)
