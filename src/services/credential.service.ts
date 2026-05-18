import { IPFSService } from './ipfs.service';
import { StellarService } from './stellar.service';
import { ZKProofService } from '../zk/zkproof.service';
import { 
  Credential, 
  CredentialType, 
  CredentialIssueRequest, 
  CredentialVerificationRequest,
  VerificationResult,
  University 
} from '../types';

export class CredentialService {
  private ipfsService: IPFSService;
  private stellarService: StellarService;
  private zkProofService: ZKProofService;
  private credentials: Map<string, Credential>;
  private universities: Map<string, University>;
  private useContract: boolean;

  constructor() {
    this.ipfsService = new IPFSService();
    this.stellarService = new StellarService();
    this.zkProofService = new ZKProofService();
    this.credentials = new Map();
    this.universities = new Map();
    
    // Check if contract ID is configured to determine if we should use contract
    this.useContract = !!process.env.CONTRACT_ID;
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData(): void {
    // Add sample university
    const sampleUniversity: University = {
      id: 'uni-001',
      name: 'Tech University',
      walletAddress: this.stellarService.getPublicKey(),
      isRegistered: true,
      registrationDate: Date.now(),
    };
    this.universities.set(sampleUniversity.id, sampleUniversity);
  }

  async issueCredential(request: CredentialIssueRequest): Promise<Credential> {
    // Verify university is registered
    const university = this.universities.get(request.universityId);
    if (!university || !university.isRegistered) {
      throw new Error('University not registered');
    }

    // Upload document data to IPFS
    const ipfsResult = await this.ipfsService.uploadDocument({
      documentData: request.documentData,
      metadata: request.metadata,
      issueDate: Date.now(),
    });

    // Create credential object
    const credential: Credential = {
      id: this.generateCredentialId(request.universityId, request.studentId),
      universityId: request.universityId,
      studentId: request.studentId,
      studentWalletAddress: request.studentWalletAddress,
      credentialType: request.credentialType,
      ipfsHash: ipfsResult.cid,
      issueDate: Date.now(),
      expiryDate: request.expiryDate,
      isRevoked: false,
      metadata: request.metadata,
    };

    // Issue credential on Stellar (using contract if configured)
    if (this.useContract) {
      await this.stellarService.issueCredentialOnContract(
        university.walletAddress,
        credential.studentId,
        credential.credentialType,
        ipfsResult.cid,
        credential.metadata,
        credential.expiryDate
      );
      console.log('Credential issued via Soroban contract');
    } else {
      await this.stellarService.issueCredential(credential, ipfsResult.cid);
      console.log('Credential issued via Stellar asset');
    }

    // Store credential in memory (in production, use a database)
    this.credentials.set(credential.id, credential);

    return credential;
  }

  async verifyCredential(
    request: CredentialVerificationRequest
  ): Promise<VerificationResult> {
    let credential = this.credentials.get(request.credentialId);
    
    // If not found locally and contract is configured, try to get from contract
    if (!credential && this.useContract) {
      try {
        const contractCredential = await this.stellarService.getCredentialFromContract(request.credentialId);
        if (contractCredential) {
          credential = this.mapContractCredential(contractCredential);
          this.credentials.set(request.credentialId, credential);
        }
      } catch (error) {
        console.error('Error fetching credential from contract:', error);
      }
    }
    
    if (!credential) {
      return {
        isValid: false,
        reason: 'Credential not found',
      };
    }

    // Check if revoked
    if (credential.isRevoked) {
      return {
        isValid: false,
        reason: 'Credential has been revoked',
      };
    }

    // Check if expired
    if (credential.expiryDate && credential.expiryDate < Date.now()) {
      return {
        isValid: false,
        reason: 'Credential has expired',
      };
    }

    // Verify on Stellar (using contract if configured)
    let onChainValid = false;
    if (this.useContract) {
      onChainValid = await this.stellarService.verifyCredentialOnContract(credential.id);
    } else {
      onChainValid = await this.stellarService.verifyCredentialOnChain(
        credential.id,
        credential.studentWalletAddress
      );
    }

    if (!onChainValid) {
      return {
        isValid: false,
        reason: 'Credential not found on blockchain',
      };
    }

    // If ZK proof verification is requested
    if (request.includeZKProof && request.revealFields) {
      const proof = await this.zkProofService.generateProof(
        credential,
        request.revealFields
      );

      const zkValid = await this.zkProofService.verifyCredentialWithZK(
        credential,
        proof,
        request.revealFields
      );

      if (!zkValid) {
        return {
          isValid: false,
          reason: 'Zero-knowledge proof verification failed',
        };
      }
    }

    return {
      isValid: true,
      credential,
    };
  }

  async getCredential(credentialId: string): Promise<Credential | null> {
    let credential = this.credentials.get(credentialId);
    
    // If not found locally and contract is configured, try to get from contract
    if (!credential && this.useContract) {
      try {
        const contractCredential = await this.stellarService.getCredentialFromContract(credentialId);
        if (contractCredential) {
          credential = this.mapContractCredential(contractCredential);
          this.credentials.set(credentialId, credential);
        }
      } catch (error) {
        console.error('Error fetching credential from contract:', error);
      }
    }
    
    return credential || null;
  }

  async getStudentCredentials(studentId: string): Promise<Credential[]> {
    let studentCredentials: Credential[] = [];
    
    // If contract is configured, fetch from contract
    if (this.useContract) {
      try {
        const contractCredentialIds = await this.stellarService.getStudentCredentialsFromContract(studentId);
        for (const credId of contractCredentialIds) {
          const cred = await this.getCredential(credId);
          if (cred) {
            studentCredentials.push(cred);
          }
        }
      } catch (error) {
        console.error('Error fetching student credentials from contract:', error);
      }
    }
    
    // Also check local storage
    for (const credential of this.credentials.values()) {
      if (credential.studentId === studentId && !studentCredentials.find(c => c.id === credential.id)) {
        studentCredentials.push(credential);
      }
    }
    
    return studentCredentials;
  }

  async getUniversityCredentials(universityId: string): Promise<Credential[]> {
    const universityCredentials: Credential[] = [];
    
    for (const credential of this.credentials.values()) {
      if (credential.universityId === universityId) {
        universityCredentials.push(credential);
      }
    }
    
    return universityCredentials;
  }

  async revokeCredential(
    credentialId: string,
    universityId: string
  ): Promise<boolean> {
    const credential = this.credentials.get(credentialId);
    
    if (!credential) {
      throw new Error('Credential not found');
    }

    if (credential.universityId !== universityId) {
      throw new Error('University does not own this credential');
    }

    // Revoke on Stellar (using contract if configured)
    if (this.useContract) {
      const university = this.universities.get(universityId);
      if (!university) {
        throw new Error('University not found');
      }
      await this.stellarService.revokeCredentialOnContract(university.walletAddress, credentialId);
      console.log('Credential revoked via Soroban contract');
    } else {
      await this.stellarService.revokeCredential(
        credentialId,
        credential.studentWalletAddress
      );
      console.log('Credential revoked via Stellar asset');
    }

    // Update local state
    credential.isRevoked = true;
    this.credentials.set(credentialId, credential);

    return true;
  }

  async generateZKProof(
    credentialId: string,
    revealFields: string[]
  ): Promise<any> {
    const credential = this.credentials.get(credentialId);
    
    if (!credential) {
      throw new Error('Credential not found');
    }

    return this.zkProofService.generateProof(credential, revealFields);
  }

  async registerUniversity(university: University): Promise<University> {
    // Register on Stellar (using contract if configured)
    if (this.useContract) {
      await this.stellarService.registerUniversityOnContract(university.walletAddress, university.name);
      console.log('University registered via Soroban contract');
    } else {
      await this.stellarService.registerUniversity(university);
      console.log('University registered via Stellar data entry');
    }
    
    // Store locally
    university.isRegistered = true;
    university.registrationDate = Date.now();
    this.universities.set(university.id, university);
    
    return university;
  }

  getUniversity(universityId: string): University | null {
    return this.universities.get(universityId) || null;
  }

  getAllUniversities(): University[] {
    return Array.from(this.universities.values());
  }

  private generateCredentialId(universityId: string, studentId: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `${universityId}-${studentId}-${timestamp}-${random}`;
  }

  private mapContractCredential(contractData: any): Credential {
    // Map contract data to Credential type
    return {
      id: contractData.id,
      universityId: contractData.university_id,
      studentId: contractData.student_id,
      studentWalletAddress: contractData.student_wallet_address || '',
      credentialType: contractData.credential_type,
      ipfsHash: contractData.ipfs_hash,
      issueDate: contractData.issue_date,
      expiryDate: contractData.expiry_date,
      isRevoked: contractData.is_revoked,
      metadata: contractData.metadata || {},
    };
  }

  async retrieveDocumentFromIPFS(ipfsHash: string): Promise<any> {
    return this.ipfsService.retrieveDocument(ipfsHash);
  }

  getIPFSGatewayUrl(ipfsHash: string): string {
    return this.ipfsService.getGatewayUrl(ipfsHash);
  }

  isUsingContract(): boolean {
    return this.useContract;
  }
}
