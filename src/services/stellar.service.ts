import { 
  TransactionBuilder, 
  Networks, 
  Asset, 
  Keypair, 
  Operation,
  Server,
  Horizon,
  xdr
} from '@stellar/stellar-sdk';
import { Credential, CredentialType, University } from '../types';

export class StellarService {
  private server: Server;
  private network: string;
  private keypair: Keypair;
  private contractId: string | null;

  constructor() {
    const horizonUrl = process.env.STELLAR_NETWORK === 'testnet' 
      ? 'https://horizon-testnet.stellar.org'
      : 'https://horizon.stellar.org';
    
    this.server = new Server(horizonUrl);
    this.network = process.env.STELLAR_NETWORK || 'testnet';
    
    const secretKey = process.env.STELLAR_SECRET_KEY;
    if (!secretKey) {
      throw new Error('STELLAR_SECRET_KEY not configured');
    }
    this.keypair = Keypair.fromSecret(secretKey);
    
    this.contractId = process.env.CONTRACT_ID || null;
  }

  getPublicKey(): string {
    return this.keypair.publicKey();
  }

  setContractId(contractId: string): void {
    this.contractId = contractId;
  }

  getContractId(): string | null {
    return this.contractId;
  }

  async createCredentialAsset(
    credentialId: string,
    universityName: string
  ): Promise<Asset> {
    const assetCode = this.generateAssetCode(credentialId);
    const asset = new Asset(assetCode, this.getPublicKey());
    return asset;
  }

