import { Test, TestingModule } from "@nestjs/testing";
import { ForbiddenException, NotFoundException } from "@nestjs/common";
import { Role } from "@prisma/client";
import { ThreadsService } from "../src/threads/threads.service";
import { PrismaService } from "../src/prisma/prisma.service";

const mockThread = {
  id: 1,
  title: "Vue 3について",
  authorId: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockPrisma = {
  thread: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
  },
};

describe("ThreadsService", () => {
  let service: ThreadsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ThreadsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ThreadsService>(ThreadsService);
    jest.clearAllMocks();
  });

  describe("findMany", () => {
    it("全件取得できる", async () => {
      mockPrisma.thread.findMany.mockResolvedValue([mockThread]);
      const result = await service.findMany();
      expect(mockPrisma.thread.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: undefined }),
      );
      expect(result).toHaveLength(1);
    });

    it("キーワードで絞り込める", async () => {
      mockPrisma.thread.findMany.mockResolvedValue([mockThread]);
      await service.findMany("Vue");
      expect(mockPrisma.thread.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { title: { contains: "Vue" } } }),
      );
    });
  });

  describe("findById", () => {
    it("スレッドを取得できる", async () => {
      mockPrisma.thread.findUnique.mockResolvedValue(mockThread);
      const result = await service.findById(1);
      expect(result).toEqual(mockThread);
    });

    it("存在しない場合は NotFoundException", async () => {
      mockPrisma.thread.findUnique.mockResolvedValue(null);
      await expect(service.findById(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe("delete", () => {
    it("作成者本人は削除できる", async () => {
      mockPrisma.thread.findUnique.mockResolvedValue(mockThread);
      await service.delete(1, 1, Role.USER);
      expect(mockPrisma.thread.delete).toHaveBeenCalled();
    });

    it("管理者は削除できる", async () => {
      mockPrisma.thread.findUnique.mockResolvedValue(mockThread);
      await service.delete(1, 99, Role.ADMIN);
      expect(mockPrisma.thread.delete).toHaveBeenCalled();
    });

    it("第三者は ForbiddenException", async () => {
      mockPrisma.thread.findUnique.mockResolvedValue(mockThread);
      await expect(service.delete(1, 99, Role.USER)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it("存在しない場合は NotFoundException", async () => {
      mockPrisma.thread.findUnique.mockResolvedValue(null);
      await expect(service.delete(999, 1, Role.USER)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
