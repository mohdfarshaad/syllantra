import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { TokenPayload } from './jwt.strategy';
import { UsersService } from '@/core/users/users.service';

interface jwtValidateRequest {
  body: {
    refreshToken: string;
  };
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
      jwtFromRequest: ExtractJwt.fromBodyField('refreshToken'),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_REFRESH_SECRET') || 'defaultsecretkey',
      passReqToCallback: true,
    });
  }

  async validate(req: jwtValidateRequest, payload: TokenPayload) {
    try {
      const refreshToken = req.body?.refreshToken;

      console.log('Refresh Token Receiving on refreshToken');

      if (!refreshToken) {
        throw new UnauthorizedException('Refresh token not provided');
      }

      const user = await this.usersService.findByEmail(payload.sub);

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      return {
        id: payload.sub,
        username: payload.username,
        email: payload.email,
        role: payload.role,
        refreshToken,
      };
    } catch (error) {
      if (error instanceof Error) {
        console.error('Error Occurred:', error);
      }
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
