// src/videos/videos.controller.ts
import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Request,
  BadRequestException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { VideosService } from "./videos.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { memoryStorage } from "multer";

const videoMulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 * 1024 }, // 2GB
};

@UseGuards(JwtAuthGuard)
@Controller("videos")
export class VideosController {
  constructor(private videosService: VideosService) {}

  // POST /videos/upload/:courseId — upload course video
  @Post("upload/:courseId")
  @UseInterceptors(FileInterceptor("file", videoMulterOptions))
  async uploadVideo(
    @UploadedFile() file: Express.Multer.File,
    @Param("courseId") courseId: string,
    @Body("title") title: string,
    @Request() req: any,
  ) {
    if (!file)  throw new BadRequestException("No video file provided");
    if (!title) throw new BadRequestException("Video title is required");

    return this.videosService.uploadVideo(
      req.user.id,
      file,
      courseId,
      title,
    );
  }

  // GET /videos/:videoId — get video details + streaming URL
  @Get(":videoId")
  getVideo(@Param("videoId") videoId: string) {
    return this.videosService.getVideo(videoId);
  }

  // GET /videos — get all videos
  @Get()
  getAllVideos(
    @Query("page") page: string,
    @Query("perPage") perPage: string,
  ) {
    return this.videosService.getAllVideos(
      parseInt(page) || 1,
      parseInt(perPage) || 20,
    );
  }

  // GET /videos/:videoId/thumbnail
  @Get(":videoId/thumbnail")
  getThumbnail(@Param("videoId") videoId: string) {
    return this.videosService.getVideoThumbnail(videoId);
  }

  // DELETE /videos/:videoId
  @Delete(":videoId")
  deleteVideo(
    @Param("videoId") videoId: string,
    @Request() req: any,
  ) {
    return this.videosService.deleteVideo(videoId, req.user.id);
  }

  // POST /videos/:videoId/captions/:language
  @Post(":videoId/captions/:language")
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage() }))
  addCaption(
    @Param("videoId") videoId: string,
    @Param("language") language: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException("No caption file provided");
    return this.videosService.addCaption(videoId, language, file);
  }
}