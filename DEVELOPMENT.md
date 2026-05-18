# GradeVault Development Guide

This guide provides detailed information for developers working on GradeVault.

## Table of Contents

- [Development Environment](#development-environment)
- [Project Architecture](#project-architecture)
- [Local Development](#local-development)
- [Testing](#testing)
- [Debugging](#debugging)
- [Code Organization](#code-organization)
- [API Development](#api-development)
- [Smart Contract Development](#smart-contract-development)
- [Zero-Knowledge Proof Development](#zero-knowledge-proof-development)
- [Performance Considerations](#performance-considerations)
- [Security Best Practices](#security-best-practices)

## Development Environment

### Required Tools

- **Node.js** 18+ - JavaScript runtime
- **npm** or **yarn** - Package manager
- **Rust** 1.70+ - For Soroban contracts
- **Cargo** - Rust package manager
- **Git** - Version control
- **Docker** (optional) - For containerized development

### Optional Tools

- **IPFS** - Local IPFS node for testing
- **Circom** - For ZK circuit development
- **Docker Compose** - For multi-container setups

### IDE Setup

Recommended IDEs:
- VS Code with extensions:
  - ESLint
  - Prettier
  - Rust Analyzer
  - TypeScript and JavaScript Language Features

## Project Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend Layer                       │
│              (HTML/JS - University/Student/Employer)    │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST
┌────────────────────▼────────────────────────────────────┐
│                  API Layer (Express)                     │
│         University | Student | Employer Routes          │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│                Service Layer                            │
│  Credential | IPFS | Stellar | ZK Proof Services        │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
┌───────▼──────┐ ┌──▼──────┐ ┌──▼──────────┐
│   Stellar    │ │  IPFS   │ │   ZK Circuit│
│   Network    │ │  Node   │ │   (Circom)  │
└──────────────┘ └─────────┘ └─────────────┘
```

### Component Responsibilities

- **Frontend**: User interface for universities, students, and employers
- **API Layer**: REST endpoints and request/response handling
- **Service Layer**: Business logic and external service integration
- **Stellar Network**: Blockchain credential storage and verification
- **IPFS**: Decentralized document storage
- **ZK Circuit**: Privacy-preserving credential verification

## Local Development

### Setting Up

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/gradevault.git
cd gradevault
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your local configuration
```

4. Start IPFS (optional):
```bash
ipfs daemon
```

### Running the Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### Running the Frontend

```bash
cd frontend
python -m http.server 8080
```

Or use a simple HTTP server of your choice.

### Hot Reloading

For development with hot reloading:
```bash
npm install -g nodemon
nodemon --exec ts-node src/index.ts
```

## Testing

### Unit Tests

```bash
# TypeScript tests
npm test

# Rust contract tests
cd contracts
cargo test
```

### Integration Tests

```bash
npm run test:integration
```

### Test Coverage

```bash
npm run test:coverage
```

### Writing Tests

**TypeScript Example:**
```typescript
describe('CredentialService', () => {
  it('should issue a credential', async () => {
    const service = new CredentialService();
    const request = {
      universityId: 'uni-001',
      studentId: 'STU12345',
      // ... other fields
    };
    const credential = await service.issueCredential(request);
    expect(credential).toBeDefined();
    expect(credential.id).toContain('uni-001');
  });
});
```

**Rust Example:**
```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_credential_verification() {
        // Test implementation
    }
}
```

## Debugging

### TypeScript Debugging

Use VS Code debugger with launch configuration:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug GradeVault",
  "runtimeArgs": ["-r", "ts-node/register"],
  "args": ["${workspaceFolder}/src/index.ts"],
  "env": {
    "NODE_ENV": "development"
  }
}
```

### Rust Debugging

Use `cargo build` with debug symbols:
```bash
cd contracts
cargo build
```

### Logging

Add logging for debugging:
```typescript
console.log('Debug info:', data);
// Or use a logging library like Winston
```

## Code Organization

### Directory Structure

```
src/
├── api/              # API route handlers
│   ├── university.routes.ts
│   ├── employer.routes.ts
│   ├── student.routes.ts
│   └── index.ts
├── services/         # Business logic
│   ├── credential.service.ts
│   ├── ipfs.service.ts
│   └── stellar.service.ts
├── zk/              # Zero-knowledge proofs
│   └── zkproof.service.ts
├── types/           # TypeScript definitions
│   └── index.ts
├── utils/           # Utility functions
│   └── helpers.ts
└── index.ts         # Application entry point
```

### Naming Conventions

- **Files**: kebab-case (e.g., `credential.service.ts`)
- **Classes**: PascalCase (e.g., `CredentialService`)
- **Functions**: camelCase (e.g., `issueCredential`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_CREDENTIALS`)
- **Interfaces**: PascalCase with 'I' prefix (e.g., `ICredential`)

## API Development

### Adding New Endpoints

1. Define the route in the appropriate routes file
2. Implement the handler function
3. Add service layer logic if needed
4. Add input validation
5. Add error handling
6. Write tests
7. Update API documentation

### Example: Adding a New Endpoint

```typescript
// In employer.routes.ts
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const stats = await credentialService.getVerificationStats();
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get stats' });
  }
});
```

### Input Validation

Use validation middleware:
```typescript
import { body, validationResult } from 'express-validator';

router.post('/issue-credential',
  body('studentId').notEmpty().isString(),
  body('credentialType').isIn(['TRANSCRIPT', 'DEGREE', 'CERTIFICATE']),
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    // ... handler logic
  }
);
```

## Smart Contract Development

### Soroban Contract Development

1. Edit the contract in `contracts/gradevault.rs`
2. Build the contract:
```bash
cd contracts
cargo build --target wasm32-unknown-unknown --release
soroban contract build
```

3. Test locally:
```bash
cargo test
```

4. Deploy to testnet:
```bash
soroban contract deploy --wasm target/wasm32-unknown-unknown/release/gradevault.wasm
```

### Contract Best Practices

- Keep functions simple and focused
- Minimize gas usage
- Add comprehensive error handling
- Write unit tests for all functions
- Document public functions with comments

## Zero-Knowledge Proof Development

### Circuit Development

1. Edit the circuit in `circuits/credential.circom`
2. Compile the circuit:
```bash
cd circuits
circom credential.circom --r1cs --wasm --sym --c
```

3. Generate proving/verification keys:
```bash
snarkjs groth16 setup credential.r1cs pot.ptau credential_0000.zkey
snarkjs zkey contribute credential_0000.zkey credential_final.zkey
```

### Testing Circuits

```bash
# Generate a test proof
snarkjs groth16 fullprove input.json credential.wasm credential_final.zkey proof.json public.json

# Verify the proof
snarkjs groth16 verify verification_key.json public.json proof.json
```

## Performance Considerations

### API Performance

- Use caching for frequently accessed data
- Implement rate limiting
- Optimize database queries
- Use connection pooling
- Enable compression

### Blockchain Performance

- Batch operations when possible
- Minimize on-chain storage
- Use efficient data structures
- Consider gas costs for contract operations

### IPFS Performance

- Use IPFS pinning services
- Implement content caching
- Consider using IPFS cluster for redundancy

## Security Best Practices

### Input Validation

- Validate all user inputs
- Sanitize data before storage
- Use parameterized queries
- Implement rate limiting

### Key Management

- Never commit private keys
- Use environment variables for secrets
- Consider using a secrets manager
- Rotate keys regularly

### Smart Contract Security

- Audit contracts before deployment
- Use established patterns
- Test thoroughly on testnet
- Implement emergency stop functions

### API Security

- Use HTTPS in production
- Implement authentication/authorization
- Add CORS configuration
- Log security events

## Common Issues and Solutions

### Issue: IPFS Connection Timeout

**Solution**: Check if IPFS daemon is running, or use a public gateway.

### Issue: Stellar Transaction Failed

**Solution**: Ensure sufficient XLM balance, check network configuration.

### Issue: ZK Proof Generation Slow

**Solution**: Optimize circuit, use better hardware, or use proving service.

### Issue: TypeScript Compilation Errors

**Solution**: Run `npm install` to ensure dependencies are installed.

## Getting Help

- Check existing issues on GitHub
- Read the main documentation
- Ask questions in GitHub Discussions
- Contact maintainers at support@gradevault.example.com

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.
