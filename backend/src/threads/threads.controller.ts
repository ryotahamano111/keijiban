import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Query,
  Req,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ThreadsService } from "./threads.service";
import { CreateThreadDto } from "./dto/create-thread.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Role } from "@prisma/client";

interface AuthRequest {
  user: { userId: number; role: Role };
}

@Controller("threads")
export class ThreadsController {
  constructor(private readonly threadsService: ThreadsService) {}

  @Get()
  findMany(@Query("q") q?: string) {
    return this.threadsService.findMany(q);
  }

  @Get(":id")
  findById(@Param("id", ParseIntPipe) id: number) {
    return this.threadsService.findById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() req: AuthRequest, @Body() dto: CreateThreadDto) {
    return this.threadsService.create(req.user.userId, dto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param("id", ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.threadsService.delete(id, req.user.userId, req.user.role);
  }
}
