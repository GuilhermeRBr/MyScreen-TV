import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateEpisodeExperienceDto } from '../shows/dto/update-episode-experience.dto';

const FEELINGS = ['HAPPY', 'CONFUSED', 'SAD', 'SCARED', 'FRUSTRATED', 'SHOCKED', 'EXCITED', 'BORED', 'REFLECTIVE'];

@Injectable()
export class MovieExperienceService {
  constructor(private readonly prisma: PrismaService) {}

  async get(movieTmdbId: number, userId?: string | null) {
    const movie = await this.prisma.movie.findUnique({ where: { tmdbId: movieTmdbId }, select: { id: true } });
    if (!movie) throw new NotFoundException('Filme não encontrado.');
    const [ratingGroups, ratingTotal, platformGroups, platformTotal, feelingGroups, feelingParticipants, mine] = await Promise.all([
      this.prisma.movieExperience.groupBy({ by: ['rating'], where: { movieId: movie.id, rating: { not: null } }, _count: { _all: true } }),
      this.prisma.movieExperience.count({ where: { movieId: movie.id, rating: { not: null } } }),
      this.prisma.movieExperience.groupBy({ by: ['watchPlatform'], where: { movieId: movie.id, watchPlatform: { not: null } }, _count: { _all: true } }),
      this.prisma.movieExperience.count({ where: { movieId: movie.id, watchPlatform: { not: null } } }),
      this.prisma.$queryRaw<Array<{ feeling: string; count: bigint }>>`
        SELECT selected.feeling, COUNT(*)::bigint AS count
        FROM movie_experiences
        CROSS JOIN LATERAL unnest("feelings") AS selected(feeling)
        WHERE "movieId" = ${movie.id}
        GROUP BY selected.feeling
      `,
      this.prisma.movieExperience.count({ where: { movieId: movie.id, feelingsParticipated: true, feelings: { isEmpty: false } } }),
      userId ? this.prisma.movieExperience.findUnique({ where: { userId_movieId: { userId, movieId: movie.id } }, select: { rating: true, watchPlatform: true, feelings: true, feelingsParticipated: true } }) : null,
    ]);
    const ratings = Array.from({ length: 5 }, (_, i) => {
      const value = i + 1;
      const count = ratingGroups.find((group) => group.rating === value)?._count._all ?? 0;
      return { value, count, percent: ratingTotal ? Math.round(count / ratingTotal * 100) : 0 };
    });
    const platforms = platformGroups.filter((group) => group.watchPlatform !== null).map((group) => ({
      value: group.watchPlatform!, count: group._count._all,
      percent: platformTotal ? Math.round(group._count._all / platformTotal * 100) : 0,
    }));
    const feelings = FEELINGS.map((value) => {
      const count = Number(feelingGroups.find((group) => group.feeling === value)?.count ?? 0);
      return { value, count, percent: feelingParticipants ? Math.round(count / feelingParticipants * 100) : 0 };
    });
    return {
      mine: mine ? { rating: mine.rating, watchPlatform: mine.watchPlatform, feelings: mine.feelings, feelingsParticipated: mine.feelingsParticipated } : null,
      ratings: { total: ratingTotal, distribution: ratings },
      platforms: { total: platformTotal, distribution: platforms },
      feelings: { participants: feelingParticipants, distribution: feelings },
    };
  }

  async update(movieTmdbId: number, userId: string, dto: UpdateEpisodeExperienceDto) {
    const movie = await this.prisma.movie.findUnique({ where: { tmdbId: movieTmdbId }, select: { id: true } });
    if (!movie) throw new NotFoundException('Filme não encontrado.');
    const data: { rating?: number | null; watchPlatform?: string | null; feelings?: string[]; feelingsParticipated?: boolean } = {};
    if (dto.rating !== undefined) data.rating = dto.rating;
    if (dto.watchPlatform !== undefined) data.watchPlatform = dto.watchPlatform;
    if (dto.feelings !== undefined) {
      data.feelings = [...new Set(dto.feelings)];
      data.feelingsParticipated = data.feelings.length > 0;
    }
    try {
      await this.prisma.movieExperience.upsert({
        where: { userId_movieId: { userId, movieId: movie.id } },
        create: {
          userId, movieId: movie.id, rating: dto.rating ?? null,
          watchPlatform: dto.watchPlatform ?? null,
          feelings: dto.feelings ? [...new Set(dto.feelings)] : [],
          feelingsParticipated: (dto.feelings?.length ?? 0) > 0,
        },
        update: data,
      });
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error;
      await this.prisma.movieExperience.updateMany({ where: { userId, movieId: movie.id }, data });
    }
    return this.get(movieTmdbId, userId);
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error &&
    (error as { code?: string }).code === 'P2002';
}
