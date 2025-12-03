import { UsersService } from '@/core/users/users.service';
import { RequestWithUser } from '@/shared/decorators/current-user.decorator';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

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
        (request: RequestWithUser) => {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-return
          return request?.cookies?.['cohort_session_token'];
        },
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_SECRET') || 'defaultsecretkey',
    });
  }

  async validate(payload: TokenPayload) {
    try {
      if (!payload.sub) {
        throw new UnauthorizedException('Inavlid Token');
      }
      const user = await this.usersService.findById(payload.sub);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      if (!user.isActive) {
        throw new UnauthorizedException('User inactive');
      }

      return {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        email: payload.email,
        avatarUrl: user.avatarUrl,
        orgId: user.organizationId,
        role: payload.role,
      };
    } catch (error) {
      if (error instanceof Error) {
        console.error('Error Occurred:', error);
      }
      throw new UnauthorizedException('Invalid token');
    }
  }
}
