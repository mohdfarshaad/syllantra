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
import { AuthResponseDto } from './dto/auth-response.dto';
import { UserResponseDto } from '../users/dto/user-response-dto';
import { type CookieOptions, type Response } from 'express';
import type { jwtValidateRequest } from './strategies/jwt-refresh.strategy';
import { OnboardTenantDto } from './dto/onboard-tenant.dto';
import { ChangePasswordDto } from '../users/dto/change-password.dto';

const ACCESS_COOKIE = 'syllantra_access_token';
const REFRESH_COOKIE = 'syllantra_refresh_token';
const LEGACY_EDUOS_ACCESS_COOKIE = 'eduos_access_token';
const LEGACY_EDUOS_REFRESH_COOKIE = 'eduos_refresh_token';
const LEGACY_ACCESS_COOKIE = 'cohort_access_token';
const LEGACY_REFRESH_COOKIE = 'cohort_refresh_token';

@ApiTags('Authentication - Powered by JsonWebTokens')
@Controller('auth')
@ApiBearerAuth('JWT-auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private get secureCookies(): boolean {
    return process.env.NODE_ENV === 'production';
  }

  private get crossSiteCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.secureCookies,
      sameSite: this.secureCookies ? 'none' : 'lax',
      path: '/',
    };
  }

  private setTokenCookie(response: Response, token: string) {
    const oneHourInMs = 60 * 60 * 1000;
    const expiryDate = new Date(Date.now() + oneHourInMs);

    response.cookie(ACCESS_COOKIE, token, {
      ...this.crossSiteCookieOptions,
      expires: expiryDate,
    });
  }

  private setRefreshToken(response: Response, token: string) {
    const sevenDays = 7 * 24 * 60 * 60 * 1000;

    response.cookie(REFRESH_COOKIE, token, {
      ...this.crossSiteCookieOptions,
      maxAge: sevenDays,
      path: '/auth',
    });
  }

  private clearAuthCookies(response: Response) {
    for (const cookieName of [
      ACCESS_COOKIE,
      REFRESH_COOKIE,
      LEGACY_EDUOS_ACCESS_COOKIE,
      LEGACY_EDUOS_REFRESH_COOKIE,
      LEGACY_ACCESS_COOKIE,
      LEGACY_REFRESH_COOKIE,
    ]) {
      response.clearCookie(cookieName, this.crossSiteCookieOptions);
      response.clearCookie(cookieName, {
        ...this.crossSiteCookieOptions,
        path: '/auth',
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

  @Post('onboard')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Submit an institution onboarding request for platform approval',
  })
  @ApiResponse({
    status: 201,
    description:
      'Onboarding request received. The organization is created in PENDING state and sign-in is disabled until a super administrator approves it.',
  })
  async onboard(@Body() onboardDto: OnboardTenantDto) {
    return await this.authService.onboard(onboardDto);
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

    return { user };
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
  async getMe(@CurrentUser() user: client.User) {
    return await this.authService.getProfile(user.id);
  }

  @Get('validate')
  async validateSession(@Req() req: jwtValidateRequest) {
    const token =
      req.cookies?.[ACCESS_COOKIE] ?? req.cookies?.[LEGACY_ACCESS_COOKIE];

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
    const refreshToken =
      req.cookies?.[REFRESH_COOKIE] ?? req.cookies?.[LEGACY_REFRESH_COOKIE];

    if (!refreshToken) {
      throw new UnauthorizedException();
    }

    const { accessToken, refreshToken: rotatedToken, user } =
      await this.authService.refreshTokens(refreshToken);

    this.setTokenCookie(res, accessToken);
    this.setRefreshToken(res, rotatedToken);

    return { success: true, user };
  }

  @Post('password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change the current user password' })
  @ApiResponse({
    status: 200,
    description: 'Password updated successfully',
  })
  async changePassword(
    @CurrentUser() user: client.User,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return await this.authService.changePassword(user.id, changePasswordDto);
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

    this.clearAuthCookies(response);

    return {
      message: 'Logged out successfully',
    };
  }
}
