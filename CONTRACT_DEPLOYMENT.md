# Soroban Contract Deployment Guide

This guide explains how to deploy the GradeVault smart contract to the Stellar network.

## Prerequisites

### Required Tools

1. **Rust and Cargo** - For building the contract
   ```bash
   rustc --version
   cargo --version
   ```

2. **Soroban CLI** - For deploying and interacting with the contract
   ```bash
   cargo install soroban-cli
   ```

3. **Stellar Account** - With testnet XLM for deployment fees
   - Get testnet XLM at: https://friendbot.stellar.org
   - Create account at: https://laboratory.stellar.org

### Windows-Specific Requirements

On Windows, Soroban CLI requires Visual Studio C++ build tools:

1. Download Visual Studio Build Tools from: https://visualstudio.microsoft.com/downloads/
2. Install "Desktop development with C++" workload
3. Restart your terminal
4. Install Soroban CLI: `cargo install soroban-cli`

## Deployment Steps

### 1. Configure Environment

Create or update your `.env` file:

```env
# Stellar Network Configuration
STELLAR_NETWORK=testnet
STELLAR_SECRET_KEY=YOUR_SECRET_KEY_HERE
STELLAR_PUBLIC_KEY=YOUR_PUBLIC_KEY_HERE
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org

# Soroban Contract Configuration
CONTRACT_ID=YOUR_CONTRACT_ID_HERE
CONTRACT_WASM_PATH=./contracts/target/wasm32-unknown-unknown/release/gradevault.wasm
```

### 2. Build the Contract

```bash
cd contracts
cargo build --target wasm32-unknown-unknown --release
soroban contract build
cd ..
```

### 3. Deploy the Contract

#### Using the Deployment Script (Recommended)

**Linux/Mac:**
```bash
chmod +x scripts/deploy-contract.sh
./scripts/deploy-contract.sh
```

**Windows:**
```powershell
.\scripts\deploy-contract.ps1
```

#### Manual Deployment

```bash
soroban contract deploy \
    --wasm contracts/target/wasm32-unknown-unknown/release/gradevault.wasm \
    --source YOUR_SECRET_KEY \
    --rpc-url https://soroban-testnet.stellar.org \
    --network testnet
```

Save the returned contract ID and update your `.env` file:
```env
CONTRACT_ID=YOUR_DEPLOYED_CONTRACT_ID
```

### 4. Register a University

After deployment, register your university on the contract:

```bash
soroban contract invoke \
    --id YOUR_CONTRACT_ID \
    --source YOUR_SECRET_KEY \
    --rpc-url https://soroban-testnet.stellar.org \
    --network testnet \
    -- register_university \
    --address YOUR_PUBLIC_KEY \
    --name "Your University Name"
```

### 5. Verify Deployment

Check that the contract is deployed and accessible:

```bash
soroban contract info \
    --id YOUR_CONTRACT_ID \
    --rpc-url https://soroban-testnet.stellar.org
```

## Contract Integration

The GradeVault backend automatically detects if a contract ID is configured and uses contract methods when available.

### Configuration

Set the `CONTRACT_ID` in your `.env` file:

```env
CONTRACT_ID=YOUR_DEPLOYED_CONTRACT_ID
```

### Contract Methods

The following contract methods are integrated:

- `register_university` - Register a university
- `issue_credential` - Issue a new credential
- `verify_credential` - Verify credential validity
- `get_credential` - Get credential details
- `revoke_credential` - Revoke a credential
- `get_student_credentials` - Get all credentials for a student

### Fallback Behavior

If `CONTRACT_ID` is not configured, the system falls back to using traditional Stellar assets and data entries.

## Testing the Contract

### Issue a Test Credential

```bash
soroban contract invoke \
    --id YOUR_CONTRACT_ID \
    --source YOUR_SECRET_KEY \
    --rpc-url https://soroban-testnet.stellar.org \
    --network testnet \
    -- issue_credential \
    --address YOUR_PUBLIC_KEY \
    --student_id "STU12345" \
    --credential_type "DEGREE" \
    --ipfs_hash "QmYourIPFSHash" \
    --metadata '{"degreeName":"Bachelor of Science","major":"Computer Science"}'
```

### Verify a Credential

```bash
soroban contract invoke \
    --id YOUR_CONTRACT_ID \
    --rpc-url https://soroban-testnet.stellar.org \
    --network testnet \
    -- verify_credential \
    --credential_id "CREDENTIAL_ID_FROM_ISSUE"
```

## Troubleshooting

### Soroban CLI Not Found

**Error:** `soroban: command not found`

**Solution:** Install Soroban CLI:
```bash
cargo install soroban-cli
```

### Windows Build Error

**Error:** `link.exe not found`

**Solution:** Install Visual Studio C++ build tools:
1. Download from: https://visualstudio.microsoft.com/downloads/
2. Install "Desktop development with C++" workload
3. Restart terminal

### Insufficient XLM Balance

**Error:** Transaction failed due to insufficient balance

**Solution:** Get testnet XLM from friendbot:
```bash
curl https://friendbot.stellar.org?addr=YOUR_PUBLIC_KEY
```

### Contract Deployment Failed

**Error:** Contract deployment transaction failed

**Solution:**
1. Check your XLM balance
2. Verify network configuration
3. Check RPC URL is accessible
4. Review transaction details for specific error

## Mainnet Deployment

For production deployment to Stellar mainnet:

1. Update network configuration:
```env
STELLAR_NETWORK=public
SOROBAN_RPC_URL=https://soroban-api.stellar.org
```

2. Use mainnet account with sufficient XLM
3. Thoroughly test on testnet first
4. Consider using hardware wallet for key security
5. Audit contract before mainnet deployment

## Security Considerations

- Never commit private keys to version control
- Use environment variables for secrets
- Consider using a secrets manager in production
- Rotate keys regularly
- Audit contract code before deployment
- Test thoroughly on testnet before mainnet

## Contract Upgrade

To upgrade the contract:

1. Build new contract version
2. Deploy new contract
3. Migrate data if needed
4. Update `CONTRACT_ID` in configuration
5. Update frontend/backend to use new contract

## Support

For issues:
- Check Soroban documentation: https://soroban.stellar.org/docs
- Check Stellar documentation: https://developers.stellar.org/docs
- GitHub Issues: https://github.com/your-repo/gradevault/issues