  private generateAssetCode(credentialId: string): string {
    // Generate a unique asset code (max 12 characters for Stellar)
    const hash = this.simpleHash(credentialId);
    return `GV${hash.substring(0, 10)}`.toUpperCase();
  }

  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }

  async issueCredential(
    credential: Credential,
    ipfsHash: string
  ): Promise<string> {
    try {
      const account = await this.server.loadAccount(this.getPublicKey());
      
      const asset = await this.createCredentialAsset(credential.id, 'University');
      
      const transaction = new TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: this.network === 'testnet' 
          ? Networks.TESTNET 
          : Networks.PUBLIC,
      })
        .addOperation(
          Operation.payment({
            destination: credential.studentWalletAddress,
            asset: asset,
            amount: '1', // 1 unit represents the credential
          })
        )
        .addOperation(
          Operation.manageData({
            name: `credential_${credential.id}`,
            value: JSON.stringify({
              ipfsHash,
              credentialType: credential.credentialType,
              issueDate: credential.issueDate,
              universityId: credential.universityId,
            }),
          })
        )
        .setTimeout(30)
        .build();

      transaction.sign(this.keypair);
      
      const result = await this.server.submitTransaction(transaction);
      
      return result.hash;
    } catch (error) {
      console.error('Stellar transaction error:', error);
      throw new Error('Failed to issue credential on Stellar');
    }
  }

  async verifyCredentialOnChain(
    credentialId: string,
    studentAddress: string
  ): Promise<boolean> {
    try {
      const account = await this.server.loadAccount(studentAddress);
      const assetCode = this.generateAssetCode(credentialId);
      
      // Check if the account holds the credential asset
      const balances = account.balances;
      const hasCredential = balances.some((balance: any) => {
        if (balance.asset_code === assetCode && 
            balance.asset_issuer === this.getPublicKey()) {
          return parseFloat(balance.balance) >= 1;
        }
        return false;
      });
      
      return hasCredential;
    } catch (error) {
      console.error('Stellar verification error:', error);
      return false;
    }
  }

  async getTransactionDetails(transactionHash: string): Promise<any> {
    try {
      const transaction = await this.server.transactions().transaction(transactionHash).call();
      return transaction;
    } catch (error) {
      console.error('Stellar transaction lookup error:', error);
      throw new Error('Failed to retrieve transaction details');
    }
  }

  async registerUniversity(university: University): Promise<string> {
    try {
      const account = await this.server.loadAccount(this.getPublicKey());
      
      const transaction = new TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: this.network === 'testnet' 
          ? Networks.TESTNET 
          : Networks.PUBLIC,
      })
        .addOperation(
          Operation.manageData({
            name: `university_${university.walletAddress}`,
            value: JSON.stringify({
              name: university.name,
              registrationDate: university.registrationDate,
            }),
          })
        )
        .setTimeout(30)
        .build();

      transaction.sign(this.keypair);
      
      const result = await this.server.submitTransaction(transaction);
      
      return result.hash;
    } catch (error) {
      console.error('University registration error:', error);
      throw new Error('Failed to register university on Stellar');
    }
  }

  async revokeCredential(credentialId: string, studentAddress: string): Promise<string> {
    try {
      const account = await this.server.loadAccount(this.getPublicKey());
      const assetCode = this.generateAssetCode(credentialId);
      const asset = new Asset(assetCode, this.getPublicKey());
      
      const transaction = new TransactionBuilder(account, {
        fee: '100',
        networkPassphrase: this.network === 'testnet' 
          ? Networks.TESTNET 
          : Networks.PUBLIC,
      })
        .addOperation(
          Operation.payment({
            destination: this.getPublicKey(),
            asset: asset,
            amount: '1', // Reclaim the credential
            source: studentAddress,
          })
        )
        .addOperation(
          Operation.manageData({
            name: `revoked_${credentialId}`,
            value: Date.now().toString(),
          })
        )
        .setTimeout(30)
        .build();

      transaction.sign(this.keypair);
      
      const result = await this.server.submitTransaction(transaction);
      
      return result.hash;
    } catch (error) {
      console.error('Credential revocation error:', error);
      throw new Error('Failed to revoke credential on Stellar');
    }
  }

  // Soroban Contract Integration Methods
  async invokeContractMethod(
    methodName: string,
    args: any[]
  ): Promise<any> {
    if (!this.contractId) {
      throw new Error('Contract ID not configured. Please set CONTRACT_ID in environment variables.');
    }

    try {
      // This would use the Soroban SDK to invoke contract methods
      // For now, this is a placeholder for the actual implementation
      console.log(`Invoking contract method ${methodName} with args:`, args);
      
      // TODO: Implement actual Soroban contract invocation
      // This requires @stellar/soroban-sdk and proper setup
      
      return { success: true, message: 'Contract method invoked' };
    } catch (error) {
      console.error('Contract invocation error:', error);
      throw new Error('Failed to invoke contract method');
    }
  }

  async registerUniversityOnContract(
    universityAddress: string,
    universityName: string
  ): Promise<string> {
    return this.invokeContractMethod('register_university', [universityAddress, universityName]);
  }

  async issueCredentialOnContract(
    universityAddress: string,
    studentId: string,
    credentialType: CredentialType,
    ipfsHash: string,
    metadata: Record<string, string>,
    expiryDate?: number
  ): Promise<string> {
    return this.invokeContractMethod('issue_credential', [
      universityAddress,
      studentId,
      credentialType,
      ipfsHash,
      metadata,
      expiryDate
    ]);
  }

  async verifyCredentialOnContract(credentialId: string): Promise<boolean> {
    const result = await this.invokeContractMethod('verify_credential', [credentialId]);
    return result.isValid || false;
  }

  async getCredentialFromContract(credentialId: string): Promise<any> {
    return this.invokeContractMethod('get_credential', [credentialId]);
  }

  async revokeCredentialOnContract(
    universityAddress: string,
    credentialId: string
  ): Promise<void> {
    await this.invokeContractMethod('revoke_credential', [universityAddress, credentialId]);
  }

  async getStudentCredentialsFromContract(studentId: string): Promise<string[]> {
    const result = await this.invokeContractMethod('get_student_credentials', [studentId]);
    return result.credentials || [];
  }
}
