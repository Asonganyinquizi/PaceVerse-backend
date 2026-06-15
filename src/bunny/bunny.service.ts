import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class BunnyService {
  private readonly logger = new Logger(BunnyService.name);
  private readonly libraryId: string;
  private readonly streamApiKey: string;
  private readonly storageZone: string;
  private readonly storageKey: string;
  private readonly storageHost: string;
  private readonly cdnUrl: string;
  private readonly tokenSecret: string;

  constructor(private config: ConfigService) {
    this.libraryId    = config.get('BUNNY_STREAM_LIBRARY_ID') || 'mock-library-id';
    this.streamApiKey = config.get('BUNNY_STREAM_API_KEY') || 'mock-stream-key';
    this.storageZone  = config.get('BUNNY_STORAGE_ZONE_NAME') || 'mock-zone';
    this.storageKey   = config.get('BUNNY_STORAGE_API_KEY') || 'mock-storage-key';
    this.storageHost  = config.get('BUNNY_STORAGE_HOSTNAME') || 'storage.bunnycdn.com';
    this.cdnUrl       = config.get('BUNNY_CDN_URL') || 'https://mock.b-cdn.net';
    this.tokenSecret  = config.get('BUNNY_STREAM_SECURITY_KEY') || '';
  }

  private hasStreamKeys(): boolean {
    return this.libraryId !== 'mock-library-id' && this.streamApiKey !== 'mock-stream-key';
  }

  private hasStorageKeys(): boolean {
    return this.storageZone !== 'mock-zone' && this.storageKey !== 'mock-storage-key';
  }

  async createVideoSlot(title: string) {
    if (!this.hasStreamKeys()) {
      this.logger.warn('Bunny Stream API keys missing. Returning mock video slot.');
      return {
        videoId: `mock-video-${Date.now()}`,
        signature: 'mock-signature',
        expiry: Math.floor(Date.now() / 1000) + 3600,
        libraryId: this.libraryId,
      };
    }

    try {
      const res = await fetch(
        `https://video.bunnycdn.com/library/${this.libraryId}/videos`,
        {
          method: 'POST',
          headers: { AccessKey: this.streamApiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ title }),
        },
      );
      if (!res.ok) throw new InternalServerErrorException('Bunny Stream: failed to create slot');
      const { guid: videoId } = await res.json();
      const expiry = Math.floor(Date.now() / 1000) + 3600;
      const signature = crypto
        .createHash('sha256')
        .update(`${this.libraryId}${this.streamApiKey}${expiry}${videoId}`)
        .digest('hex');
      return { videoId, signature, expiry, libraryId: this.libraryId };
    } catch (error) {
      this.logger.error('Error creating video slot', error);
      throw new InternalServerErrorException('Error creating video slot');
    }
  }

  getVideoEmbedUrl(videoId: string): string {
    return `https://iframe.mediadelivery.net/embed/${this.libraryId}/${videoId}?autoplay=false&preload=true`;
  }

  async uploadFile(
    buffer: Buffer,
    fileName: string,
    mimeType: string,
    folder: 'thumbnails' | 'pdfs' | 'images',
  ): Promise<string> {
    const unique = `${Date.now()}-${fileName.replace(/\s+/g, '-')}`;
    const path = `${folder}/${unique}`;
    
    if (!this.hasStorageKeys()) {
      this.logger.warn('Bunny Storage API keys missing. Returning mock CDN URL.');
      return `${this.cdnUrl}/${path}`;
    }

    try {
      const res = await fetch(
        `https://${this.storageHost}/${this.storageZone}/${path}`,
        {
          method: 'PUT',
          headers: { AccessKey: this.storageKey, 'Content-Type': mimeType },
          body: new Uint8Array(buffer) as any,
        },
      );
      if (!res.ok) throw new InternalServerErrorException('Bunny Storage: upload failed');
      return `${this.cdnUrl}/${path}`;
    } catch (error) {
      this.logger.error('Error uploading file to Bunny Storage', error);
      throw new InternalServerErrorException('Error uploading file to Bunny Storage');
    }
  }

  getSignedPdfUrl(rawPdfUrl: string): string {
    if (!rawPdfUrl) return '';
    const path = rawPdfUrl.replace(`${this.cdnUrl}/`, '');
    if (!this.tokenSecret) return rawPdfUrl; // Fallback if no secret configured
    
    const expiry = Math.floor(Date.now() / 1000) + 14400; // 4 hours
    const token = crypto
      .createHash('md5')
      .update(`${this.tokenSecret}${path}${expiry}`)
      .digest('base64')
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    return `${this.cdnUrl}/${path}?token=${token}&expires=${expiry}`;
  }
}
