# GradeVault Soroban Contract Deployment Script for Windows
# This script builds and deploys the GradeVault smart contract to Stellar

Write-Host "🚀 GradeVault Contract Deployment Script" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""

# Check if Soroban CLI is installed
try {
    $sorobanVersion = soroban --version 2>&1
    Write-Host "✅ Soroban CLI found: $sorobanVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Soroban CLI is not installed. Please install it first:" -ForegroundColor Red
    Write-Host "   cargo install soroban-cli" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Note: Soroban CLI requires Visual Studio C++ build tools on Windows." -ForegroundColor Yellow
    Write-Host "Install Visual Studio Build Tools from: https://visualstudio.microsoft.com/downloads/" -ForegroundColor Yellow
    exit 1
}

# Check environment variables
$envFile = ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match '^([^=]+)=(.*)$') {
            [Environment]::SetEnvironmentVariable($matches[1], $matches[2], "Process")
        }
    }
}

if (-not $env:STELLAR_SECRET_KEY) {
    Write-Host "❌ STELLAR_SECRET_KEY environment variable is not set" -ForegroundColor Red
    Write-Host "   Please set it in your .env file" -ForegroundColor Yellow
    exit 1
}

# Network configuration
$NETWORK = if ($env:STELLAR_NETWORK) { $env:STELLAR_NETWORK } else { "testnet" }
$SOROBAN_RPC_URL = if ($env:SOROBAN_RPC_URL) { $env:SOROBAN_RPC_URL } else { "https://soroban-testnet.stellar.org" }

Write-Host "📋 Configuration:" -ForegroundColor Cyan
Write-Host "   Network: $NETWORK" -ForegroundColor White
Write-Host "   RPC URL: $SOROBAN_RPC_URL" -ForegroundColor White
Write-Host ""

# Build the contract
Write-Host "🔨 Building Soroban contract..." -ForegroundColor Yellow
Set-Location contracts
cargo build --target wasm32-unknown-unknown --release
soroban contract build
Set-Location ..
Write-Host "✅ Contract built successfully" -ForegroundColor Green
Write-Host ""

# Deploy the contract
Write-Host "🌐 Deploying contract to $NETWORK..." -ForegroundColor Yellow
$CONTRACT_ID = soroban contract deploy `
    --wasm contracts/target/wasm32-unknown-unknown/release/gradevault.wasm `
    --source $env:STELLAR_SECRET_KEY `
    --rpc-url $SOROBAN_RPC_URL `
    --network $NETWORK

Write-Host "✅ Contract deployed successfully!" -ForegroundColor Green
Write-Host "📝 Contract ID: $CONTRACT_ID" -ForegroundColor Cyan
Write-Host ""

# Update .env file with contract ID
if (Test-Path $envFile) {
    $envContent = Get-Content $envFile
    $contractIdLine = "CONTRACT_ID=$CONTRACT_ID"
    
    if ($envContent -match "CONTRACT_ID=") {
        $envContent = $envContent -replace "CONTRACT_ID=.*", $contractIdLine
    } else {
        $envContent += $contractIdLine
    }
    
    $envContent | Set-Content $envFile
    Write-Host "✅ Updated .env file with contract ID" -ForegroundColor Green
}

Write-Host ""
Write-Host "🎉 Deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Register a university on the contract:" -ForegroundColor White
Write-Host "   soroban contract invoke --id $CONTRACT_ID --source `$env:STELLAR_SECRET_KEY --rpc-url $SOROBAN_RPC_URL --network $NETWORK -- register_university --address YOUR_PUBLIC_KEY --name `"Your University`"" -ForegroundColor Yellow
Write-Host ""
Write-Host "2. Update your application to use the contract ID: $CONTRACT_ID" -ForegroundColor White
Write-Host ""
