import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ToggleActiveDto } from "./dto/toggle-active.dto";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  getUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { id: "asc" },
    });
  }

  async toggleActive(
    requestUserId: number,
    targetId: number,
    dto: ToggleActiveDto,
  ) {
    if (!dto.isActive && requestUserId === targetId) {
      throw new BadRequestException("Cannot deactivate yourself");
    }

    const user = await this.prisma.user.findUnique({ where: { id: targetId } });
    if (!user) throw new NotFoundException("User not found");

    const updated = await this.prisma.user.update({
      where: { id: targetId },
      data: { isActive: dto.isActive },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
    return updated;
  }
}
