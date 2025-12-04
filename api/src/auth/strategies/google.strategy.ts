import { Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { AuthService } from '../auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  private readonly logger = new Logger(GoogleStrategy.name);

  constructor(private readonly authService: AuthService) {
    super({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      scope: ['email', 'profile'],
    });

    this.logger.log('Google OAuth strategy initialized');
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback
  ): Promise<void> {
    this.logger.debug(`Google OAuth validation for profile ID: ${profile.id}`);

    try {
      const authResponse = await this.authService.validateUserFromGoogle({
        id: profile.id,
        emails: profile.emails || [],
        displayName: profile.displayName,
        name: profile.name,
      });
      done(null, authResponse);
    } catch (error) {
      this.logger.error(
        `Google OAuth validation failed: ${error.message}`,
        error.stack
      );
      done(error, null);
    }
  }
}
