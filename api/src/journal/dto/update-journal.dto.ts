import { IsString, IsOptional, MaxLength } from 'class-validator';

export class UpdateJournalDto {
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Title must be at most 50 characters' })
  title?: string;

  @IsOptional()
  @IsString()
  body?: string;
}
