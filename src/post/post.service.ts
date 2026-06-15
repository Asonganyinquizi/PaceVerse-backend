import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { CreatePostDto } from "./dto/create-post.dto";
import { UpdatePostDto } from "./dto/update-post.dto";

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  // ── Get all posts ─────────────────────────────────────────────
  async findAll() {
    return this.prisma.post.findMany({
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
            isVip: true,
          },
        },
        tags: true,
        comments: {
          include: {
            author: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 3, //  only return latest 3 comments in feed
        },
        _count: {
          select: { comments: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  // ── Get single post ───────────────────────────────────────────
  async findOne(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
            isVip: true,
          },
        },
        tags: true,
        comments: {
          include: {
            author: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: { comments: true },
        },
      },
    });

    if (!post) throw new NotFoundException(`Post with id ${id} not found`);
    return post;
  }

  // ── Create post ───────────────────────────────────────────────
  async create(authorId: string, dto: CreatePostDto) {
    const { tags, ...postData } = dto;

    return this.prisma.post.create({
      data: {
        ...postData,
        authorId,
        //  create tags at the same time as post
        tags: tags?.length
          ? {
              create: tags.map((label) => ({ label })),
            }
          : undefined,
      },
      include: {
        tags: true,
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatar: true,
            role: true,
            isVip: true,
          },
        },
      },
    });
  }

  // ── Update post ───────────────────────────────────────────────
  async update(postId: string, authorId: string, dto: UpdatePostDto) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) throw new NotFoundException(`Post with id ${postId} not found`);

    if (post.authorId !== authorId) {
      throw new ForbiddenException("You can only update your own posts");
    }

    return this.prisma.post.update({
      where: { id: postId },
      data: { ...dto },
      include: { tags: true },
    });
  }

  // ── Delete post ───────────────────────────────────────────────
  async delete(postId: string, authorId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) throw new NotFoundException(`Post with id ${postId} not found`);

    if (post.authorId !== authorId) {
      throw new ForbiddenException("You can only delete your own posts");
    }

    await this.prisma.post.delete({ where: { id: postId } });
    return { message: "Post deleted successfully" };
  }

  // ── Like post ─────────────────────────────────────────────────
  async like(postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) throw new NotFoundException(`Post with id ${postId} not found`);

    return this.prisma.post.update({
      where: { id: postId },
      data: { likes: { increment: 1 } },
    });
  }

  // ── Dislike post ──────────────────────────────────────────────
  async dislike(postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) throw new NotFoundException(`Post with id ${postId} not found`);

    return this.prisma.post.update({
      where: { id: postId },
      data: { dislikes: { increment: 1 } },
    });
  }
}