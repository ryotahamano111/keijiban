import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { Role } from "@prisma/client";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException("Email already exists");
    }

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { name: dto.name, email: dto.email, password: hashed },
    });

    this.logger.log(`User registered: id=${user.id} email=${user.email}`);
    const token = this.issueToken(user.id, user.email, user.role);
    return { token, user: this.sanitize(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) {
      this.logger.warn(`Login failed (user not found): email=${dto.email}`);
      throw new UnauthorizedException("Invalid credentials");
    }
    if (!user.isActive) {
      this.logger.warn(`Login failed (account disabled): userId=${user.id}`);
      throw new UnauthorizedException("Account is disabled");
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) {
      this.logger.warn(`Login failed (wrong password): userId=${user.id}`);
      throw new UnauthorizedException("Invalid credentials");
    }

    this.logger.log(`Login success: userId=${user.id} email=${user.email}`);
    const token = this.issueToken(user.id, user.email, user.role);
    return { token, user: this.sanitize(user) };
  }

  async getMe(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException();
    }
    const { password: _, ...rest } = user;
    return rest;
  }

  private issueToken(userId: number, email: string, role: Role) {
    return this.jwtService.sign({ sub: userId, email, role });
  }

  private sanitize(user: {
    id: number;
    name: string;
    email: string;
    role: Role;
    avatarUrl: string | null;
    isActive: boolean;
  }) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
    };
  }
}
