export enum CredentialType {
  TRANSCRIPT = 'TRANSCRIPT',
  DEGREE = 'DEGREE',
  CERTIFICATE = 'CERTIFICATE',
  COURSE_COMPLETION = 'COURSE_COMPLETION',
}

export interface Credential {
  id: string;
  universityId: string;
  studentId: string;
  studentWalletAddress: string;
  credentialType: CredentialType;
  ipfsHash: string;
  issueDate: number;
  expiryDate?: number;
  isRevoked: boolean;
  metadata: Record<string, string>;
}

export interface University {
  id: string;
  name: string;
  walletAddress: string;
  isRegistered: boolean;
  registrationDate: number;
}

export interface CredentialMetadata {
  degreeName?: string;
  major?: string;
  gpa?: string;
  graduationDate?: string;
  courseName?: string;
  credits?: string;
  grade?: string;
  institutionName?: string;
  [key: string]: string | undefined;
}

export interface VerificationResult {
  isValid: boolean;
  credential?: Credential;
  reason?: string;
}

export interface ZKProofInput {
  credentialId: string;
  studentId: string;
  universityId: string;
  revealFields: string[];
}

export interface ZKProofOutput {
  proof: string;
  publicSignals: string[];
}

export interface IPFSUploadResult {
  cid: string;
  size: number;
  path: string;
}

export interface CredentialIssueRequest {
  universityId: string;
  studentId: string;
  studentWalletAddress: string;
  credentialType: CredentialType;
  documentData: any;
  metadata: CredentialMetadata;
  expiryDate?: number;
}

export interface CredentialVerificationRequest {
  credentialId: string;
  includeZKProof?: boolean;
  revealFields?: string[];
}
