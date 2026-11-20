import {
  Body,
  Controller,
  Get,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { SkipAuthCheck } from '../../decorators/public.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { ResponseDto } from '../../common/response/response.dto';
import { AllConfig } from '../../config/config.type';
import type { AuthUser } from '../user/user.select';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService<AllConfig>,
  ) {}

  @Post('login')
  @SkipAuthCheck()
  @UseGuards(ThrottlerGuard)
  @Throttle({ login: { limit: 5, ttl: 60_000 } })
  async login(@Body() dto: LoginDto) {
    return new ResponseDto(
      await this.authService.login(dto),
      'Login successful',
    );
  }

  @Post('refresh')
  @SkipAuthCheck()
  @UseGuards(ThrottlerGuard)
  @Throttle({ token: { limit: 20, ttl: 60_000 } })
  async refresh(@Body() dto: RefreshTokenDto) {
    return new ResponseDto(
      await this.authService.refresh(dto.refreshToken),
      'Token refreshed',
    );
  }

  @Post('logout')
  @ApiBearerAuth()
  async logout(@CurrentUser() user: AuthUser) {
    return new ResponseDto(await this.authService.logout(user.id), 'Logged out');
  }

  @Get('me')
  @ApiBearerAuth()
  me(@CurrentUser() user: AuthUser) {
    return new ResponseDto(this.authService.me(user));
  }

  @Get('google')
  @SkipAuthCheck()
  @UseGuards(AuthGuard('google'))
  googleRedirect() {}

  @Get('google/callback')
  @SkipAuthCheck()
  @UseGuards(AuthGuard('google'))
  async googleCallback(@CurrentUser() user: any, @Res() res: Response) {
    const { accessToken, refreshToken } =
      await this.authService.googleLogin(user);
    const frontendUrl = this.configService.get('app', {
      infer: true,
    })!.frontendUrl;
    const params = new URLSearchParams({
      token: accessToken,
      refreshToken,
    });
    res.redirect(`${frontendUrl}/studio-7f3c9a/login?${params.toString()}`);
  }
}
