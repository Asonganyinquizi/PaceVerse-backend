// src/videos/videos.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma.service";
import axios from "axios";
import FormData from "form-data";
import * as crypto from "crypto";

@Injectable()
export class VideosService {
  private apiKey: string;
  private libraryId: string;
  private securityKey: string;
  private cdnUrl: string;
  private baseUrl = "https://video.bunnycdn.com";

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    this.apiKey      = config.get<string>("BUNNY_STREAM_API_KEY")!;
    this.libraryId   = config.get<string>("BUNNY_STREAM_LIBRARY_ID")!;
    this.securityKey = config.get<string>("BUNNY_STREAM_SECURITY_KEY")!;
    this.cdnUrl      = config.get<string>("BUNNY_STREAM_CDN_URL")!;
  }

  /**
   * Generates a signed token for Bunny Stream videos.
   * Prevents hotlinking and ensures URLs expire.
   */
  private generateToken(videoId: string, expires: number): string {
    const data = this.securityKey + videoId + expires.toString();
    return crypto.createHash("sha256").update(data).digest("hex");
  }

  /**
   * Wraps a raw URL with expiration tokens
   */
  private signUrl(videoId: string, baseUrl: string, expirationHours: number = 2): string {
    const expires = Math.floor(Date.now() / 1000) + expirationHours * 3600;
    const token = this.generateToken(videoId, expires);
    return `${baseUrl}?token=${token}&expires=${expires}`;
  }

  // ── Bunny Stream API headers ──────────────────────────────
  private get headers() {
    return {
      AccessKey: this.apiKey,
      "Content-Type": "application/json",
    };
  }

  // ── Step 1: Create video object in Bunny ──────────────────
  async createVideo(title: string) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/library/${this.libraryId}/videos`,
        { title },
        { headers: this.headers },
      );
      return response.data;
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to create video: ${error.message}`,
      );
    }
  }

  // ── Step 2: Upload video file to Bunny ────────────────────
  async uploadVideo(
    instructorId: string,
    file: Express.Multer.File,
    courseId: string,
    title: string,
  ) {
    // 1. validate file type
    const allowedTypes = ["video/mp4", "video/mpeg", "video/quicktime", "video/webm"];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid video type. Allowed: mp4, mpeg, mov, webm`,
      );
    }

    // 2. validate size — 2GB max
    const maxSize = 2 * 1024 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException("Video too large. Max size: 2GB");
    }

    // 3. create video object in Bunny
    const video = await this.createVideo(title);
    const videoId = video.guid;

    // 4. upload the actual video file
    try {
      const form = new FormData();
      form.append("file", file.buffer, {
        filename:    file.originalname,
        contentType: file.mimetype,
      });

      await axios.put(
        `${this.baseUrl}/library/${this.libraryId}/videos/${videoId}`,
        file.buffer,
        {
          headers: {
            AccessKey:        this.apiKey,
            "Content-Type":   file.mimetype,
          },
          maxContentLength: Infinity,
          maxBodyLength:    Infinity,
        },
      );
    } catch (error) {
      throw new InternalServerErrorException(
        `Video upload failed: ${error.message}`,
      );
    }

    // 5. build video URLs
    const pullZoneDomain = `${this.libraryId}.b-cdn.net`;
    const baseEmbedUrl   = `${this.cdnUrl}/embed/${this.libraryId}/${videoId}`;
    const baseHlsUrl     = `https://${pullZoneDomain}/${videoId}/playlist.m3u8`;
    
    // Sign the URLs for protection
    const streamUrl      = this.signUrl(videoId, baseEmbedUrl);
    const hlsUrl         = this.signUrl(videoId, baseHlsUrl);
    const thumbnailUrl   = `https://${pullZoneDomain}/${videoId}/thumbnail.jpg`;

    // 6. update course with video URL (we'll store the HLS URL for better playback)
    await this.prisma.course.update({
      where: { id: courseId },
      data:  { videoUrl: hlsUrl },
    });

    // 7. save upload record
    await this.prisma.upload.create({
      data: {
        userId:   instructorId,
        url:      hlsUrl,
        key:      videoId,
        type:     "video",
        size:     file.size,
        mimeType: file.mimetype,
      },
    });

    return {
      videoId,
      streamUrl,    // SIGNED
      hlsUrl,       // SIGNED
      thumbnailUrl, 
      title,
      status: "processing",
    };
  }

  // ── Get video details from Bunny ──────────────────────────
  async getVideo(videoId: string) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/library/${this.libraryId}/videos/${videoId}`,
        { headers: this.headers },
      );

      const video = response.data;
      const pullZoneDomain = `${this.libraryId}.b-cdn.net`;

      const baseEmbedUrl = `${this.cdnUrl}/embed/${this.libraryId}/${video.guid}`;
      const baseHlsUrl   = `https://${pullZoneDomain}/${video.guid}/playlist.m3u8`;

      return {
        videoId:      video.guid,
        title:        video.title,
        status:       video.status, 
        isReady:      video.status === 3,
        duration:     video.length,
        size:         video.storageSize,
        views:        video.views,
        thumbnailUrl: `https://${pullZoneDomain}/${video.guid}/thumbnail.jpg`,
        streamUrl:    this.signUrl(video.guid, baseEmbedUrl),
        hlsUrl:       this.signUrl(video.guid, baseHlsUrl),
      };
    } catch (error) {
      throw new NotFoundException(`Video ${videoId} not found`);
    }
  }

  // ── Get all videos in library ─────────────────────────────
  async getAllVideos(page: number = 1, perPage: number = 20) {
    try {
      const response = await axios.get(
        `${this.baseUrl}/library/${this.libraryId}/videos`,
        {
          headers: this.headers,
          params:  { page, itemsPerPage: perPage },
        },
      );
      return response.data;
    } catch (error) {
      throw new InternalServerErrorException("Failed to fetch videos");
    }
  }

  // ── Delete video from Bunny ───────────────────────────────
  async deleteVideo(videoId: string, instructorId: string) {
    // check upload belongs to instructor
    const upload = await this.prisma.upload.findFirst({
      where: { key: videoId, userId: instructorId },
    });

    if (!upload) {
      throw new BadRequestException(
        "Video not found or you do not have permission",
      );
    }

    try {
      await axios.delete(
        `${this.baseUrl}/library/${this.libraryId}/videos/${videoId}`,
        { headers: this.headers },
      );
    } catch (error) {
      throw new InternalServerErrorException(
        `Delete failed: ${error.message}`,
      );
    }

    await this.prisma.upload.delete({ where: { id: upload.id } });

    return { message: "Video deleted successfully" };
  }

  // ── Get video thumbnail ───────────────────────────────────
  async getVideoThumbnail(videoId: string) {
    return {
      thumbnailUrl: `https://${this.libraryId}.b-cdn.net/${videoId}/thumbnail.jpg`,
      // Bunny auto-generates thumbnails at different timestamps
      thumbnails: [
        `https://${this.libraryId}.b-cdn.net/${videoId}/thumbnail_1.jpg`,
        `https://${this.libraryId}.b-cdn.net/${videoId}/thumbnail_2.jpg`,
        `https://${this.libraryId}.b-cdn.net/${videoId}/thumbnail_3.jpg`,
      ],
    };
  }

  // ── Get video captions ────────────────────────────────────
  async addCaption(
    videoId: string,
    language: string,
    captionFile: Express.Multer.File,
  ) {
    try {
      await axios.post(
        `${this.baseUrl}/library/${this.libraryId}/videos/${videoId}/captions/${language}`,
        { captionsFile: captionFile.buffer.toString("base64") },
        { headers: this.headers },
      );
      return { message: `Caption added for language: ${language}` };
    } catch (error) {
      throw new InternalServerErrorException("Failed to add caption");
    }
  }
}