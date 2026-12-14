import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateProjectDto {
  @ApiProperty({ example: 'IssueTrack Core', description: 'Nazwa projektu' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'CORE', description: 'Unikalny kod projektu' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 40, description: 'Maksymalny budżet godzinowy' })
  @IsInt()
  @Min(1)
  maxHours: number;
}
