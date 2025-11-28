// A mock JWT for testing authenticated requests in the API
// Uses HS256 signed with 'a-string-secret-at-least-256-bits-long'
// This token is generated using the shared @music-player/test-utils package
// but hardcoded here since jsonwebtoken doesn't work in the browser

// TODO: Replace with test-utils export
export const MOCK_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEifQ.7yk98II9ogfNNZvJqB5-YCHRvvvXJs3sauQNkw_HwmA'; // payload: { "userId": "user-1" }

export const AUTH_HEADER = `Bearer ${MOCK_JWT}`;
