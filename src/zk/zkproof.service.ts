import { groth16 } from 'snarkjs';
import { ZKProofInput, ZKProofOutput, Credential } from '../types';

export class ZKProofService {
  private verifierKeyPath: string;
  private proverKeyPath: string;

  constructor() {
    this.verifierKeyPath = process.env.ZK_VERIFIER_KEY_PATH || './circuits/verifier.key';
    this.proverKeyPath = process.env.ZK_PROVER_KEY_PATH || './circuits/prover.key';
  }

  async generateProof(
    credential: Credential,
    revealFields: string[]
  ): Promise<ZKProofOutput> {
    try {
      // Prepare the input for the ZK circuit
      const input = this.prepareCircuitInput(credential, revealFields);
      
      // Generate the proof using snarkjs
      const { proof, publicSignals } = await groth16.fullProve(
        input,
        `${this.proverKeyPath}.wasm`,
        this.proverKeyPath
      );
      
      return {
        proof: JSON.stringify(proof),
        publicSignals,
      };
    } catch (error) {
      console.error('ZK proof generation error:', error);
      throw new Error('Failed to generate zero-knowledge proof');
    }
  }

  async verifyProof(
    proof: string,
    publicSignals: string[]
  ): Promise<boolean> {
    try {
      const proofObj = JSON.parse(proof);
      
      const verificationKey = await fetch(this.verifierKeyPath)
        .then(res => res.json());
      
      const isValid = await groth16.verify(
        verificationKey,
        publicSignals,
        proofObj
      );
      
      return isValid;
    } catch (error) {
      console.error('ZK proof verification error:', error);
      throw new Error('Failed to verify zero-knowledge proof');
    }
  }

  private prepareCircuitInput(
    credential: Credential,
    revealFields: string[]
  ): any {
    // Create a hash of the credential data
    const credentialHash = this.hashCredential(credential);
    
    // Determine which fields to reveal
    const revealMask = this.createRevealMask(credential, revealFields);
    
    return {
      credentialHash,
      revealMask,
      // Add other circuit-specific inputs as needed
    };
  }

  private hashCredential(credential: Credential): string {
    // Simple hash function for demonstration
    // In production, use a proper cryptographic hash
    const dataString = JSON.stringify({
      id: credential.id,
      universityId: credential.universityId,
      studentId: credential.studentId,
      credentialType: credential.credentialType,
      ipfsHash: credential.ipfsHash,
      issueDate: credential.issueDate,
    });
    
    return this.simpleHash(dataString);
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

  private createRevealMask(
    credential: Credential,
    revealFields: string[]
  ): number {
    // Create a bitmask for which fields to reveal
    // This is a simplified version - actual implementation depends on circuit design
    let mask = 0;
    
    if (revealFields.includes('degreeName')) mask |= 1;
    if (revealFields.includes('major')) mask |= 2;
    if (revealFields.includes('gpa')) mask |= 4;
    if (revealFields.includes('graduationDate')) mask |= 8;
    if (revealFields.includes('institutionName')) mask |= 16;
    
    return mask;
  }

  async generateSelectiveDisclosureProof(
    credential: Credential,
    employerRequirements: string[]
  ): Promise<ZKProofOutput> {
    // Generate a proof that only reveals the fields the employer needs
    return this.generateProof(credential, employerRequirements);
  }

  async verifyCredentialWithZK(
    credential: Credential,
    proof: ZKProofOutput,
    requiredFields: string[]
  ): Promise<boolean> {
    // Verify the proof
    const proofValid = await this.verifyProof(proof.proof, proof.publicSignals);
    
    if (!proofValid) {
      return false;
    }
    
    // Additional verification logic can be added here
    // For example, check that the revealed fields match requirements
    
    return true;
  }
}
