import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { AUTH_DTO_MESSAGES } from '../messages/auth.dto.messages';

export class LoginDto {
  @ApiProperty({
    example: 'guilherme',
    description: 'E-mail ou nome de usuário',
  })
  @IsString({ message: AUTH_DTO_MESSAGES.IDENTIFIER_REQUIRED })
  @MinLength(3, { message: AUTH_DTO_MESSAGES.IDENTIFIER_MIN })
  @MaxLength(254, { message: AUTH_DTO_MESSAGES.IDENTIFIER_MAX })
  identifier!: string;

  @ApiProperty({ example: 'minhasenha123', minLength: 8 })
  @IsString()
  @MinLength(8, { message: AUTH_DTO_MESSAGES.PASSWORD_MIN })
  password!: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Mantém a sessão ativa por mais tempo (30 dias vs. 7 dias)',
  })
  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}
