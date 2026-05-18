# GradeVault Quick Start Guide

Get GradeVault up and running in minutes.

## Prerequisites

- Node.js 18+ installed
- Git installed
- Basic knowledge of command line

## 5-Minute Setup

### 1. Install Dependencies

```bash
cd GradeVault
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and set your Stellar testnet credentials:
- Get testnet XLM at https://friendbot.stellar.org
- Create a wallet at https://laboratory.stellar.org
- Add your public and secret keys to `.env`

### 3. Start IPFS (Optional)

For local development, you can skip this and use a public gateway:

```bash
# Install IPFS (optional)
# Visit https://docs.ipfs.io/install/

# Start IPFS daemon (optional)
ipfs daemon
```

If you skip IPFS, the system will use the public IPFS gateway.

### 4. Start the Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### 5. Open the Frontend

Open `frontend/index.html` in your browser, or serve it:

```bash
# In a new terminal
cd frontend
python -m http.server 8080
```

Then visit `http://localhost:8080`

## Testing the System

### Issue a Credential (University)

1. Go to the University tab
2. Fill in the form:
   - Student ID: `STU12345`
   - Student Wallet: Your Stellar testnet address
   - Credential Type: `DEGREE`
   - Degree Name: `Bachelor of Science`
   - Major: `Computer Science`
   - GPA: `3.8`
   - Graduation Date: `2024-05-15`
3. Click "Issue Credential"
4. Save the credential ID

### View Credentials (Student)

1. Go to the Student tab
2. Enter your wallet address
3. Click "Load Credentials"
4. View your issued credentials

### Verify a Credential (Employer)

1. Go to the Employer tab
2. Enter the credential ID from step 1
3. Optionally check "Use Zero-Knowledge Proof"
4. Click "Verify Credential"
5. See the verification result

## API Endpoints

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Issue Credential
```bash
curl -X POST http://localhost:3000/api/university/issue-credential \
  -H "Content-Type: application/json" \
  -d '{
    "universityId": "uni-001",
    "studentId": "STU12345",
    "studentWalletAddress": "YOUR_WALLET_ADDRESS",
    "credentialType": "DEGREE",
    "documentData": {"transcript": "data"},
    "metadata": {
      "degreeName": "Bachelor of Science",
      "major": "Computer Science",
      "gpa": "3.8",
      "graduationDate": "2024-05-15",
      "institutionName": "Tech University"
    }
  }'
```

### Verify Credential
```bash
curl -X POST http://localhost:3000/api/employer/verify \
  -H "Content-Type: application/json" \
  -d '{
    "credentialId": "CREDENTIAL_ID_FROM_ISSUE",
    "includeZKProof": false
  }'
```

### Get Student Credentials
```bash
curl http://localhost:3000/api/student/credentials/YOUR_WALLET_ADDRESS
```

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment
- Explore the [Soroban contract](contracts/gradevault.rs)
- Learn about [ZK circuits](circuits/)

## Troubleshooting

**"Cannot find module" errors**
- Run `npm install` again
- Delete `node_modules` and `package-lock.json`, then reinstall

**"STELLAR_SECRET_KEY not configured"**
- Make sure you copied `.env.example` to `.env`
- Add your Stellar keys to `.env`

**IPFS connection errors**
- IPFS is optional for development
- The system will use public gateway if local IPFS is not running

**Port already in use**
- Change `PORT` in `.env` to a different port
- Or stop the process using port 3000

## Support

For more help:
- Check the [GitHub Issues](https://github.com/your-repo/gradevault/issues)
- Read the [full documentation](README.md)
- Contact support at support@gradevault.example.com
