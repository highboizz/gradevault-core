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

  constructor() {
    this.ipfsService = new IPFSService();
    this.stellarService = new StellarService();
    this.zkProofService = new ZKProofService();
    this.credentials = new Map();
    this.universities = new Map();
    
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

    // Issue credential on Stellar
    await this.stellarService.issueCredential(credential, ipfsResult.cid);

    // Store credential in memory (in production, use a database)
    this.credentials.set(credential.id, credential);

    return credential;
  }

  async verifyCredential(
    request: CredentialVerificationRequest
  ): Promise<VerificationResult> {
    const credential = this.credentials.get(request.credentialId);
    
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

    // Verify on Stellar
    const onChainValid = await this.stellarService.verifyCredentialOnChain(
      credential.id,
      credential.studentWalletAddress
    );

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
    return this.credentials.get(credentialId) || null;
  }

  async getStudentCredentials(studentId: string): Promise<Credential[]> {
    const studentCredentials: Credential[] = [];
    
    for (const credential of this.credentials.values()) {
      if (credential.studentId === studentId) {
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

    // Revoke on Stellar
    await this.stellarService.revokeCredential(
      credentialId,
      credential.studentWalletAddress
    );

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
    // Register on Stellar
    await this.stellarService.registerUniversity(university);
    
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

  async retrieveDocumentFromIPFS(ipfsHash: string): Promise<any> {
    return this.ipfsService.retrieveDocument(ipfsHash);
  }

  getIPFSGatewayUrl(ipfsHash: string): string {
    return this.ipfsService.getGatewayUrl(ipfsHash);
  }
}
