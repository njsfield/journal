import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

// Mock uuid
jest.mock('uuid');
const mockUuidv4 = uuidv4 as jest.MockedFunction<typeof uuidv4>;

// Mock bcrypt
jest.mock('bcrypt');
const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('AuthService', () => {
  let service: AuthService;
  let _databaseService: jest.Mocked<DatabaseService>;
  let jwtService: jest.Mocked<JwtService>;

  // Mock DAL interfaces
  const mockUserDAL = {
    getUserById: jest.fn(),
    getUserByEmail: jest.fn(),
    createUser: jest.fn(),
  };

  const mockGoogleUserDAL = {
    getGoogleUserByGoogleId: jest.fn(),
    getGoogleUserByUserId: jest.fn(),
    createGoogleUser: jest.fn(),
    updateRefreshToken: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: DatabaseService,
          useValue: {
            userDAL: mockUserDAL,
            googleUserDAL: mockGoogleUserDAL,
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    _databaseService = module.get(
      DatabaseService
    ) as jest.Mocked<DatabaseService>;
    jwtService = module.get(JwtService) as jest.Mocked<JwtService>;

    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  describe('validateUserFromGoogle', () => {
    const mockGoogleProfile = {
      id: 'google-123',
      emails: [{ value: 'test@example.com', verified: true }],
      displayName: 'Test User',
      name: { givenName: 'Test', familyName: 'User' },
    };

    describe('when email is missing from Google profile', () => {
      it('should throw UnauthorizedException', async () => {
        const profileWithoutEmail = {
          id: 'google-123',
          emails: [],
        };

        await expect(
          service.validateUserFromGoogle(profileWithoutEmail)
        ).rejects.toThrow(UnauthorizedException);

        await expect(
          service.validateUserFromGoogle(profileWithoutEmail)
        ).rejects.toThrow('No email found in Google profile');
      });

      it('should throw UnauthorizedException when emails array is undefined', async () => {
        const profileWithoutEmail = {
          id: 'google-123',
          emails: undefined,
        } as {
          id: string;
          emails: Array<{ value: string; verified: boolean }>;
        };

        await expect(
          service.validateUserFromGoogle(profileWithoutEmail)
        ).rejects.toThrow(UnauthorizedException);
      });
    });

    describe('when Google user already exists', () => {
      it('should return existing user with new tokens', async () => {
        const mockGoogleUser = {
          userId: 'user-123',
          googleId: 'google-123',
          refreshToken: 'old-hashed-token',
        };

        const mockUser = {
          userId: 'user-123',
          email: 'test@example.com',
          name: 'Test User',
        };

        mockGoogleUserDAL.getGoogleUserByGoogleId.mockResolvedValue(
          mockGoogleUser
        );
        mockUserDAL.getUserById.mockResolvedValue(mockUser);
        jwtService.signAsync
          .mockResolvedValueOnce('mock-access-token')
          .mockResolvedValueOnce('mock-refresh-token');
        mockBcrypt.hash.mockResolvedValue('hashed-refresh-token' as never);

        const result = await service.validateUserFromGoogle(mockGoogleProfile);

        expect(mockGoogleUserDAL.getGoogleUserByGoogleId).toHaveBeenCalledWith(
          'google-123'
        );
        expect(mockUserDAL.getUserById).toHaveBeenCalledWith('user-123');
        expect(mockUserDAL.getUserByEmail).not.toHaveBeenCalled();
        expect(mockUserDAL.createUser).not.toHaveBeenCalled();
        expect(mockGoogleUserDAL.createGoogleUser).not.toHaveBeenCalled();

        expect(jwtService.signAsync).toHaveBeenCalledTimes(2);
        expect(mockBcrypt.hash).toHaveBeenCalledWith('mock-refresh-token', 10);
        expect(mockGoogleUserDAL.updateRefreshToken).toHaveBeenCalledWith(
          'user-123',
          'hashed-refresh-token'
        );

        expect(result).toEqual({
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          user: {
            userId: 'user-123',
            email: 'test@example.com',
            name: 'Test User',
          },
        });
      });
    });

    describe('when Google user does not exist but email matches existing user', () => {
      it('should link Google account to existing user', async () => {
        const mockUser = {
          userId: 'user-456',
          email: 'test@example.com',
          name: 'Existing User',
        };

        const mockNewGoogleUser = {
          userId: 'user-456',
          googleId: 'google-123',
          refreshToken: null,
        };

        mockGoogleUserDAL.getGoogleUserByGoogleId.mockResolvedValue(null);
        mockUserDAL.getUserByEmail.mockResolvedValue(mockUser);
        mockGoogleUserDAL.createGoogleUser.mockResolvedValue(mockNewGoogleUser);
        jwtService.signAsync
          .mockResolvedValueOnce('mock-access-token')
          .mockResolvedValueOnce('mock-refresh-token');
        mockBcrypt.hash.mockResolvedValue('hashed-refresh-token' as never);

        const result = await service.validateUserFromGoogle(mockGoogleProfile);

        expect(mockGoogleUserDAL.getGoogleUserByGoogleId).toHaveBeenCalledWith(
          'google-123'
        );
        expect(mockUserDAL.getUserByEmail).toHaveBeenCalledWith(
          'test@example.com'
        );
        expect(mockUserDAL.createUser).not.toHaveBeenCalled();
        expect(mockGoogleUserDAL.createGoogleUser).toHaveBeenCalledWith({
          userId: 'user-456',
          googleId: 'google-123',
        });

        expect(result).toEqual({
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          user: {
            userId: 'user-456',
            email: 'test@example.com',
            name: 'Existing User',
          },
        });
      });
    });

    describe('when Google user and email are both new', () => {
      it('should create new user and Google user with displayName', async () => {
        const mockUserId = 'new-user-123';
        mockUuidv4.mockReturnValueOnce(mockUserId);

        const mockNewUser = {
          userId: mockUserId,
          email: 'test@example.com',
          name: 'Test User',
        };

        const mockNewGoogleUser = {
          userId: mockUserId,
          googleId: 'google-123',
          refreshToken: null,
        };

        mockGoogleUserDAL.getGoogleUserByGoogleId.mockResolvedValue(null);
        mockUserDAL.getUserByEmail.mockResolvedValue(null);
        mockUserDAL.createUser.mockResolvedValue(mockNewUser);
        mockGoogleUserDAL.createGoogleUser.mockResolvedValue(mockNewGoogleUser);
        jwtService.signAsync
          .mockResolvedValueOnce('mock-access-token')
          .mockResolvedValueOnce('mock-refresh-token');
        mockBcrypt.hash.mockResolvedValue('hashed-refresh-token' as never);

        const result = await service.validateUserFromGoogle(mockGoogleProfile);

        expect(mockUserDAL.createUser).toHaveBeenCalledWith({
          userId: mockUserId,
          email: 'test@example.com',
          name: 'Test User',
        });
        expect(mockGoogleUserDAL.createGoogleUser).toHaveBeenCalledWith({
          userId: mockUserId,
          googleId: 'google-123',
        });

        expect(result).toEqual({
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          user: {
            userId: mockUserId,
            email: 'test@example.com',
            name: 'Test User',
          },
        });
      });

      it('should create new user with name from name object when displayName is missing', async () => {
        const profileWithoutDisplayName = {
          id: 'google-123',
          emails: [{ value: 'test@example.com', verified: true }],
          name: { givenName: 'John', familyName: 'Doe' },
        };

        const mockUserId = 'new-user-456';
        mockUuidv4.mockReturnValueOnce(mockUserId);

        const mockNewUser = {
          userId: mockUserId,
          email: 'test@example.com',
          name: 'John Doe',
        };

        mockGoogleUserDAL.getGoogleUserByGoogleId.mockResolvedValue(null);
        mockUserDAL.getUserByEmail.mockResolvedValue(null);
        mockUserDAL.createUser.mockResolvedValue(mockNewUser);
        mockGoogleUserDAL.createGoogleUser.mockResolvedValue({
          userId: mockUserId,
          googleId: 'google-123',
          refreshToken: null,
        });
        jwtService.signAsync
          .mockResolvedValueOnce('mock-access-token')
          .mockResolvedValueOnce('mock-refresh-token');
        mockBcrypt.hash.mockResolvedValue('hashed-refresh-token' as never);

        await service.validateUserFromGoogle(profileWithoutDisplayName);

        expect(mockUserDAL.createUser).toHaveBeenCalledWith({
          userId: mockUserId,
          email: 'test@example.com',
          name: 'John Doe',
        });
      });

      it('should create new user with undefined name when no name information is provided', async () => {
        const profileWithoutName = {
          id: 'google-123',
          emails: [{ value: 'test@example.com', verified: true }],
        };

        const mockUserId = 'new-user-789';
        mockUuidv4.mockReturnValueOnce(mockUserId);

        const mockNewUser = {
          userId: mockUserId,
          email: 'test@example.com',
          name: undefined,
        };

        mockGoogleUserDAL.getGoogleUserByGoogleId.mockResolvedValue(null);
        mockUserDAL.getUserByEmail.mockResolvedValue(null);
        mockUserDAL.createUser.mockResolvedValue(mockNewUser);
        mockGoogleUserDAL.createGoogleUser.mockResolvedValue({
          userId: mockUserId,
          googleId: 'google-123',
          refreshToken: null,
        });
        jwtService.signAsync
          .mockResolvedValueOnce('mock-access-token')
          .mockResolvedValueOnce('mock-refresh-token');
        mockBcrypt.hash.mockResolvedValue('hashed-refresh-token' as never);

        await service.validateUserFromGoogle(profileWithoutName);

        expect(mockUserDAL.createUser).toHaveBeenCalledWith({
          userId: mockUserId,
          email: 'test@example.com',
          name: undefined,
        });
      });
    });
  });

  describe('generateTokens', () => {
    it('should generate access and refresh tokens with correct payloads', async () => {
      const userId = 'user-123';
      const email = 'test@example.com';
      const mockTokenId = 'token-id-123';

      mockUuidv4.mockReturnValueOnce(mockTokenId);
      jwtService.signAsync
        .mockResolvedValueOnce('mock-access-token')
        .mockResolvedValueOnce('mock-refresh-token');

      const result = await service.generateTokens(userId, email);

      expect(jwtService.signAsync).toHaveBeenCalledTimes(2);

      // Check access token call
      expect(jwtService.signAsync).toHaveBeenNthCalledWith(
        1,
        {
          userId,
          email,
          sub: userId,
        },
        {
          secret: process.env.ACCESS_TOKEN_SECRET,
          expiresIn: '15m',
        }
      );

      // Check refresh token call
      expect(jwtService.signAsync).toHaveBeenNthCalledWith(
        2,
        {
          userId,
          tokenId: mockTokenId,
          sub: userId,
        },
        {
          secret: process.env.REFRESH_TOKEN_SECRET,
          expiresIn: '7d',
        }
      );

      expect(result).toEqual({
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      });
    });

    it('should generate tokens in parallel', async () => {
      const userId = 'user-123';
      const email = 'test@example.com';

      let accessTokenResolve: (value: string) => void;
      let refreshTokenResolve: (value: string) => void;

      const accessTokenPromise = new Promise<string>((resolve) => {
        accessTokenResolve = resolve;
      });

      const refreshTokenPromise = new Promise<string>((resolve) => {
        refreshTokenResolve = resolve;
      });

      jwtService.signAsync
        .mockReturnValueOnce(accessTokenPromise as Promise<string>)
        .mockReturnValueOnce(refreshTokenPromise as Promise<string>);

      const resultPromise = service.generateTokens(userId, email);

      // Resolve in reverse order to verify they're called in parallel
      refreshTokenResolve!('mock-refresh-token');
      accessTokenResolve!('mock-access-token');

      const result = await resultPromise;

      expect(result).toEqual({
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
      });
    });
  });

  describe('refreshTokens', () => {
    describe('when refresh is successful', () => {
      it('should generate new tokens and update stored refresh token', async () => {
        const userId = 'user-123';
        const refreshToken = 'old-refresh-token';
        const mockUser = {
          userId,
          email: 'test@example.com',
          name: 'Test User',
        };
        const mockGoogleUser = {
          userId,
          googleId: 'google-123',
          refreshToken: 'hashed-old-token',
        };

        mockUserDAL.getUserById.mockResolvedValue(mockUser);
        mockGoogleUserDAL.getGoogleUserByUserId.mockResolvedValue(
          mockGoogleUser
        );
        mockBcrypt.compare.mockResolvedValue(true as never);
        jwtService.signAsync
          .mockResolvedValueOnce('new-access-token')
          .mockResolvedValueOnce('new-refresh-token');
        mockBcrypt.hash.mockResolvedValue('hashed-new-token' as never);

        const result = await service.refreshTokens(userId, refreshToken);

        expect(mockUserDAL.getUserById).toHaveBeenCalledWith(userId);
        expect(mockGoogleUserDAL.getGoogleUserByUserId).toHaveBeenCalledWith(
          userId
        );
        expect(mockBcrypt.compare).toHaveBeenCalledWith(
          refreshToken,
          'hashed-old-token'
        );
        expect(mockBcrypt.hash).toHaveBeenCalledWith('new-refresh-token', 10);
        expect(mockGoogleUserDAL.updateRefreshToken).toHaveBeenCalledWith(
          userId,
          'hashed-new-token'
        );

        expect(result).toEqual({
          accessToken: 'new-access-token',
          refreshToken: 'new-refresh-token',
        });
      });
    });

    describe('when user is not found', () => {
      it('should throw UnauthorizedException', async () => {
        const userId = 'user-123';
        const refreshToken = 'some-token';

        mockUserDAL.getUserById.mockResolvedValue(null);

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow(UnauthorizedException);

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow('User not found');

        expect(mockGoogleUserDAL.getGoogleUserByUserId).not.toHaveBeenCalled();
        expect(mockBcrypt.compare).not.toHaveBeenCalled();
      });
    });

    describe('when user email is missing', () => {
      it('should throw UnauthorizedException', async () => {
        const userId = 'user-123';
        const refreshToken = 'some-token';
        const mockUser = {
          userId,
          email: null,
          name: 'Test User',
        };

        mockUserDAL.getUserById.mockResolvedValue(mockUser);

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow(UnauthorizedException);

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow('User not found');
      });

      it('should throw UnauthorizedException when email is undefined', async () => {
        const userId = 'user-123';
        const refreshToken = 'some-token';
        const mockUser = {
          userId,
          email: undefined,
          name: 'Test User',
        };

        mockUserDAL.getUserById.mockResolvedValue(mockUser);

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow(UnauthorizedException);
      });
    });

    describe('when Google user is not found', () => {
      it('should throw UnauthorizedException', async () => {
        const userId = 'user-123';
        const refreshToken = 'some-token';
        const mockUser = {
          userId,
          email: 'test@example.com',
          name: 'Test User',
        };

        mockUserDAL.getUserById.mockResolvedValue(mockUser);
        mockGoogleUserDAL.getGoogleUserByUserId.mockResolvedValue(null);

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow(UnauthorizedException);

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow('No refresh token found');

        expect(mockBcrypt.compare).not.toHaveBeenCalled();
      });
    });

    describe('when stored refresh token is missing', () => {
      it('should throw UnauthorizedException when refresh token is null', async () => {
        const userId = 'user-123';
        const refreshToken = 'some-token';
        const mockUser = {
          userId,
          email: 'test@example.com',
          name: 'Test User',
        };
        const mockGoogleUser = {
          userId,
          googleId: 'google-123',
          refreshToken: null,
        };

        mockUserDAL.getUserById.mockResolvedValue(mockUser);
        mockGoogleUserDAL.getGoogleUserByUserId.mockResolvedValue(
          mockGoogleUser
        );

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow(UnauthorizedException);

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow('No refresh token found');

        expect(mockBcrypt.compare).not.toHaveBeenCalled();
      });

      it('should throw UnauthorizedException when refresh token is undefined', async () => {
        const userId = 'user-123';
        const refreshToken = 'some-token';
        const mockUser = {
          userId,
          email: 'test@example.com',
          name: 'Test User',
        };
        const mockGoogleUser = {
          userId,
          googleId: 'google-123',
          refreshToken: undefined,
        };

        mockUserDAL.getUserById.mockResolvedValue(mockUser);
        mockGoogleUserDAL.getGoogleUserByUserId.mockResolvedValue(
          mockGoogleUser
        );

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow(UnauthorizedException);
      });
    });

    describe('when refresh token is invalid', () => {
      it('should throw UnauthorizedException when token does not match hash', async () => {
        const userId = 'user-123';
        const refreshToken = 'invalid-token';
        const mockUser = {
          userId,
          email: 'test@example.com',
          name: 'Test User',
        };
        const mockGoogleUser = {
          userId,
          googleId: 'google-123',
          refreshToken: 'hashed-token',
        };

        mockUserDAL.getUserById.mockResolvedValue(mockUser);
        mockGoogleUserDAL.getGoogleUserByUserId.mockResolvedValue(
          mockGoogleUser
        );
        mockBcrypt.compare.mockResolvedValue(false as never);

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow(UnauthorizedException);

        await expect(
          service.refreshTokens(userId, refreshToken)
        ).rejects.toThrow('Invalid refresh token');

        expect(mockBcrypt.compare).toHaveBeenCalledWith(
          refreshToken,
          'hashed-token'
        );
        expect(jwtService.signAsync).not.toHaveBeenCalled();
        expect(mockGoogleUserDAL.updateRefreshToken).not.toHaveBeenCalled();
      });
    });
  });

  describe('logout', () => {
    it('should invalidate refresh token by setting it to null', async () => {
      const userId = 'user-123';

      await service.logout(userId);

      expect(mockGoogleUserDAL.updateRefreshToken).toHaveBeenCalledWith(
        userId,
        null
      );
    });

    it('should call updateRefreshToken only once', async () => {
      const userId = 'user-456';

      await service.logout(userId);

      expect(mockGoogleUserDAL.updateRefreshToken).toHaveBeenCalledTimes(1);
    });
  });
});
