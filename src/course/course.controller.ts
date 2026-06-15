import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { CacheInterceptor, CacheKey, CacheTTL } from "@nestjs/cache-manager";
import { CoursesService } from "./course.service";
import { CreateCourseDto } from "./dto/create-course.dto";
import { UpdateCourseDto } from "./dto/update-course.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { BunnyService } from "../bunny/bunny.service";

@Controller("courses")
export class CoursesController {
  constructor(
    private coursesService: CoursesService,
    private bunnyService: BunnyService
  ) {}

  // GET /courses — get all published courses
  @UseInterceptors(CacheInterceptor)
  @CacheKey("all_courses")
  @CacheTTL(600) // 10 minutes
  @Get()
  findAll(
    @Query("category") category?: string,
    @Query("level") level?: string,
  ) {
    return this.coursesService.findAll(category, level);
  }

  // GET /courses/my — get my enrolled courses
  @UseGuards(JwtAuthGuard)
  @Get("my")
  getMyEnrollments(@Request() req: any) {
    return this.coursesService.getMyEnrollments(req.user.id);
  }

  // GET /courses/instructor — get courses I created as instructor
  @UseGuards(JwtAuthGuard)
  @Get("instructor")
  findByInstructor(@Request() req: any) {
    return this.coursesService.findByInstructor(req.user.id);
  }

  // GET /courses/:id — get single course
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(3600) // 1 hour
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.coursesService.findOne(id);
  }

  // GET /courses/:id/enrollments — get students enrolled in a course (instructor only)
  @UseGuards(JwtAuthGuard)
  @Get(":id/enrollments")
  getCourseEnrollments(@Param("id") id: string, @Request() req: any) {
    return this.coursesService.getCourseEnrollments(id, req.user.id);
  }

  // POST /courses — create course (instructor only)
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Request() req: any, @Body() dto: CreateCourseDto) {
    return this.coursesService.create(req.user.id, dto);
  }

  // POST /courses/init-video-upload — create Bunny Stream slot
  @UseGuards(JwtAuthGuard)
  @Post("init-video-upload")
  async initVideoUpload(@Body("title") title: string) {
    return this.bunnyService.createVideoSlot(title);
  }

  // POST /courses/:id/upload-thumbnail
  @UseGuards(JwtAuthGuard)
  @Post(":id/upload-thumbnail")
  @UseInterceptors(FileInterceptor("file"))
  async uploadThumbnail(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any
  ) {
    const url = await this.bunnyService.uploadFile(file.buffer, file.originalname, file.mimetype, "thumbnails");
    return this.coursesService.update(id, req.user.id, { thumbnailUrl: url } as any);
  }

  // POST /courses/:id/upload-pdf
  @UseGuards(JwtAuthGuard)
  @Post(":id/upload-pdf")
  @UseInterceptors(FileInterceptor("file"))
  async uploadPdf(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any
  ) {
    const url = await this.bunnyService.uploadFile(file.buffer, file.originalname, file.mimetype, "pdfs");
    return this.coursesService.update(id, req.user.id, { pdfUrl: url } as any);
  }

  // PATCH /courses/:id/publish
  @UseGuards(JwtAuthGuard)
  @Patch(":id/publish")
  publishCourse(@Param("id") id: string, @Request() req: any) {
    return this.coursesService.update(id, req.user.id, { status: "Published", isPublished: true } as any);
  }

  // ── MODULES ────────────────────────────────────────────────────────
  @UseGuards(JwtAuthGuard)
  @Get(":courseId/modules")
  getModules(@Param("courseId") courseId: string, @Request() req: any) {
    return this.coursesService.getModules(courseId, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(":courseId/modules")
  addModule(@Param("courseId") courseId: string, @Request() req: any, @Body() dto: any) {
    return this.coursesService.addModule(courseId, req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post(":courseId/modules/:moduleId/init-video-upload")
  async initModuleVideoUpload(@Body("title") title: string) {
    return this.bunnyService.createVideoSlot(title);
  }

  @UseGuards(JwtAuthGuard)
  @Post(":courseId/modules/:moduleId/upload-pdf")
  @UseInterceptors(FileInterceptor("file"))
  async uploadModulePdf(
    @Param("courseId") courseId: string,
    @Param("moduleId") moduleId: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any
  ) {
    const url = await this.bunnyService.uploadFile(file.buffer, file.originalname, file.mimetype, "pdfs");
    return this.coursesService.updateModule(courseId, moduleId, req.user.id, { pdfUrl: url });
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":courseId/modules/:moduleId")
  updateModule(
    @Param("courseId") courseId: string,
    @Param("moduleId") moduleId: string,
    @Request() req: any,
    @Body() dto: any
  ) {
    return this.coursesService.updateModule(courseId, moduleId, req.user.id, dto);
  }

  // PATCH /courses/:id — update course (instructor only)
  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  update(
    @Param("id") id: string,
    @Request() req: any,
    @Body() dto: UpdateCourseDto,
  ) {
    return this.coursesService.update(id, req.user.id, dto);
  }

  // DELETE /courses/:id — delete course (instructor only)
  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  delete(@Param("id") id: string, @Request() req: any) {
    return this.coursesService.delete(id, req.user.id);
  }

  // POST /courses/:id/enroll — enroll in course
  @UseGuards(JwtAuthGuard)
  @Post(":id/enroll")
  enroll(@Param("id") id: string, @Request() req: any) {
    return this.coursesService.enroll(id, req.user.id);
  }

  // GET /courses/:id/progress — get my progress in a course
  @UseGuards(JwtAuthGuard)
  @Get(":id/progress")
  getProgress(@Param("id") id: string, @Request() req: any) {
    return this.coursesService.getProgress(id, req.user.id);
  }

  // PATCH /courses/:id/progress — update my progress
  @UseGuards(JwtAuthGuard)
  @Patch(":id/progress")
  updateProgress(
    @Param("id") id: string,
    @Request() req: any,
    @Body("completedLessons") completedLessons: number,
  ) {
    return this.coursesService.updateProgress(id, req.user.id, completedLessons);
  }
}