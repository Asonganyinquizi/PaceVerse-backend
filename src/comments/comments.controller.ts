import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { CommentsService } from "./comments.service";
import { CreateCommentDto } from "./dto/create-comments.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("posts/:postId/comments")
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  // GET /posts/:postId/comments — get all comments for a post
  @Get()
  findByPost(@Param("postId") postId: string) {
    return this.commentsService.findByPost(postId);
  }

  // POST /posts/:postId/comments — add a comment
  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Param("postId") postId: string,
    @Request() req: any,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.create(postId, req.user.id, dto);
  }

  // DELETE /posts/:postId/comments/:id — delete a comment
  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  delete(@Param("id") id: string, @Request() req: any) {
    return this.commentsService.delete(id, req.user.id);
  }
}