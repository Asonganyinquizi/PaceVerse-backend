// src/uploads/uploads.controller.ts
import {
  Controller,
  Post,
  Delete,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  Request,
  BadRequestException,
} from "@nestjs/common";
import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import { UploadsService } from "./uploads.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { UploadFileDto } from "./dto/upload-file.dto";
import { memoryStorage } from "multer";

// ✅ store files in memory — not on disk
const multerOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max
};

@UseGuards(JwtAuthGuard)
@Controller("uploads")
export class UploadsController {
  constructor(private uploadsService: UploadsService) {}

  // POST /uploads/single — upload one file
  @Post("single")
  @UseInterceptors(FileInterceptor("file", multerOptions))
  async uploadSingle(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadFileDto,
    @Request() req: any,
  ) {
    if (!file) throw new BadRequestException("No file provided");

    return this.uploadsService.uploadFile(
      req.user.id,
      file,
      dto.type,
      dto.folder,
    );
  }

  // POST /uploads/multiple — upload multiple files
  @Post("multiple")
  @UseInterceptors(FilesInterceptor("files", 10, multerOptions))
  async uploadMultiple(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() dto: UploadFileDto,
    @Request() req: any,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException("No files provided");
    }

    return this.uploadsService.uploadMultiple(
      req.user.id,
      files,
      dto.type,
      dto.folder,
    );
  }

  @Post("avatar")
  @UseInterceptors(FileInterceptor("file", multerOptions))
  async uploadAvatar(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    if (!file) throw new BadRequestException("No file provided");

    return this.uploadsService.uploadAvatar(req.user.id, file);
  }

  // POST /uploads/course-image — upload course thumbnail
  @Post("course-image")
  @UseInterceptors(FileInterceptor("file", multerOptions))
  async uploadCourseImage(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    if (!file) throw new BadRequestException("No file provided");

    return this.uploadsService.uploadFile(
      req.user.id,
      file,
      "image",
      "courses",
    );
  }

  // POST /uploads/forum-image — upload forum profile picture
  @Post("forum-image")
  @UseInterceptors(FileInterceptor("file", multerOptions))
  async uploadForumImage(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    if (!file) throw new BadRequestException("No file provided");

    return this.uploadsService.uploadFile(
      req.user.id,
      file,
      "image",
      "forums",
    );
  }

  // POST /uploads/post-media — upload image or video for posts
  @Post("post-media")
  @UseInterceptors(FileInterceptor("file", multerOptions))
  async uploadPostMedia(
    @UploadedFile() file: Express.Multer.File,
    @Body("type") type: string,
    @Request() req: any,
  ) {
    if (!file) throw new BadRequestException("No file provided");

    return this.uploadsService.uploadFile(
      req.user.id,
      file,
      type || "image",
      "posts",
    );
  }

  // POST /uploads/voice-note — upload voice note for chat
  @Post("voice-note")
  @UseInterceptors(FileInterceptor("file", multerOptions))
  async uploadVoiceNote(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    if (!file) throw new BadRequestException("No file provided");

    return this.uploadsService.uploadFile(
      req.user.id,
      file,
      "audio",
      "voice-notes",
    );
  }

  // POST /uploads/document — upload PDF or document
  @Post("document")
  @UseInterceptors(FileInterceptor("file", multerOptions))
  async uploadDocument(
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ) {
    if (!file) throw new BadRequestException("No file provided");

    return this.uploadsService.uploadFile(
      req.user.id,
      file,
      "document",
      "documents",
    );
  }

  /*
  // POST /uploads/presigned-url — get presigned URL for large files
  // frontend uploads directly to R2 without going through NestJS
  @Post("presigned-url")
  async getPresignedUrl(
    @Body() body: {
      filename: string;
      mimeType: string;
      type: string;
      folder?: string;
    },
    @Request() req: any,
  ) {
    return this.uploadsService.getPresignedUrl(
      req.user.id,
      body.filename,
      body.mimeType,
      body.type,
      body.folder,
    );
  }
  */

  // GET /uploads/my — get all my uploads
  @Get("my")
  getMyUploads(
    @Request() req: any,
    @Query("type") type?: string,
  ) {
    return this.uploadsService.getUserUploads(req.user.id, type);
  }

  // DELETE /uploads/:key — delete a file
  @Delete(":key")
  deleteFile(
    @Param("key") key: string,
    @Request() req: any,
  ) {
    return this.uploadsService.deleteFile(req.user.id, key);
  }
}