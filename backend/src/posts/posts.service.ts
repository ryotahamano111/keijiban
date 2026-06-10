import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from "@nestjs/common";
import { Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreatePostDto } from "./dto/create-post.dto";
import { UpdatePostDto } from "./dto/update-post.dto";

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, threadId: number, dto: CreatePostDto) {
    const thread = await this.prisma.thread.findUnique({
      where: { id: threadId },
    });
    if (!thread) throw new NotFoundException("Thread not found");

    const post = await this.prisma.post.create({
      data: { body: dto.body, authorId: userId, threadId },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
      },
    });
    this.logger.log(
      `Post created: id=${post.id} threadId=${threadId} userId=${userId}`,
    );
    return post;
  }

  async update(id: number, userId: number, dto: UpdatePostDto) {
    const post = await this.prisma.post.findUnique({ where: { id } });
    if (!post) throw new NotFoundException("Post not found");
    if (post.authorId !== userId) throw new ForbiddenException();

    const updated = await this.prisma.post.update({
      where: { id },
      data: { body: dto.body },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
      },
    });
    this.logger.log(`Post updated: id=${id} userId=${userId}`);
    return updated;
  }

  async delete(id: number, userId: number, userRole: Role) {
    const post = await this.prisma.post.findUnique({ where: { id } });
    if (!post) throw new NotFoundException("Post not found");
    if (post.authorId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException();
    }
    await this.prisma.post.delete({ where: { id } });
    this.logger.log(`Post deleted: id=${id} by userId=${userId}`);
  }
}
