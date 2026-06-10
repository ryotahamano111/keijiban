import { Module, NestModule, MiddlewareConsumer } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { ThreadsModule } from "./threads/threads.module";
import { PostsModule } from "./posts/posts.module";
import { UsersModule } from "./users/users.module";
import { AdminModule } from "./admin/admin.module";
import { HttpLoggerMiddleware } from "./common/http-logger.middleware";

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ThreadsModule,
    PostsModule,
    UsersModule,
    AdminModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(HttpLoggerMiddleware).forRoutes("*");
  }
}
