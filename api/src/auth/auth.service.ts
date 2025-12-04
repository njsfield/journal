import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { AuthResponseDto, RefreshResponseDto } from './dto/auth-response.dto';

interface GoogleProfile {
  id: string;
  emails: Array<{ value: string; verified: boolean }>;
  displayName?: string;
  name?: { givenName?: string; familyName?: string };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService
  ) {}

  async validateUserFromGoogle(
    profile: GoogleProfile
  ): Promise<AuthResponseDto> {
    this.logger.debug(`Validating Google user with googleId: ${profile.id}`);

    const email = profile.emails?.[0]?.value;
    if (!email) {
      this.logger.error(
        `No email found in Google profile for googleId: ${profile.id}`
      );
      throw new UnauthorizedException('No email found in Google profile');
    }

    this.logger.debug(`Google user email: ${email}`);

    // Check if Google user exists
    let googleUser =
      await this.databaseService.googleUserDAL.getGoogleUserByGoogleId(
        profile.id
      );

    let user;
    if (googleUser) {
      // Existing Google user - get associated user
      this.logger.debug(
        `Existing Google user found with googleId: ${profile.id}, userId: ${googleUser.userId}`
      );
      user = await this.databaseService.userDAL.getUserById(googleUser.userId);
    } else {
      // New Google user - check if user exists by email
      this.logger.debug(
        `No existing Google user found for googleId: ${profile.id}, checking email: ${email}`
      );
      user = await this.databaseService.userDAL.getUserByEmail(email);

      if (user) {
        // User exists with this email, link Google account
        this.logger.debug(
          `Linking Google account (googleId: ${profile.id}) to existing user: ${user.userId}`
        );
        googleUser = await this.databaseService.googleUserDAL.createGoogleUser({
          userId: user.userId,
          googleId: profile.id,
        });
      } else {
        // Create new user
        const userId = uuidv4();
        const name =
          profile.displayName ||
          (profile.name
            ? `${profile.name.givenName || ''} ${
                profile.name.familyName || ''
              }`.trim()
            : undefined);

        this.logger.debug(
          `Creating new user with userId: ${userId}, email: ${email}, googleId: ${profile.id}`
        );
        user = await this.databaseService.userDAL.createUser({
          userId,
          email,
          name,
        });

        googleUser = await this.databaseService.googleUserDAL.createGoogleUser({
          userId: user.userId,
          googleId: profile.id,
        });
      }
    }

    // Generate tokens
    this.logger.debug(`Generating tokens for userId: ${user.userId}`);
    const tokens = await this.generateTokens(user.userId, email);

    // Hash and store refresh token
    const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 10);
    await this.databaseService.googleUserDAL.updateRefreshToken(
      user.userId,
      hashedRefreshToken
    );

    this.logger.debug(
      `Successfully authenticated user: ${user.userId} with googleId: ${profile.id}`
    );

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        userId: user.userId,
        email: user.email!,
        name: user.name,
      },
    };
  }

  async generateTokens(
    userId: string,
    email: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        {
          userId,
          email,
          sub: userId,
        },
        {
          secret: process.env.ACCESS_TOKEN_SECRET,
          expiresIn: '15m',
        }
      ),
      this.jwtService.signAsync(
        {
          userId,
          tokenId: uuidv4(),
          sub: userId,
        },
        {
          secret: process.env.REFRESH_TOKEN_SECRET,
          expiresIn: '7d',
        }
      ),
    ]);

    return { accessToken, refreshToken };
  }

  async refreshTokens(
    userId: string,
    refreshToken: string
  ): Promise<RefreshResponseDto> {
    this.logger.debug(`Refreshing tokens for userId: ${userId}`);

    // Get user and Google user
    const user = await this.databaseService.userDAL.getUserById(userId);
    if (!user || !user.email) {
      this.logger.error(
        `User not found or missing email for userId: ${userId}`
      );
      throw new UnauthorizedException('User not found');
    }

    this.logger.debug(`Found user with email: ${user.email}`);

    const googleUser =
      await this.databaseService.googleUserDAL.getGoogleUserByUserId(userId);
    if (!googleUser || !googleUser.refreshToken) {
      this.logger.error(`No refresh token found for userId: ${userId}`);
      throw new UnauthorizedException('No refresh token found');
    }

    this.logger.debug(`Verifying refresh token for userId: ${userId}`);

    // Verify refresh token matches stored hash
    const isValidToken = await bcrypt.compare(
      refreshToken,
      googleUser.refreshToken
    );
    if (!isValidToken) {
      this.logger.error(`Invalid refresh token provided for userId: ${userId}`);
      throw new UnauthorizedException('Invalid refresh token');
    }

    this.logger.debug(
      `Refresh token valid, generating new tokens for userId: ${userId}`
    );

    // Generate new tokens (rotation)
    const tokens = await this.generateTokens(user.userId, user.email);

    // Hash and store new refresh token
    const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 10);
    await this.databaseService.googleUserDAL.updateRefreshToken(
      user.userId,
      hashedRefreshToken
    );

    this.logger.debug(`Successfully refreshed tokens for userId: ${userId}`);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async logout(userId: string): Promise<void> {
    this.logger.debug(`Logging out userId: ${userId}`);

    // Invalidate refresh token
    await this.databaseService.googleUserDAL.updateRefreshToken(userId, null);

    this.logger.debug(`Successfully logged out userId: ${userId}`);
  }
}
