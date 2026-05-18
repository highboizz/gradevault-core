import { create } from 'ipfs-http-client';
import { IPFSUploadResult } from '../types';

export class IPFSService {
  private client: any;
  private gatewayUrl: string;

  constructor() {
    const ipfsUrl = process.env.IPFS_API_URL || 'http://localhost:5001';
    this.client = create({ url: ipfsUrl });
    this.gatewayUrl = process.env.IPFS_GATEWAY_URL || 'https://ipfs.io/ipfs';
  }

  async uploadDocument(data: any): Promise<IPFSUploadResult> {
    try {
      const jsonString = JSON.stringify(data);
      const buffer = Buffer.from(jsonString);
      
      const result = await this.client.add(buffer);
      
      return {
        cid: result.cid.toString(),
        size: result.size,
        path: result.path,
      };
    } catch (error) {
      console.error('IPFS upload error:', error);
      throw new Error('Failed to upload document to IPFS');
    }
  }

  async uploadFile(fileBuffer: Buffer, filename: string): Promise<IPFSUploadResult> {
    try {
      const result = await this.client.add(fileBuffer, {
        pin: true,
      });
      
      return {
        cid: result.cid.toString(),
        size: result.size,
        path: result.path,
      };
    } catch (error) {
      console.error('IPFS file upload error:', error);
      throw new Error('Failed to upload file to IPFS');
    }
  }

  async retrieveDocument(cid: string): Promise<any> {
    try {
      const chunks = [];
      for await (const chunk of this.client.cat(cid)) {
        chunks.push(chunk);
      }
      
      const buffer = Buffer.concat(chunks);
      const jsonString = buffer.toString();
      
      return JSON.parse(jsonString);
    } catch (error) {
      console.error('IPFS retrieval error:', error);
      throw new Error('Failed to retrieve document from IPFS');
    }
  }

  async retrieveFile(cid: string): Promise<Buffer> {
    try {
      const chunks = [];
      for await (const chunk of this.client.cat(cid)) {
        chunks.push(chunk);
      }
      
      return Buffer.concat(chunks);
    } catch (error) {
      console.error('IPFS file retrieval error:', error);
      throw new Error('Failed to retrieve file from IPFS');
    }
  }

  getGatewayUrl(cid: string): string {
    return `${this.gatewayUrl}/${cid}`;
  }

  async pin(cid: string): Promise<void> {
    try {
      await this.client.pin.add(cid);
    } catch (error) {
      console.error('IPFS pin error:', error);
      throw new Error('Failed to pin content to IPFS');
    }
  }

  async unpin(cid: string): Promise<void> {
    try {
      await this.client.pin.rm(cid);
    } catch (error) {
      console.error('IPFS unpin error:', error);
      throw new Error('Failed to unpin content from IPFS');
    }
  }
}
