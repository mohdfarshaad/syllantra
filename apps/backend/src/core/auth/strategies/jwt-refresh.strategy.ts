import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { TokenPayload } from './jwt.strategy';
import { UsersService } from '@/core/users/users.service';
import type { Request } from 'express';

export interface jwtValidateRequest extends Request {
  cookies: Record<string, string | undefined>;
}

function extractRefreshToken(request: jwtValidateRequest): string | null {
  return request?.cookies?.['syllantra_refresh_token'] ?? null;
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: jwtValidateRequest) => extractRefreshToken(request),
      ]),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_REFRESH_SECRET') ??
        'defaultRefreshSecret',
      passReqToCallback: true,
    });
  }

  async validate(req: jwtValidateRequest, payload: TokenPayload) {
    const refreshToken = extractRefreshToken(req);

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not provided');
    }

    const user = await this.usersService.findById(payload.sub);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
      refreshToken,
    };
  }
}
