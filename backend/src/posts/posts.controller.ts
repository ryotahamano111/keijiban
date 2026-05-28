import {
  Controller,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Role } from '@prisma/client';

interface AuthRequest {
  user: { userId: number; role: Role };
}

@Controller()
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post('threads/:threadId/posts')
  @UseGuards(JwtAuthGuard)
  create(
    @Param('threadId', ParseIntPipe) threadId: number,
    @Req() req: AuthRequest,
    @Body() dto: CreatePostDto,
  ) {
    return this.postsService.create(req.user.userId, threadId, dto);
  }

  @Put('posts/:id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthRequest,
    @Body() dto: UpdatePostDto,
  ) {
    return this.postsService.update(id, req.user.userId, dto);
  }

  @Delete('posts/:id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest) {
    return this.postsService.delete(id, req.user.userId, req.user.role);
  }
}
