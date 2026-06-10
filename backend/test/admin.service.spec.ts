import { Test, TestingModule } from "@nestjs/testing";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import { Role } from "@prisma/client";
import { AdminService } from "../src/admin/admin.service";
import { PrismaService } from "../src/prisma/prisma.service";

const mockUser = {
  id: 2,
  name: "鈴木花子",
  email: "hanako@example.com",
  role: Role.USER,
  isActive: true,
  createdAt: new Date(),
};

const mockPrisma = {
  user: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

describe("AdminService", () => {
  let service: AdminService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<AdminService>(AdminService);
    jest.clearAllMocks();
  });

  describe("getUsers", () => {
    it("ユーザー一覧を取得できる", async () => {
      mockPrisma.user.findMany.mockResolvedValue([mockUser]);
      const result = await service.getUsers();
      expect(result).toHaveLength(1);
    });
  });

  describe("toggleActive", () => {
    it("ユーザーを無効化できる", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.user.update.mockResolvedValue({
        ...mockUser,
        isActive: false,
      });
      const result = await service.toggleActive(1, 2, { isActive: false });
      expect(result.isActive).toBe(false);
    });

    it("ユーザーを有効化できる", async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        isActive: false,
      });
      mockPrisma.user.update.mockResolvedValue({ ...mockUser, isActive: true });
      const result = await service.toggleActive(1, 2, { isActive: true });
      expect(result.isActive).toBe(true);
    });

    it("自分自身を無効化しようとすると BadRequestException", async () => {
      await expect(
        service.toggleActive(1, 1, { isActive: false }),
      ).rejects.toThrow(BadRequestException);
    });

    it("存在しないユーザーは NotFoundException", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(
        service.toggleActive(1, 999, { isActive: false }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
