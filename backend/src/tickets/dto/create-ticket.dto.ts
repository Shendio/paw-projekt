import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TicketStatus } from '@prisma/client';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateTicketDto {
  @ApiProperty({ example: 'Implementacja widoku listy zadań' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    example: 'Stworzyć tabelę z filtrowaniem po projekcie',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 3.5, description: 'Szacowany czas w godzinach' })
  @IsNumber()
  @Min(0.5)
  estimatedHours: number;

  @ApiPropertyOptional({
    enum: TicketStatus,
    default: TicketStatus.OPEN,
    description: 'Status zadania'
  })
  @IsOptional()
  @IsEnum(TicketStatus)
  status?: TicketStatus;

  @ApiProperty({ example: 1, description: 'ID projektu' })
  @IsInt()
  @Min(1)
  projectid: number;
}
