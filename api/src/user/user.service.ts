import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { User } from '@journal/data-access-postgres';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(private readonly databaseService: DatabaseService) {}

  async getUserById(userId: string): Promise<User> {
    this.logger.log(`Fetching user with ID: ${userId}`);

    const user = await this.databaseService.userDAL.getUserById(userId);

    if (!user) {
      this.logger.warn(`User with ID ${userId} not found`);
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    this.logger.log(`Successfully retrieved user: ${userId}`);
    return user;
  }
}
