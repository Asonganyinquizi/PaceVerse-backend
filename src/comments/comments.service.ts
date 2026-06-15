import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { CreateCommentDto } from "./dto/create-comments.dto";

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  // ── Get all comments for a post ───────────────────────────────
  async findByPost(postId: string) {
    //  check post exists first
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) throw new NotFoundException(`Post with id ${postId} not found`);

    return this.prisma.comment.findMany({
      where: { postId },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            isVip: true,
          },
        },
      },
      //  newest comments first — matches your frontend logic
      orderBy: { createdAt: "desc" },
    });
  }

  // ── Create comment ────────────────────────────────────────────
  async create(postId: string, authorId: string, dto: CreateCommentDto) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) throw new NotFoundException(`Post with id ${postId} not found`);

    return this.prisma.comment.create({
      data: {
        text: dto.text,
        postId,
        authorId,
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            isVip: true,
          },
        },
      },
    });
  }

  // ── Delete comment ────────────────────────────────────────────
  async delete(commentId: string, authorId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException(`Comment with id ${commentId} not found`);
    }

    if (comment.authorId !== authorId) {
      throw new ForbiddenException("You can only delete your own comments");
    }

    await this.prisma.comment.delete({ where: { id: commentId } });
    return { message: "Comment deleted successfully" };
  }
}