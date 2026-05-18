#!/bin/bash

# GradeVault Soroban Contract Deployment Script
# This script builds and deploys the GradeVault smart contract to Stellar

set -e

echo "🚀 GradeVault Contract Deployment Script"
echo "=========================================="

# Check if Soroban CLI is installed
if ! command -v soroban &> /dev/null; then
    echo "❌ Soroban CLI is not installed. Please install it first:"
    echo "   cargo install soroban-cli"
    exit 1
fi

# Check environment variables
if [ -z "$STELLAR_SECRET_KEY" ]; then
    echo "❌ STELLAR_SECRET_KEY environment variable is not set"
    echo "   Please set it in your .env file or export it"
    exit 1
fi

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

# Network configuration
NETWORK=${STELLAR_NETWORK:-testnet}
SOROBAN_RPC_URL=${SOROBAN_RPC_URL:-https://soroban-testnet.stellar.org}

echo "📋 Configuration:"
echo "   Network: $NETWORK"
echo "   RPC URL: $SOROBAN_RPC_URL"
echo ""

# Build the contract
echo "🔨 Building Soroban contract..."
cd contracts
cargo build --target wasm32-unknown-unknown --release
soroban contract build
cd ..
echo "✅ Contract built successfully"
echo ""

# Deploy the contract
echo "🌐 Deploying contract to $NETWORK..."
CONTRACT_ID=$(soroban contract deploy \
    --wasm contracts/target/wasm32-unknown-unknown/release/gradevault.wasm \
    --source $STELLAR_SECRET_KEY \
    --rpc-url $SOROBAN_RPC_URL \
    --network $NETWORK)

echo "✅ Contract deployed successfully!"
echo "📝 Contract ID: $CONTRACT_ID"
echo ""

# Update .env file with contract ID
if [ -f .env ]; then
    if grep -q "CONTRACT_ID=" .env; then
        sed -i "s/CONTRACT_ID=.*/CONTRACT_ID=$CONTRACT_ID/" .env
    else
        echo "CONTRACT_ID=$CONTRACT_ID" >> .env
    fi
    echo "✅ Updated .env file with contract ID"
fi

echo ""
echo "🎉 Deployment complete!"
echo ""
echo "Next steps:"
echo "1. Register a university on the contract:"
echo "   soroban contract invoke --id $CONTRACT_ID --source $STELLAR_SECRET_KEY --rpc-url $SOROBAN_RPC_URL --network $NETWORK -- register_university --address YOUR_PUBLIC_KEY --name \"Your University\""
echo ""
echo "2. Update your application to use the contract ID: $CONTRACT_ID"
echo ""
