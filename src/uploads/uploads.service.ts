// src/uploads/uploads.service.ts
import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma.service";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import * as path from "path";

@Injectable()
export class UploadsService {
  private storageApiKey: string;
  private storageZone: string;
  private storageRegion: string;
  private cdnUrl: string;

  private readonly allowedTypes = {
    image:    ["image/jpeg", "image/png", "image/gif", "image/webp"],
    audio:    ["audio/mpeg", "audio/wav", "audio/ogg", "audio/webm"],
    document: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
  };

  private readonly maxSizes = {
    image:    5 * 1024 * 1024,  //   5MB
    audio:    50 * 1024 * 1024, //  50MB
    document: 20 * 1024 * 1024, //  20MB
  };

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
  ) {
    this.storageApiKey = config.get<string>("BUNNY_STORAGE_API_KEY")!;
    this.storageZone   = config.get<string>("BUNNY_STORAGE_ZONE_NAME")!;
    this.storageRegion = config.get<string>("BUNNY_STORAGE_REGION") || "de";
    this.cdnUrl        = config.get<string>("BUNNY_CDN_URL")!;
  }

  // ── Get Bunny Storage base URL ────────────────────────────
  private get storageUrl() {
    const regions: Record<string, string> = {
      de: "storage.bunnycdn.com",
      ny: "ny.storage.bunnycdn.com",
      la: "la.storage.bunnycdn.com",
      sg: "sg.storage.bunnycdn.com",
      syd: "syd.storage.bunnycdn.com",
    };
    return `https://${regions[this.storageRegion] || regions.de}`;
  }

  // ── Upload file to Bunny Storage ──────────────────────────
  async uploadFile(
    userId: string,
    file: Express.Multer.File,
    type: string,
    folder: string = "general",
  ) {
    // 1. validate type
    const allowed = this.allowedTypes[type as keyof typeof this.allowedTypes];
    if (!allowed) {
      throw new BadRequestException(`Invalid upload type: ${type}`);
    }

    if (!allowed.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed: ${allowed.join(", ")}`,
      );
    }

    // 2. validate size
    const maxSize = this.maxSizes[type as keyof typeof this.maxSizes];
    if (file.size > maxSize) {
      throw new BadRequestException(
        `File too large. Max: ${maxSize / 1024 / 1024}MB`,
      );
    }

    // 3. generate unique path
    const ext      = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    const key      = `${folder}/${userId}/${filename}`;

    // 4. upload to Bunny Storage
    try {
      await axios.put(
        `${this.storageUrl}/${this.storageZone}/${key}`,
        file.buffer,
        {
          headers: {
            AccessKey:      this.storageApiKey,
            "Content-Type": file.mimetype,
          },
        },
      );
    } catch (error) {
      throw new InternalServerErrorException(
        `Upload failed: ${error.message}`,
      );
    }

    // 5. build CDN URL
    const url = `${this.cdnUrl}/${key}`;

    // 6. save to database
    const upload = await this.prisma.upload.create({
      data: {
        userId,
        url,
        key,
        type,
        size:     file.size,
        mimeType: file.mimetype,
      },
    });

    return {
      id:           upload.id,
      url,
      key,
      type,
      size:         file.size,
      mimeType:     file.mimetype,
      originalName: file.originalname,
    };
  }

  // ── Upload multiple files ─────────────────────────────────
  async uploadMultiple(
    userId: string,
    files: Express.Multer.File[],
    type: string,
    folder: string = "general",
  ) {
    return Promise.all(
      files.map((file) => this.uploadFile(userId, file, type, folder)),
    );
  }

  // ── Delete file from Bunny Storage ────────────────────────
  async deleteFile(userId: string, key: string) {
    const upload = await this.prisma.upload.findFirst({
      where: { key, userId },
    });

    if (!upload) {
      throw new BadRequestException("File not found or access denied");
    }

    try {
      await axios.delete(
        `${this.storageUrl}/${this.storageZone}/${key}`,
        {
          headers: { AccessKey: this.storageApiKey },
        },
      );
    } catch (error) {
      throw new InternalServerErrorException(
        `Delete failed: ${error.message}`,
      );
    }

    await this.prisma.upload.delete({ where: { id: upload.id } });

    return { message: "File deleted successfully" };
  }

  // ── Get user uploads ──────────────────────────────────────
  async getUserUploads(userId: string, type?: string) {
    return this.prisma.upload.findMany({
      where: {
        userId,
        ...(type && { type }),
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // ── Update user avatar ────────────────────────────────────
  async uploadAvatar(userId: string, file: Express.Multer.File) {
    const result = await this.uploadFile(userId, file, "image", "avatars");

    await this.prisma.user.update({
      where: { id: userId },
      data:  { avatar: result.url },
    });

    return result;
  }
}