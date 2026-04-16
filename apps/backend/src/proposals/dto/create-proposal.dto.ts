import {
  IsString, IsOptional, IsEnum, IsNumber, IsDateString, MinLength,
} from 'class-validator';
import { Priority } from '@prisma/client';

export class CreateProposalDto {
  @IsString()
  @MinLength(3)
  title: string;

  @IsString()
  description: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;

  @IsOptional()
  @IsNumber()
  budget?: number;

  @IsOptional()
  @IsDateString()
  deadline?: string;
}
