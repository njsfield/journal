import { Controller, Get, Param } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from '@journal/data-access-postgres';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(':userId')
  async getUser(@Param('userId') userId: string): Promise<User> {
    return this.userService.getUserById(userId);
  }
}
