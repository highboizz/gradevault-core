# Contributing to GradeVault

Thank you for your interest in contributing to GradeVault! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Submitting Changes](#submitting-changes)
- [Reporting Bugs](#reporting-bugs)
- [Feature Requests](#feature-requests)

## Code of Conduct

Please read and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Rust and Cargo (for Soroban contracts)
- Git
- Basic knowledge of TypeScript, Rust, and blockchain concepts

### Setup

1. Fork the repository
2. Clone your fork:
```bash
git clone https://github.com/YOUR_USERNAME/gradevault.git
cd gradevault
```

3. Install dependencies:
```bash
npm install
```

4. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. Create a branch for your work:
```bash
git checkout -b feature/your-feature-name
```

## Development Workflow

### Branch Naming

Use descriptive branch names:
- `feature/` - New features
- `bugfix/` - Bug fixes
- `docs/` - Documentation changes
- `refactor/` - Code refactoring
- `test/` - Test additions or changes

Examples:
- `feature/add-zk-proof-optimization`
- `bugfix/ipfs-upload-timeout`
- `docs/update-api-documentation`

### Making Changes

1. Write code following our [Coding Standards](#coding-standards)
2. Add tests for new functionality
3. Ensure all tests pass
4. Run linters and fix any issues
5. Commit your changes with descriptive messages

### Commit Messages

Follow conventional commit format:
```
type(scope): subject

body (optional)

footer (optional)
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Test additions or changes
- `chore`: Build process or auxiliary tool changes

Examples:
```
feat(api): add employer verification endpoint

Add new endpoint for employers to verify credentials with
zero-knowledge proof support.

Closes #123
```

## Coding Standards

### TypeScript

- Use TypeScript for all backend code
- Enable strict mode in tsconfig.json
- Add JSDoc comments for public APIs
- Use meaningful variable and function names
- Keep functions small and focused
- Avoid any types when possible

### Rust (Soroban)

- Follow Rust naming conventions
- Add documentation comments (`///`) for public functions
- Use `clippy` for linting
- Write unit tests for contract logic
- Keep gas usage in mind for contract functions

### General

- Write self-documenting code
- Add comments for complex logic
- Keep line length under 100 characters
- Use 4 spaces for indentation (TypeScript)
- Use 4 spaces for indentation (Rust)

## Testing

### TypeScript Tests

```bash
npm test
```

### Rust Tests

```bash
cd contracts
cargo test
```

### Integration Tests

```bash
# Run integration tests
npm run test:integration
```

### Test Coverage

Maintain test coverage above 80% for critical paths.

## Submitting Changes

### Pull Request Process

1. Update documentation if needed
2. Ensure all tests pass
3. Update CHANGELOG.md with your changes
4. Push your branch to your fork:
```bash
git push origin feature/your-feature-name
```

5. Create a pull request on GitHub

### Pull Request Template

Use the PR template when creating your pull request. Include:
- Description of changes
- Related issues
- Testing performed
- Screenshots for UI changes (if applicable)

### Review Process

- Maintainers will review your PR
- Address review feedback promptly
- Keep the PR focused and small if possible
- Rebase your branch if needed before merge

## Reporting Bugs

### Before Reporting

- Check existing issues
- Search for similar problems
- Verify the issue still exists in the latest version

### Bug Report Template

Use the bug report template when creating issues. Include:
- Clear description of the bug
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (OS, Node version, etc.)
- Relevant logs or error messages

## Feature Requests

### Before Requesting

- Check if the feature already exists
- Search for similar requests
- Consider if it fits the project scope

### Feature Request Template

Use the feature request template when creating issues. Include:
- Clear description of the feature
- Use case or motivation
- Proposed implementation (if you have ideas)
- Alternatives considered

## Getting Help

- Check existing documentation
- Search issues and discussions
- Ask questions in GitHub Discussions
- Contact maintainers at support@gradevault.example.com

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- Release notes for significant contributions
- Project acknowledgments

Thank you for contributing to GradeVault!
