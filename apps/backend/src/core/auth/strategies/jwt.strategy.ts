import { UsersService } from '@/core/users/users.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { jwtValidateRequest } from './jwt-refresh.strategy';

export interface TokenPayload {
  sub: string;
  username: string;
  email: string;
  role: string;
  type?: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: jwtValidateRequest) => {
          // New cookie name first, legacy name kept for backwards compatibility.
          return (
            request?.cookies?.['syllantra_access_token'] ??
            request?.cookies?.['eduos_access_token'] ??
            request?.cookies?.['cohort_access_token'] ??
            null
          );
        },
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_ACCESS_SECRET') ??
        configService.get<string>('JWT_SECRET') ??
        'defaultsecretkey',
    });
  }

  async validate(payload: TokenPayload) {
    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid token');
    }

    const user = await this.usersService.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User inactive');
    }

    // Role is always resolved from the database so a stale token cannot
    // retain elevated privileges after a role change.
    return {
      id: user.id,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      avatarUrl: user.avatarUrl,
      organizationId: user.organizationId,
      orgId: user.organizationId,
      role: user.role,
      isActive: user.isActive,
    };
  }
}
