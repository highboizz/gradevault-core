# GradeVault Deployment Guide

This guide provides step-by-step instructions for deploying GradeVault to production.

## Prerequisites

- Node.js 18+ and npm
- Rust and Cargo (for Soroban contracts)
- IPFS node (local or remote)
- Stellar testnet or mainnet account
- Circom and snarkjs (for ZK proofs)

## Installation

### 1. Clone and Install Dependencies

```bash
cd GradeVault
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Stellar Network Configuration
STELLAR_NETWORK=testnet  # Change to 'mainnet' for production
STELLAR_SECRET_KEY=YOUR_SECRET_KEY_HERE
STELLAR_PUBLIC_KEY=YOUR_PUBLIC_KEY_HERE
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org

# IPFS Configuration
IPFS_API_URL=http://localhost:5001  # Or use Pinata/Infura
IPFS_GATEWAY_URL=https://ipfs.io/ipfs

# Server Configuration
PORT=3000
NODE_ENV=production

# Zero-Knowledge Proof Configuration
ZK_PROVER_KEY_PATH=./circuits/prover.key
ZK_VERIFIER_KEY_PATH=./circuits/verifier.key
```

## Smart Contract Deployment

### 1. Build Soroban Contract

```bash
cd contracts
cargo build --target wasm32-unknown-unknown --release
soroban contract build
```

### 2. Deploy Contract

```bash
soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/gradevault.wasm \
  --source YOUR_SECRET_KEY \
  --network testnet
```

Save the contract ID for later use.

### 3. Initialize Contract

```bash
soroban contract invoke \
  --id CONTRACT_ID \
  --source YOUR_SECRET_KEY \
  --network testnet \
  -- register_university \
  --address YOUR_PUBLIC_KEY \
  --name "Your University Name"
```

## Zero-Knowledge Proof Setup

### 1. Install Circom

```bash
npm install -g circom
```

### 2. Compile Circuit

```bash
cd circuits
circom credential.circom --r1cs --wasm --sym --c
```

### 3. Generate Powers of Tau

Download the powers of tau ceremony transcript:

```bash
wget https://hermez.s3-eu-west-1.amazonaws.com/powersOfTau28_hez_final_10.ptau
```

### 4. Generate Proving and Verification Keys

```bash
snarkjs groth16 setup credential.r1cs pot.ptau credential_0000.zkey
snarkjs zkey contribute credential_0000.zkey credential_final.zkey
snarkjs zkey export verificationkey credential_final.zkey verification_key.json
```

### 5. Move Keys to Project

```bash
mv credential_final.zkey ../circuits/prover.key
mv verification_key.json ../circuits/verifier.key
```

## IPFS Setup

### Option 1: Local IPFS Node

```bash
# Install IPFS
# Visit https://docs.ipfs.io/install/

# Initialize IPFS
ipfs init

# Start IPFS daemon
ipfs daemon
```

### Option 2: Pinata (Recommended for Production)

1. Create an account at https://pinata.cloud
2. Get your API keys
3. Update `ipfs.service.ts` to use Pinata SDK:

```typescript
import { PinataSDK } from 'pinata';

const pinata = new PinataSDK({
  pinataJwt: process.env.PINATA_JWT,
});
```

### Option 3: Infura IPFS

1. Create an Infura account
2. Create an IPFS project
3. Use the Infura IPFS gateway URL

## Backend Deployment

### 1. Build TypeScript

```bash
npm run build
```

### 2. Start Server

```bash
npm start
```

The API will be available at `http://localhost:3000`

### 3. Using PM2 (Recommended for Production)

```bash
npm install -g pm2
pm2 start dist/index.js --name gradevault
pm2 save
pm2 startup
```

## Frontend Deployment

### Option 1: Static Hosting

1. Build the frontend (if using a framework)
2. Upload `frontend/` to:
   - Netlify
   - Vercel
   - AWS S3 + CloudFront
   - GitHub Pages

### Option 2: Serve with Backend

Update `src/index.ts` to serve static files:

```typescript
app.use(express.static('frontend'));
```

## Production Considerations

### Security

1. **Environment Variables**: Never commit `.env` files
2. **API Keys**: Use secret management services (AWS Secrets Manager, HashiCorp Vault)
3. **HTTPS**: Use SSL/TLS certificates (Let's Encrypt)
4. **Rate Limiting**: Implement rate limiting on API endpoints
5. **Input Validation**: Validate all user inputs

### Database

For production, replace in-memory storage with a proper database:

- PostgreSQL (recommended)
- MongoDB
- Redis (for caching)

Update `CredentialService` to use database operations.

### Monitoring

Set up monitoring and alerting:

- Application logs (Winston, Pino)
- Error tracking (Sentry)
- Performance monitoring (New Relic, Datadog)
- Uptime monitoring (Pingdom, UptimeRobot)

### Backup

- Regular database backups
- IPFS content pinning (Pinata, Filebase)
- Stellar account key backup (secure offline storage)

## Stellar Mainnet Deployment

When deploying to mainnet:

1. Update `STELLAR_NETWORK=mainnet` in `.env`
2. Use mainnet RPC URL: `https://soroban-api.stellar.org`
3. Ensure sufficient XLM balance for transactions
4. Test thoroughly on testnet first
5. Consider using a hardware wallet for key storage

## Scaling

### Horizontal Scaling

- Use a load balancer (NGINX, AWS ALB)
- Run multiple API server instances
- Use Redis for session management

### IPFS Scaling

- Use IPFS pinning services for reliability
- Consider using Filecoin for long-term storage
- Implement IPFS cluster for redundancy

## Troubleshooting

### Common Issues

**Soroban contract deployment fails**
- Check your XLM balance
- Verify network configuration
- Ensure contract is properly compiled

**IPFS upload fails**
- Verify IPFS daemon is running
- Check API URL configuration
- Ensure sufficient disk space

**ZK proof generation fails**
- Verify circuit compilation
- Check proving key file exists
- Ensure sufficient memory for proof generation

**API errors**
- Check server logs
- Verify environment variables
- Ensure all dependencies are installed

## Support

For issues and questions:
- GitHub Issues: [repository-url]
- Documentation: [docs-url]
- Email: support@gradevault.example.com
