import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateEpisodeExperienceDto } from './dto/update-episode-experience.dto';

const FEELINGS = ['HAPPY', 'CONFUSED', 'SAD', 'SCARED', 'FRUSTRATED', 'SHOCKED', 'EXCITED', 'BORED', 'REFLECTIVE'];

@Injectable()
export class EpisodeExperienceService {
  constructor(private readonly prisma: PrismaService) {}

  async get(episodeTmdbId: number, userId?: string | null) {
    const episode = await this.prisma.episode.findUnique({
      where: { tmdbId: episodeTmdbId },
      select: { id: true },
    });
    if (!episode) throw new NotFoundException('Episódio não encontrado.');

    const [ratingGroups, ratingTotal, platformGroups, platformTotal, feelingGroups, feelingParticipants, mine] = await Promise.all([
      this.prisma.episodeExperience.groupBy({ by: ['rating'], where: { episodeId: episode.id, rating: { not: null } }, _count: { _all: true } }),
      this.prisma.episodeExperience.count({ where: { episodeId: episode.id, rating: { not: null } } }),
      this.prisma.episodeExperience.groupBy({ by: ['watchPlatform'], where: { episodeId: episode.id, watchPlatform: { not: null } }, _count: { _all: true } }),
      this.prisma.episodeExperience.count({ where: { episodeId: episode.id, watchPlatform: { not: null } } }),
      this.prisma.$queryRaw<Array<{ feeling: string; count: bigint }>>`
        SELECT selected.feeling, COUNT(*)::bigint AS count
        FROM episode_experiences
        CROSS JOIN LATERAL unnest("feelings") AS selected(feeling)
        WHERE "episodeId" = ${episode.id}
        GROUP BY selected.feeling
      `,
      this.prisma.episodeExperience.count({ where: { episodeId: episode.id, feelingsParticipated: true, feelings: { isEmpty: false } } }),
      userId ? this.prisma.episodeExperience.findUnique({ where: { userId_episodeId: { userId, episodeId: episode.id } }, select: { rating: true, watchPlatform: true, feelings: true, feelingsParticipated: true } }) : null,
    ]);

    const ratings = Array.from({ length: 5 }, (_, i) => {
      const value = i + 1;
      const count = ratingGroups.find((g) => g.rating === value)?._count._all ?? 0;
      return { value, count, percent: ratingTotal ? Math.round((count / ratingTotal) * 100) : 0 };
    });
    const platforms = platformGroups
      .filter((group): group is typeof group & { watchPlatform: string } => group.watchPlatform !== null)
      .map((group) => ({
        value: group.watchPlatform,
        count: group._count._all,
        percent: platformTotal ? Math.round((group._count._all / platformTotal) * 100) : 0,
      }));
    const feelings = FEELINGS.map((value) => {
      const count = Number(feelingGroups.find((g) => g.feeling === value)?.count ?? 0);
      return { value, count, percent: feelingParticipants ? Math.round((count / feelingParticipants) * 100) : 0 };
    });
    return {
      mine: mine ? { rating: mine.rating, watchPlatform: mine.watchPlatform, feelings: mine.feelings, feelingsParticipated: mine.feelingsParticipated } : null,
      ratings: { total: ratingTotal, distribution: ratings },
      platforms: { total: platformTotal, distribution: platforms },
      feelings: { participants: feelingParticipants, distribution: feelings },
    };
  }

  async update(episodeTmdbId: number, userId: string, dto: UpdateEpisodeExperienceDto) {
    const episode = await this.prisma.episode.findUnique({ where: { tmdbId: episodeTmdbId }, select: { id: true } });
    if (!episode) throw new NotFoundException('Episódio não encontrado.');

    const data: { rating?: number | null; watchPlatform?: string | null; feelings?: string[]; feelingsParticipated?: boolean } = {};
    if (dto.rating !== undefined) data.rating = dto.rating;
    if (dto.watchPlatform !== undefined) data.watchPlatform = dto.watchPlatform;
    if (dto.feelings !== undefined) {
      data.feelings = [...new Set(dto.feelings)];
      data.feelingsParticipated = data.feelings.length > 0;
    }
    // PostgreSQL upsert + unique constraint guarantees one row per user/episode.
    try {
      await this.prisma.episodeExperience.upsert({
        where: { userId_episodeId: { userId, episodeId: episode.id } },
        create: { userId, episodeId: episode.id, rating: dto.rating ?? null, watchPlatform: dto.watchPlatform ?? null, feelings: dto.feelings ? [...new Set(dto.feelings)] : [], feelingsParticipated: (dto.feelings?.length ?? 0) > 0 },
        update: data,
      });
    } catch (error) {
      // Concurrent first writes can race before an ORM-level upsert reaches the
      // database. The unique constraint wins; apply only this request's fields.
      if (!isUniqueConstraintError(error)) throw error;
      await this.prisma.episodeExperience.updateMany({
        where: { userId, episodeId: episode.id },
        data,
      });
    }
    return this.get(episodeTmdbId, userId);
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error &&
    (error as { code?: string }).code === 'P2002';
}
