# GitHub Configuration

This directory contains GitHub-specific configuration files for the GradeVault project.

## Contents

- `ISSUE_TEMPLATE/` - Templates for creating issues
  - `bug_report.md` - Bug report template
  - `feature_request.md` - Feature request template
  - `documentation.md` - Documentation improvement template
- `PULL_REQUEST_TEMPLATE/` - Template for pull requests
  - `pull_request_template.md` - Standard PR template
- `dependabot.yml` - Dependabot configuration for automated dependency updates

## Issue Templates

When creating a new issue, GitHub will prompt you to choose a template. Select the appropriate template based on the type of issue you're reporting.

## Pull Request Template

When creating a pull request, the PR template will be automatically loaded. Fill out the sections to provide context for your changes.

## Dependabot

Dependabot is configured to:
- Check for npm dependency updates weekly
- Check for GitHub Actions updates weekly
- Create automated pull requests for updates
- Assign appropriate labels to automated PRs

## Security

For security vulnerabilities, please see [SECURITY.md](../SECURITY.md) for reporting guidelines.
