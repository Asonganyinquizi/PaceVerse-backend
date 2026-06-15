import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { PostsService } from "./post.service";
import { CreatePostDto } from "./dto/create-post.dto";
import { UpdatePostDto } from "./dto/update-post.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("posts")
export class PostsController {
  constructor(private postsService: PostsService) {}

  // GET /posts — get all posts (public)
  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  // GET /posts/:id — get single post (public)
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.postsService.findOne(id);
  }

  // POST /posts — create post
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Request() req: any, @Body() dto: CreatePostDto) {
    return this.postsService.create(req.user.id, dto);
  }

  // PATCH /posts/:id — update post
  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  update(
    @Param("id") id: string,
    @Request() req: any,
    @Body() dto: UpdatePostDto,
  ) {
    return this.postsService.update(id, req.user.id, dto);
  }

  // DELETE /posts/:id — delete post
  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  delete(@Param("id") id: string, @Request() req: any) {
    return this.postsService.delete(id, req.user.id);
  }

  // POST /posts/:id/like — like a post
  @UseGuards(JwtAuthGuard)
  @Post(":id/like")
  like(@Param("id") id: string) {
    return this.postsService.like(id);
  }

  // POST /posts/:id/dislike — dislike a post
  @UseGuards(JwtAuthGuard)
  @Post(":id/dislike")
  dislike(@Param("id") id: string) {
    return this.postsService.dislike(id);
  }
}