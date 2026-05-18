import { Router, Request, Response } from 'express';
import { CredentialService } from '../services/credential.service';
import { CredentialVerificationRequest } from '../types';

const router = Router();
const credentialService = new CredentialService();

// Verify a credential
router.post('/verify', async (req: Request, res: Response) => {
  try {
    const request: CredentialVerificationRequest = req.body;
    
    if (!request.credentialId) {
      return res.status(400).json({ error: 'Credential ID is required' });
    }
    
    const result = await credentialService.verifyCredential(request);
    
    res.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error('Credential verification error:', error);
    res.status(500).json({ error: 'Failed to verify credential' });
  }
});

// Get credential details
router.get('/credential/:assetId', async (req: Request, res: Response) => {
  try {
    const { assetId } = req.params;
    const credential = await credentialService.getCredential(assetId);
    
    if (!credential) {
      return res.status(404).json({ error: 'Credential not found' });
    }
    
    res.json({
      success: true,
      credential,
    });
  } catch (error) {
    console.error('Get credential error:', error);
    res.status(500).json({ error: 'Failed to retrieve credential' });
  }
});

// Verify with zero-knowledge proof
router.post('/zk-verify', async (req: Request, res: Response) => {
  try {
    const { credentialId, proof, publicSignals, requiredFields } = req.body;
    
    if (!credentialId || !proof || !publicSignals) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const credential = await credentialService.getCredential(credentialId);
    
    if (!credential) {
      return res.status(404).json({ error: 'Credential not found' });
    }
    
    // Verify the ZK proof
    const zkProofService = (await import('../zk/zkproof.service')).ZKProofService;
    const zkService = new zkProofService();
    
    const isValid = await zkService.verifyProof(proof, publicSignals);
    
    res.json({
      success: true,
      isValid,
      credential,
    });
  } catch (error) {
    console.error('ZK verification error:', error);
    res.status(500).json({ error: 'Failed to verify zero-knowledge proof' });
  }
});

// Get document from IPFS
router.get('/document/:ipfsHash', async (req: Request, res: Response) => {
  try {
    const { ipfsHash } = req.params;
    const document = await credentialService.retrieveDocumentFromIPFS(ipfsHash);
    
    res.json({
      success: true,
      document,
    });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({ error: 'Failed to retrieve document' });
  }
});

// Get IPFS gateway URL
router.get('/gateway/:ipfsHash', async (req: Request, res: Response) => {
  try {
    const { ipfsHash } = req.params;
    const gatewayUrl = credentialService.getIPFSGatewayUrl(ipfsHash);
    
    res.json({
      success: true,
      gatewayUrl,
    });
  } catch (error) {
    console.error('Get gateway URL error:', error);
    res.status(500).json({ error: 'Failed to get gateway URL' });
  }
});

export default router;
