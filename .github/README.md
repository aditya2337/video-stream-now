# Dependabot Configuration

This directory contains the Dependabot and auto-merge configuration for the video-stream-now project.

## Files

### `dependabot.yml`

Configures Dependabot to automatically check for dependency updates:

- **npm packages**: Checks root level, main-app, and monochrome workspaces
- **GitHub Actions**: Keeps workflow actions up to date
- **Schedule**: Runs every Monday
- **Grouping**: Groups production and development dependencies separately
- **Labels**: Automatically adds labels to PRs for easy identification

### `workflows/dependabot-auto-merge.yml`

Automatically handles Dependabot PRs:

- **Patch & Minor Updates**: Automatically approved and merged if all checks pass
  - Runs linting (`npm run lint`)
  - Runs type checking (`npm run typecheck`)
  - Runs builds (`npm run build`)
- **Major Updates**: Adds a comment for manual review (not auto-merged)
- **Merge Strategy**: Uses squash merge to keep history clean

## How It Works

1. Dependabot opens a PR for dependency updates every Monday
2. The auto-merge workflow runs automatically on the PR
3. For patch/minor updates:
   - Checks pass → PR is auto-approved and merged
   - Checks fail → PR stays open for manual review
4. For major updates:
   - A comment is added warning about potential breaking changes
   - Manual review is required

## Requirements

- The repository must have **auto-merge enabled** in Settings → General → Pull Requests
- If using branch protection rules:
  - The workflow uses `GITHUB_TOKEN` which has limited permissions
  - For repositories with strict branch protection, you may need to:
    - Allow "Allow auto-merge" in repository settings
    - Configure branch protection to allow the workflow to merge
    - Or use a Personal Access Token (PAT) instead of `GITHUB_TOKEN`

## Security

- Only patch and minor updates are auto-merged to avoid breaking changes
- All updates must pass linting, type checking, and builds
- Major version updates always require manual approval
