# GradeVault — Tamper-Proof Academic Records on Stellar

GradeVault enables universities to mint immutable transcripts and certificates as Stellar assets. Employers can verify credentials instantly without contacting institutions, while zero-knowledge proofs protect student privacy.

## Features

- **Immutable Credentials**: Academic records minted as Stellar assets on the blockchain
- **Instant Verification**: Employers verify credentials in seconds without third-party contact
- **Privacy-Preserving**: Zero-knowledge proofs allow selective disclosure of credential information
- **Decentralized Storage**: Document data stored on IPFS for permanence and accessibility
- **University Control**: Only authorized universities can mint credentials for their students

## Tech Stack

- **Soroban Smart Contracts**: Stellar's smart contract platform for credential minting
- **IPFS**: InterPlanetary File System for decentralized document storage
- **TypeScript**: Type-safe backend and frontend development
- **Zero-Knowledge Proofs**: snarkjs and Circom for privacy-preserving verification

## Quick Start

Get started in 5 minutes with our [Quick Start Guide](QUICKSTART.md).

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Start development server
npm run dev
```

For production deployment, see [DEPLOYMENT.md](DEPLOYMENT.md).

## Architecture

```
┌─────────────────┐
│   University    │
│   Dashboard     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌──────────────┐     ┌──────────────┐
│  TypeScript    │────▶│   Soroban    │────▶│   Stellar    │
│  Backend API   │     │   Contract   │     │  Network     │
└────────┬────────┘     └──────────────┘     └──────────────┘
         │                                        │
         ▼                                        ▼
┌─────────────────┐                       ┌──────────────┐
│      IPFS       │                       │  Credential  │
│   Storage       │                       │   Assets     │
└─────────────────┘                       └──────────────┘
         │
         ▼
┌─────────────────┐
│   Employer      │
│   Verification  │
│   Portal        │
└─────────────────┘
```

## Project Structure

```
GradeVault/
├── contracts/              # Soroban smart contracts
│   ├── gradevault.rs     # Main contract
│   └── Cargo.toml
├── circuits/              # Zero-knowledge proof circuits
│   ├── credential.circom # Circom circuit
│   └── README.md
├── src/                   # TypeScript backend
│   ├── api/              # API routes
│   │   ├── university.routes.ts
│   │   ├── employer.routes.ts
│   │   ├── student.routes.ts
│   │   └── index.ts
│   ├── services/         # Business logic
│   │   ├── credential.service.ts
│   │   ├── ipfs.service.ts
│   │   └── stellar.service.ts
│   ├── zk/              # Zero-knowledge proof
│   │   └── zkproof.service.ts
│   ├── types/           # TypeScript types
│   │   └── index.ts
│   └── index.ts         # Server entry point
├── frontend/            # Web interface
│   └── index.html
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## API Endpoints

### University Endpoints

- `POST /api/university/register` - Register a new university
- `POST /api/university/issue-credential` - Issue a new credential
- `GET /api/university/credentials/:studentId` - Get all credentials for a student
- `POST /api/university/revoke-credential` - Revoke a credential

### Employer Endpoints

- `POST /api/employer/verify` - Verify a credential
- `GET /api/employer/credential/:assetId` - Get credential details
- `POST /api/employer/zk-verify` - Verify with zero-knowledge proof
- `GET /api/employer/document/:ipfsHash` - Retrieve document from IPFS

### Student Endpoints

- `GET /api/student/credentials/:walletAddress` - Get student's credentials
- `POST /api/student/generate-proof` - Generate zero-knowledge proof
- `GET /api/student/credential/:assetId` - Get specific credential

### General

- `GET /api/health` - Health check endpoint

## Smart Contract Structure

The Soroban contract implements:

1. **University Registration**: Authorized universities can register their public keys
2. **Credential Minting**: Universities mint credentials as Stellar assets
3. **Verification**: Anyone can verify credential authenticity on-chain
4. **Revocation**: Universities can revoke compromised credentials

### Contract Methods

- `register_university(env, university_address, university_name)` - Register a university
- `issue_credential(env, university_address, student_id, credential_type, ipfs_hash, metadata, expiry_date)` - Issue a credential
- `verify_credential(env, credential_id)` - Verify a credential
- `get_credential(env, credential_id)` - Get credential details
- `revoke_credential(env, university_address, credential_id)` - Revoke a credential
- `get_student_credentials(env, student_id)` - Get all student credentials

## Zero-Knowledge Proof System

GradeVault uses zk-SNARKs to enable privacy-preserving verification:

1. **Circuit Design**: Circom circuits define credential verification logic
2. **Proof Generation**: Students generate proofs without revealing full data
3. **Verification**: Employers verify proofs to confirm credential validity

### Circuit Details

The `credential.circom` circuit:
- Verifies credential hash validity
- Checks university public key
- Validates student ID hash
- Ensures reasonable timestamps
- Supports selective field disclosure via reveal mask

See [circuits/README.md](circuits/README.md) for circuit compilation and usage.

## Development

### Prerequisites

- Node.js 18+
- Rust and Cargo (for Soroban)
- IPFS node (optional, can use public gateway)

### Setup

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your configuration

# Run in development
npm run dev

# Build for production
npm run build
npm start
```

### Smart Contract Development

```bash
cd contracts

# Build contract
cargo build --target wasm32-unknown-unknown --release
soroban contract build

# Run tests
cargo test
```

### ZK Circuit Development

```bash
cd circuits

# Compile circuit
circom credential.circom --r1cs --wasm --sym --c

# Generate keys
snarkjs groth16 setup credential.r1cs pot.ptau credential_0000.zkey
snarkjs zkey contribute credential_0000.zkey credential_final.zkey
```

## Security Considerations

- **Private Keys**: University private keys must be securely stored (use hardware wallets for production)
- **IPFS Persistence**: Use IPFS pinning services (Pinata, Filebase) for data persistence
- **ZK Keys**: Zero-knowledge proof keys must be protected
- **Network Fees**: Stellar network fees apply for all transactions
- **Input Validation**: All user inputs must be validated and sanitized
- **Rate Limiting**: Implement rate limiting on API endpoints
- **HTTPS**: Always use HTTPS in production

## Testing

```bash
# Run TypeScript tests
npm test

# Run contract tests
cd contracts
cargo test

# Manual testing via API
curl http://localhost:3000/api/health
```

## Deployment

For production deployment, see [DEPLOYMENT.md](DEPLOYMENT.md).

Key deployment steps:
1. Configure production environment variables
2. Deploy Soroban contract to mainnet
3. Compile and deploy ZK circuits
4. Set up IPFS pinning service
5. Deploy backend server (PM2, Docker, etc.)
6. Deploy frontend (Netlify, Vercel, etc.)
7. Set up monitoring and alerting

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

- **Documentation**: [README.md](README.md), [QUICKSTART.md](QUICKSTART.md), [DEPLOYMENT.md](DEPLOYMENT.md)
- **Issues**: [GitHub Issues](https://github.com/your-repo/gradevault/issues)
- **Email**: support@gradevault.example.com

## Acknowledgments

- Stellar Development Foundation for Soroban
- IPFS team for decentralized storage
- ZK-SNARKs community for privacy technology
#   g r a d e v a u l t - c o r e  
 