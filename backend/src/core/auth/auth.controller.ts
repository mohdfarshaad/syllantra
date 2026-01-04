import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import * as client from '@prisma/client';
import { Public } from '@/shared/decorators/public.decorator';
import { JwtService } from '@nestjs/jwt';
import { AuthResponseDto } from './dto/auth-response.dto';
import { UserResponseDto } from '../users/dto/user-response-dto';
import { type Response } from 'express';
import type { jwtValidateRequest } from './strategies/jwt-refresh.strategy';

@ApiTags('Authentication - Powered by JsonWebTokens')
@Controller('auth')
@ApiBearerAuth('JWT-auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  private setTokenCookie(response: Response, token: string) {
    const oneHourInMs = 60 * 60 * 1000;
    const expiryDate = new Date(Date.now() + oneHourInMs);

    response.cookie('cohort_access_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      expires: expiryDate,
      path: '/',
    });
  }

  private setRefreshToken(response: Response, token: string) {
    {
      const sevenDays = 7 * 24 * 60 * 60 * 1000;

      response.cookie('cohort_refresh_token', token, {
        httpOnly: true,
        secure: false,
        sameSite: 'none',
        maxAge: sevenDays,
        path: '/auth/refresh',
      });
    }
  }

  @Post('register')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    type: AuthResponseDto,
  })
  async register(@Body() registerDto: RegisterUserDto) {
    return await this.authService.register(registerDto);
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User Web App login' })
  @ApiResponse({
    status: 200,
    type: AuthResponseDto,
  })
  async loginWeb(
    @Body() loginDto: LoginUserDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { tokens, user } = await this.authService.login(loginDto);

    this.setTokenCookie(response, tokens.accessToken);
    this.setRefreshToken(response, tokens.refreshToken);

    return {
      user,
    };
  }

  @Post('login/mobile')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User Mobile App login' })
  @ApiResponse({
    status: 200,
    type: AuthResponseDto,
  })
  async loginMobile(@Body() loginDto: LoginUserDto) {
    return await this.authService.login(loginDto);
  }

  @Get('me')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    type: UserResponseDto,
  })
  getMe(@CurrentUser() user: client.User) {
    console.log('Current user:', user);
    return user;
  }

  @Get('validate')
  async validateSession(@Req() req: jwtValidateRequest) {
    const token = req.cookies?.cohort_access_token;

    if (!token) {
      throw new UnauthorizedException('No session');
    }

    return await this.authService.validateSession(token);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({
    status: 200,
    type: AuthResponseDto,
  })
  async refreshTokens(
    @Req() req: jwtValidateRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies.cohort_refresh_token;

    console.log(refreshToken);

    if (!refreshToken) {
      throw new UnauthorizedException();
    }
    const { accessToken } = await this.authService.refreshTokens(refreshToken);

    this.setTokenCookie(res, accessToken);

    return { success: true };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User logout' })
  @ApiResponse({
    status: 200,
    description: 'Logged out successfully',
  })
  async logout(
    @CurrentUser() user: client.User,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.authService.logout(user.id);

    response.clearCookie('cohort_access_token', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
    });
    return {
      message: 'Logged out successfully',
    };
  }
}
