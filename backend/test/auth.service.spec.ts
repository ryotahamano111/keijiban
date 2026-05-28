import { Test, TestingModule } from "@nestjs/testing";
import { ConflictException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { AuthService } from "../src/auth/auth.service";
import { PrismaService } from "../src/prisma/prisma.service";
import { Role } from "@prisma/client";

const mockUser = {
  id: 1,
  name: "山田太郎",
  email: "taro@example.com",
  password: "",
  role: Role.USER,
  isActive: true,
  avatarUrl: null,
  createdAt: new Date(),
};

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
};

const mockJwt = { sign: jest.fn().mockReturnValue("token") };

describe("AuthService", () => {
  let service: AuthService;

  beforeEach(async () => {
    mockUser.password = await bcrypt.hash("password123", 10);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe("register", () => {
    it("正常に登録できる", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue(mockUser);

      const result = await service.register({
        name: "山田太郎",
        email: "taro@example.com",
        password: "password123",
      });

      expect(result.token).toBe("token");
      expect(result.user.email).toBe("taro@example.com");
    });

    it("メールアドレスが重複している場合は ConflictException", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        service.register({
          name: "山田太郎",
          email: "taro@example.com",
          password: "password123",
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe("login", () => {
    it("正常にログインできる", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.login({
        email: "taro@example.com",
        password: "password123",
      });
      expect(result.token).toBe("token");
    });

    it("ユーザーが存在しない場合は UnauthorizedException", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login({ email: "none@example.com", password: "password123" }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("パスワードが不正の場合は UnauthorizedException", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        service.login({ email: "taro@example.com", password: "wrong" }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("isActive=false の場合は UnauthorizedException", async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        isActive: false,
      });

      await expect(
        service.login({ email: "taro@example.com", password: "password123" }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
