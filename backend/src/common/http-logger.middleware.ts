import { Injectable, NestMiddleware, Logger } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";

@Injectable()
export class HttpLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger("HTTP");

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl } = req;
    const start = Date.now();

    res.on("finish", () => {
      const ms = Date.now() - start;
      const status = res.statusCode;
      const msg = `${method} ${originalUrl} ${status} +${ms}ms`;

      if (status >= 500) this.logger.error(msg);
      else if (status >= 400) this.logger.warn(msg);
      else this.logger.log(msg);
    });

    next();
  }
}
