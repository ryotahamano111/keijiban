import { Test, TestingModule } from "@nestjs/testing";
import { ForbiddenException, NotFoundException } from "@nestjs/common";
import { Role } from "@prisma/client";
import { PostsService } from "../src/posts/posts.service";
import { PrismaService } from "../src/prisma/prisma.service";

const mockPost = {
  id: 1,
  body: "テスト投稿",
  authorId: 1,
  threadId: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockPrisma = {
  thread: { findUnique: jest.fn() },
  post: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

describe("PostsService", () => {
  let service: PostsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<PostsService>(PostsService);
    jest.clearAllMocks();
  });

  describe("create", () => {
    it("投稿を作成できる", async () => {
      mockPrisma.thread.findUnique.mockResolvedValue({ id: 1 });
      mockPrisma.post.create.mockResolvedValue(mockPost);
      const result = await service.create(1, 1, { body: "テスト投稿" });
      expect(result).toEqual(mockPost);
    });

    it("スレッドが存在しない場合は NotFoundException", async () => {
      mockPrisma.thread.findUnique.mockResolvedValue(null);
      await expect(service.create(1, 999, { body: "テスト" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("update", () => {
    it("本人は編集できる", async () => {
      mockPrisma.post.findUnique.mockResolvedValue(mockPost);
      mockPrisma.post.update.mockResolvedValue({ ...mockPost, body: "更新後" });
      const result = await service.update(1, 1, { body: "更新後" });
      expect(result.body).toBe("更新後");
    });

    it("管理者でも本人以外は ForbiddenException", async () => {
      mockPrisma.post.findUnique.mockResolvedValue(mockPost);
      await expect(service.update(1, 99, { body: "更新後" })).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("存在しない場合は NotFoundException", async () => {
      mockPrisma.post.findUnique.mockResolvedValue(null);
      await expect(service.update(999, 1, { body: "更新後" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("delete", () => {
    it("作成者本人は削除できる", async () => {
      mockPrisma.post.findUnique.mockResolvedValue(mockPost);
      await service.delete(1, 1, Role.USER);
      expect(mockPrisma.post.delete).toHaveBeenCalled();
    });

    it("管理者は削除できる", async () => {
      mockPrisma.post.findUnique.mockResolvedValue(mockPost);
      await service.delete(1, 99, Role.ADMIN);
      expect(mockPrisma.post.delete).toHaveBeenCalled();
    });

    it("第三者は ForbiddenException", async () => {
      mockPrisma.post.findUnique.mockResolvedValue(mockPost);
      await expect(service.delete(1, 99, Role.USER)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
