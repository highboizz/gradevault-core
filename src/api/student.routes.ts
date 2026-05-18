import { Router, Request, Response } from 'express';
import { CredentialService } from '../services/credential.service';

const router = Router();
const credentialService = new CredentialService();

// Get student's credentials
router.get('/credentials/:walletAddress', async (req: Request, res: Response) => {
  try {
    const { walletAddress } = req.params;
    
    // In a real implementation, you'd query by wallet address
    // For now, we'll return all credentials (filtering would be done in production)
    const credentials = await credentialService.getStudentCredentials(walletAddress);
    
    res.json({
      success: true,
      credentials,
    });
  } catch (error) {
    console.error('Get student credentials error:', error);
    res.status(500).json({ error: 'Failed to retrieve student credentials' });
  }
});

// Get specific credential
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

// Generate zero-knowledge proof
router.post('/generate-proof', async (req: Request, res: Response) => {
  try {
    const { credentialId, revealFields } = req.body;
    
    if (!credentialId || !revealFields) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const proof = await credentialService.generateZKProof(credentialId, revealFields);
    
    res.json({
      success: true,
      proof,
    });
  } catch (error) {
    console.error('Generate proof error:', error);
    res.status(500).json({ error: 'Failed to generate zero-knowledge proof' });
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

export default router;
