import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from "@nestjs/common";
import { Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateThreadDto } from "./dto/create-thread.dto";

@Injectable()
export class ThreadsService {
  private readonly logger = new Logger(ThreadsService.name);

  constructor(private readonly prisma: PrismaService) {}

  findMany(q?: string) {
    return this.prisma.thread.findMany({
      where: q ? { title: { contains: q } } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, name: true } },
        _count: { select: { posts: true } },
      },
    });
  }

  async findById(id: number) {
    const thread = await this.prisma.thread.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true } },
        posts: {
          orderBy: { createdAt: "asc" },
          include: {
            author: { select: { id: true, name: true, avatarUrl: true } },
          },
        },
      },
    });
    if (!thread) throw new NotFoundException("Thread not found");
    return thread;
  }

  async create(userId: number, dto: CreateThreadDto) {
    const thread = await this.prisma.thread.create({
      data: { title: dto.title, authorId: userId },
      include: { author: { select: { id: true, name: true } } },
    });
    this.logger.log(
      `Thread created: id=${thread.id} title="${dto.title}" userId=${userId}`,
    );
    return thread;
  }

  async delete(id: number, userId: number, userRole: Role) {
    const thread = await this.prisma.thread.findUnique({ where: { id } });
    if (!thread) throw new NotFoundException("Thread not found");
    if (thread.authorId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException();
    }
    await this.prisma.thread.delete({ where: { id } });
    this.logger.log(`Thread deleted: id=${id} by userId=${userId}`);
  }
}
