import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, Min } from 'class-validator';
import { ShowSubscriptionStatus } from '@prisma/client';

export class UpsertShowSubscriptionDto {
  @ApiProperty({ description: 'ID da série no TMDB', example: 1399 })
  @IsInt()
  @Min(1)
  tmdbId!: number;

  @ApiProperty({
    description: 'Status da assinatura',
    enum: ShowSubscriptionStatus,
    example: ShowSubscriptionStatus.WATCHING,
  })
  @IsEnum(ShowSubscriptionStatus)
  status!: ShowSubscriptionStatus;
}
