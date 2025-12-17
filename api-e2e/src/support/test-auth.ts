import * as jwt from 'jsonwebtoken';

/**
 * Generate a test JWT token for e2e testing
 * This reads the ACCESS_TOKEN_SECRET from the environment
 */
export function generateTestToken(userId: string): string {
  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!secret) {
    throw new Error('ACCESS_TOKEN_SECRET environment variable is required for e2e tests');
  }

  return jwt.sign(
    {
      sub: userId,
      userId: userId,
      email: `${userId}@test.com`,  // JWT strategy requires email
    },
    secret,
    {
      expiresIn: '1h',
    }
  );
}
