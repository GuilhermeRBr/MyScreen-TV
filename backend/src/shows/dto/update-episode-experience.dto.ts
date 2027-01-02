import { IsArray, IsInt, IsOptional, IsString, Max, MaxLength, Min, IsIn, Matches } from 'class-validator';

export const EPISODE_FEELINGS = [
  'HAPPY', 'CONFUSED', 'SAD', 'SCARED', 'FRUSTRATED', 'SHOCKED', 'EXCITED', 'BORED', 'REFLECTIVE',
] as const;

export class UpdateEpisodeExperienceDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  @Matches(/^(OTHER|UNOFFICIAL|CINEMA|tmdb:\d{1,10})$/)
  watchPlatform?: string | null;

  @IsOptional()
  @IsArray()
  @IsIn(EPISODE_FEELINGS, { each: true })
  feelings?: string[];
}
