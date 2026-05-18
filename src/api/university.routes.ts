import { Router, Request, Response } from 'express';
import { CredentialService } from '../services/credential.service';
import { University, CredentialIssueRequest } from '../types';

const router = Router();
const credentialService = new CredentialService();

// Register a new university
router.post('/register', async (req: Request, res: Response) => {
  try {
    const university: University = req.body;
    
    if (!university.id || !university.name || !university.walletAddress) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const registeredUniversity = await credentialService.registerUniversity(university);
    
    res.status(201).json({
      success: true,
      university: registeredUniversity,
    });
  } catch (error) {
    console.error('University registration error:', error);
    res.status(500).json({ error: 'Failed to register university' });
  }
});

// Issue a new credential
router.post('/issue-credential', async (req: Request, res: Response) => {
  try {
    const request: CredentialIssueRequest = req.body;
    
    if (!request.universityId || !request.studentId || 
        !request.studentWalletAddress || !request.credentialType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const credential = await credentialService.issueCredential(request);
    
    res.status(201).json({
      success: true,
      credential,
    });
  } catch (error) {
    console.error('Credential issuance error:', error);
    res.status(500).json({ error: 'Failed to issue credential' });
  }
});

// Get all credentials for a student
router.get('/credentials/:studentId', async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;
    const credentials = await credentialService.getStudentCredentials(studentId);
    
    res.json({
      success: true,
      credentials,
    });
  } catch (error) {
    console.error('Get credentials error:', error);
    res.status(500).json({ error: 'Failed to retrieve credentials' });
  }
});

// Get all credentials issued by a university
router.get('/:universityId/credentials', async (req: Request, res: Response) => {
  try {
    const { universityId } = req.params;
    const credentials = await credentialService.getUniversityCredentials(universityId);
    
    res.json({
      success: true,
      credentials,
    });
  } catch (error) {
    console.error('Get university credentials error:', error);
    res.status(500).json({ error: 'Failed to retrieve university credentials' });
  }
});

// Revoke a credential
router.post('/revoke-credential', async (req: Request, res: Response) => {
  try {
    const { credentialId, universityId } = req.body;
    
    if (!credentialId || !universityId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const revoked = await credentialService.revokeCredential(credentialId, universityId);
    
    res.json({
      success: true,
      revoked,
    });
  } catch (error) {
    console.error('Credential revocation error:', error);
    res.status(500).json({ error: 'Failed to revoke credential' });
  }
});

export default router;
