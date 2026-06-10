import { Test, TestingModule } from "@nestjs/testing";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { UsersService } from "../src/users/users.service";
import { PrismaService } from "../src/prisma/prisma.service";

jest.mock("sharp", () => {
  const chain = {
    resize: jest.fn().mockReturnThis(),
    jpeg: jest.fn().mockReturnThis(),
    toBuffer: jest.fn().mockResolvedValue(Buffer.from("img")),
  };
  return jest.fn(() => chain);
});

jest.mock("fs/promises", () => ({
  mkdir: jest.fn().mockResolvedValue(undefined),
  writeFile: jest.fn().mockResolvedValue(undefined),
  unlink: jest.fn().mockResolvedValue(undefined),
}));

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  thread: { findMany: jest.fn() },
  post: { findMany: jest.fn() },
};

describe("UsersService", () => {
  let service: UsersService;
  let mockUser: {
    id: number;
    name: string;
    email: string;
    password: string;
    role: Role;
    isActive: boolean;
    avatarUrl: string | null;
    createdAt: Date;
  };

  beforeEach(async () => {
    mockUser = {
      id: 1,
      name: "山田太郎",
      email: "taro@example.com",
      password: await bcrypt.hash("password123", 10),
      role: Role.USER,
      isActive: true,
      avatarUrl: null,
      createdAt: new Date(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  describe("getProfile", () => {
    it("プロフィールを取得できる", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      const result = await service.getProfile(1);
      expect(result).toBeDefined();
    });

    it("存在しない場合は NotFoundException", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(service.getProfile(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe("updateProfile", () => {
    it("名前を変更できる", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.user.update.mockResolvedValue({
        ...mockUser,
        name: "山田次郎",
      });
      const result = await service.updateProfile(1, { name: "山田次郎" });
      expect(result.name).toBe("山田次郎");
    });

    it("name も email もない場合は BadRequestException", async () => {
      await expect(service.updateProfile(1, {})).rejects.toThrow(
        BadRequestException,
      );
    });

    it("メール変更時にパスワードが不正なら UnauthorizedException", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      await expect(
        service.updateProfile(1, {
          email: "new@example.com",
          currentPassword: "wrong",
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("メール重複なら ConflictException", async () => {
      mockPrisma.user.findUnique
        .mockResolvedValueOnce(mockUser)
        .mockResolvedValueOnce({ id: 2, email: "dup@example.com" });
      await expect(
        service.updateProfile(1, {
          email: "dup@example.com",
          currentPassword: "password123",
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe("changePassword", () => {
    it("パスワードを変更できる", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.user.update.mockResolvedValue(mockUser);
      await service.changePassword(1, {
        currentPassword: "password123",
        newPassword: "newPassword456",
      });
      expect(mockPrisma.user.update).toHaveBeenCalled();
    });

    it("現在のパスワードが不正なら UnauthorizedException", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      await expect(
        service.changePassword(1, {
          currentPassword: "wrong",
          newPassword: "newPassword456",
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("同じパスワードに変更しようとすると BadRequestException", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      await expect(
        service.changePassword(1, {
          currentPassword: "password123",
          newPassword: "password123",
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("uploadAvatar", () => {
    const mockFile = {
      buffer: Buffer.from("img"),
      mimetype: "image/jpeg",
      size: 1024,
    } as Express.Multer.File;

    it("アバターをアップロードできる", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      mockPrisma.user.update.mockResolvedValue({
        ...mockUser,
        avatarUrl: "/uploads/avatars/x.jpg",
      });
      const result = await service.uploadAvatar(1, mockFile);
      expect(result.avatarUrl).toContain("/uploads/avatars/");
    });

    it("不正な MIME タイプは BadRequestException", async () => {
      await expect(
        service.uploadAvatar(1, { ...mockFile, mimetype: "text/plain" }),
      ).rejects.toThrow(BadRequestException);
    });

    it("サイズ超過は BadRequestException", async () => {
      await expect(
        service.uploadAvatar(1, { ...mockFile, size: 100 * 1024 * 1024 }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("deleteAvatar", () => {
    it("アバターを削除できる", async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        avatarUrl: "/uploads/avatars/x.jpg",
      });
      mockPrisma.user.update.mockResolvedValue({
        ...mockUser,
        avatarUrl: null,
      });
      await service.deleteAvatar(1);
      expect(mockPrisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { avatarUrl: null } }),
      );
    });

    it("アバターがない場合は BadRequestException", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);
      await expect(service.deleteAvatar(1)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
