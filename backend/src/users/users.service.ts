import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
  ConflictException,
} from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import * as fs from "fs/promises";
import * as path from "path";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../prisma/prisma.service";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";

const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/gif"];
const UPLOAD_DIR = process.env.UPLOAD_DIR ?? "uploads/avatars";
const MAX_SIZE_MB = Number(process.env.UPLOAD_MAX_SIZE_MB ?? 5);

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { threads: true, posts: true } },
      },
    });
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    if (!dto.name && !dto.email) {
      throw new BadRequestException(
        "At least one of name or email is required",
      );
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("User not found");

    if (dto.email && dto.email !== user.email) {
      if (!dto.currentPassword) {
        throw new BadRequestException(
          "currentPassword is required to change email",
        );
      }
      const valid = await bcrypt.compare(dto.currentPassword, user.password);
      if (!valid) throw new UnauthorizedException("Invalid password");

      const existing = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });
      if (existing) throw new ConflictException("Email already exists");
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.name ? { name: dto.name } : {}),
        ...(dto.email ? { email: dto.email } : {}),
      },
    });

    const { password: _, ...rest } = updated;
    return rest;
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException("User not found");

    const valid = await bcrypt.compare(dto.currentPassword, user.password);
    if (!valid) throw new UnauthorizedException("Invalid password");

    const same = await bcrypt.compare(dto.newPassword, user.password);
    if (same) {
      throw new BadRequestException(
        "New password must be different from current password",
      );
    }

    const hashed = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });
  }

  async uploadAvatar(userId: number, file: Express.Multer.File) {
    if (!file) throw new BadRequestException("File is required");
    if (!ALLOWED_MIMES.includes(file.mimetype)) {
      throw new BadRequestException("Only jpeg, png, gif are allowed");
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      throw new BadRequestException(
        `File size must not exceed ${MAX_SIZE_MB}MB`,
      );
    }

    const resized = await sharp(file.buffer)
      .resize(256, 256, { fit: "cover" })
      .jpeg({ quality: 90 })
      .toBuffer();

    const filename = `${uuidv4()}.jpg`;
    const filepath = path.join(UPLOAD_DIR, filename);
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(filepath, resized);

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.avatarUrl) {
      await this.removeFile(user.avatarUrl);
    }

    const avatarUrl = `/${UPLOAD_DIR}/${filename}`;
    await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
    });
    return { avatarUrl };
  }

  async deleteAvatar(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.avatarUrl) throw new BadRequestException("No avatar to delete");

    await this.removeFile(user.avatarUrl);
    await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: null },
    });
  }

  getUserThreads(id: number) {
    return this.prisma.thread.findMany({
      where: { authorId: id },
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, name: true, avatarUrl: true } },
        _count: { select: { posts: true } },
      },
    });
  }

  getUserPosts(id: number) {
    return this.prisma.post.findMany({
      where: { authorId: id },
      orderBy: { createdAt: "desc" },
      include: { thread: { select: { id: true, title: true } } },
    });
  }

  private async removeFile(avatarUrl: string) {
    try {
      const filepath = avatarUrl.replace(/^\//, "");
      await fs.unlink(filepath);
    } catch {
      // ファイルが存在しない場合は無視
    }
  }
}
