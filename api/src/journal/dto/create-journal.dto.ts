import { IsString, IsOptional, MaxLength, IsNotEmpty } from 'class-validator';

export class CreateJournalDto {
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Title must be at most 50 characters' })
  title?: string;

  @IsNotEmpty({ message: 'Body is required' })
  @IsString()
  body: string;
}
