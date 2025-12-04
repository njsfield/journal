import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Req,
  Res,
  Logger,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { AuthResponseDto, RefreshResponseDto } from './dto/auth-response.dto';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // Initiates Google OAuth flow
    // Passport handles the redirect
    this.logger.log('Initiating Google OAuth flow');
  }

  @Get('google-redirect')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req: Request, @Res() res: Response) {
    this.logger.log('Google OAuth callback received');

    try {
      const authResponse: AuthResponseDto = req.user as AuthResponseDto;

      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:4200';
      const redirectUrl = `${frontendUrl}/auth/callback?access_token=${authResponse.accessToken}&refresh_token=${authResponse.refreshToken}`;

      this.logger.debug(
        `Redirecting to frontend: ${frontendUrl}/auth/callback`
      );

      return res.redirect(redirectUrl);
    } catch (error) {
      this.logger.error(
        `Google OAuth callback error: ${error.message}`,
        error.stack
      );
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:4200';
      return res.redirect(`${frontendUrl}/login?error=auth_failed`);
    }
  }

  @Post('refresh')
  async refresh(
    @Body('userId') userId: string,
    @Body('refreshToken') refreshToken: string
  ): Promise<RefreshResponseDto> {
    this.logger.log('Token refresh request received');

    if (!userId || !refreshToken) {
      this.logger.error('Missing userId or refreshToken in request body');
      throw new Error('userId and refreshToken are required');
    }

    return this.authService.refreshTokens(userId, refreshToken);
  }

  @Post('logout')
  async logout(@Body('userId') userId: string): Promise<{ message: string }> {
    this.logger.log('Logout request received');

    if (!userId) {
      this.logger.error('Missing userId in request body');
      throw new Error('userId is required');
    }

    await this.authService.logout(userId);

    return { message: 'Successfully logged out' };
  }
}
