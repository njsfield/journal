import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ExecutionContext } from '@nestjs/common';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor() {
    super();
    this.logger.log('JWT auth guard initialized');
  }

  handleRequest(
    err: Error | null,
    user: any,
    info: { name?: string; message?: string } | undefined,
    context: ExecutionContext
  ) {
    if (err || !user) {
      const request = context.switchToHttp().getRequest();
      const authHeader = request.headers.authorization;

      let reason = 'Unknown error';

      if (info) {
        if (info.name === 'TokenExpiredError') {
          reason = 'JWT token has expired';
        } else if (info.name === 'JsonWebTokenError') {
          reason = 'Invalid JWT token format or signature';
        } else if (info.name === 'NotBeforeError') {
          reason = 'JWT token not active yet';
        } else if (info.message) {
          reason = info.message;
        }
      } else if (err) {
        reason = err.message || 'Authentication error';
      } else if (!user) {
        reason = 'No user found in JWT payload';
      }

      this.logger.debug(`JWT authentication failed: ${reason}`, {
        hasAuthHeader: !!authHeader,
        authHeaderFormat: authHeader
          ? authHeader.startsWith('Bearer ')
            ? 'Bearer token'
            : 'Invalid format'
          : 'Missing',
        url: request.url,
        method: request.method,
        userAgent: request.headers['user-agent'],
        errorName: info?.name,
        errorMessage: info?.message || err?.message,
      });

      throw err || new UnauthorizedException(reason);
    }

    return user;
  }
}
