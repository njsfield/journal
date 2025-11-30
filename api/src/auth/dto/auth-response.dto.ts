export class AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  user: {
    userId: string;
    email: string;
    name?: string;
  };
}

export class RefreshResponseDto {
  accessToken: string;
  refreshToken: string;
}
