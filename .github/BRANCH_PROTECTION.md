# Branch Protection Rules

This document explains how to configure branch protection rules to ensure PRs can only be merged when all workflows pass.

## Quick Setup (GitHub UI)

1. Go to **Settings** → **Branches** in your GitHub repository
2. Click **Add rule** or edit an existing rule
3. Configure the following settings:

### Required Settings

#### Branch name pattern
- `main` (for protecting the main branch)
- You can also protect `develop` or use `*` for all branches

#### Protect matching branches

✅ **Require a pull request before merging**
- Require approvals: `1` (recommended)
- Dismiss stale pull request approvals when new commits are pushed (recommended)

✅ **Require status checks to pass before merging**
- ✅ Require branches to be up to date before merging
- **Search and select these status checks:**
  - `build-and-test` (from CI workflow)
  - `auto-merge` (from Dependabot workflow) - *optional, only runs for Dependabot PRs*

✅ **Require conversation resolution before merging** (recommended)

✅ **Do not allow bypassing the above settings** (recommended for strict enforcement)

### Optional but Recommended Settings

- ✅ **Require linear history** - Enforces a cleaner git history
- ✅ **Include administrators** - Apply rules to repository admins too

## Workflow Status Checks

The repository has the following workflows that should be required:

### 1. CI Workflow (`build-and-test`)
- **File**: `.github/workflows/ci.yml`
- **Runs on**: All PRs to `main` and `develop`
- **Checks**:
  - Dependencies installation
  - Linting (`npm run lint`)
  - Type checking (`npm run typecheck`)
  - Build (`npm run build`)

### 2. Dependabot Auto-Merge Workflow (`auto-merge`)
- **File**: `.github/workflows/dependabot-auto-merge.yml`
- **Runs on**: Only Dependabot PRs
- **Checks**: Same as CI workflow
- **Note**: This is optional as a required check since it only runs for Dependabot

## Automated Setup (Using GitHub Settings App)

If you're using the [Probot Settings App](https://probot.github.io/apps/settings/), you can automate branch protection using the `.github/settings.yml` file included in this repository.

1. Install the **Settings** app on your repository
2. The app will automatically apply the configuration from `.github/settings.yml`

## Verification

After setting up branch protection:

1. Create a test PR with a failing lint/build
2. Verify that GitHub shows "Required status check 'build-and-test' is expected"
3. Verify that the merge button is disabled until checks pass
4. Fix the issue and verify the merge button becomes available

## Troubleshooting

### Status checks not appearing
- Make sure the workflow has run at least once
- The status check name must match exactly (case-sensitive)
- Wait a few minutes after the first workflow run for GitHub to recognize it

### Can't find status checks in the dropdown
- Create a test PR to trigger the workflows
- After workflows run, the status checks will appear in the dropdown

### Merge button still enabled despite failed checks
- Ensure "Require status checks to pass before merging" is enabled
- Ensure the specific status checks are selected
- Check that "Do not allow bypassing the above settings" is enabled

## Further Reading

- [GitHub Docs: About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
- [GitHub Docs: Managing a branch protection rule](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule)
