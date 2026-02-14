# Setting Up Branch Protection

This guide explains how to ensure that PRs can only be merged when all workflows pass.

## Quick Setup (5 minutes)

### Option 1: Manual Setup via GitHub UI (Recommended)

1. Go to your repository on GitHub
2. Click **Settings** → **Branches**
3. Click **Add rule** (or edit existing rule for `main`)
4. Configure:
   - **Branch name pattern**: `main`
   - ✅ Check **Require a pull request before merging**
     - Required approvals: `1`
   - ✅ Check **Require status checks to pass before merging**
     - ✅ Check **Require branches to be up to date before merging**
     - In the search box, type and select: `build-and-test`
   - ✅ Check **Require conversation resolution before merging**
5. Click **Create** or **Save changes**

**Repeat for `develop` branch if needed.**

### Option 2: Automated Setup via Settings App

1. Install the [Probot Settings App](https://github.com/apps/settings) on your repository
2. The app will automatically apply the configuration from `.github/settings.yml`

## What This Does

Once configured, pull requests cannot be merged unless:

✅ All required workflows pass (`build-and-test`)  
✅ At least 1 approval is received (if configured)  
✅ All conversations are resolved (if configured)  
✅ Branch is up to date with base branch

## Workflows That Must Pass

The repository has a **CI workflow** (`.github/workflows/ci.yml`) that runs:
- Linting
- Type checking  
- Building

The workflow job name is `build-and-test`, which you need to add as a required status check.

## Verification

1. Create a test PR with a linting error (e.g., add `console.log("test")` to a file)
2. Push the PR and verify:
   - Workflow runs automatically
   - Status check fails
   - Merge button is disabled
3. Fix the error and push again
4. Verify the merge button becomes available after checks pass

## Detailed Documentation

For comprehensive documentation, see:
- `.github/BRANCH_PROTECTION.md` - Complete setup guide with troubleshooting
- `.github/README.md` - Overview of all GitHub configurations
- `.github/settings.yml` - Automated configuration file

## Need Help?

- [GitHub Docs: Protected Branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [GitHub Docs: Required Status Checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches#require-status-checks-before-merging)
