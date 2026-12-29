import { MovieExperienceService } from './movie-experience.service';
import { PrismaService } from '../prisma/prisma.service';

describe('MovieExperienceService', () => {
  let service: MovieExperienceService;
  let prisma: any;

  beforeEach(() => {
    prisma = {
      movie: { findUnique: jest.fn().mockResolvedValue({ id: 'movie-1' }) },
      movieExperience: {
        groupBy: jest.fn()
          .mockResolvedValueOnce([{ rating: 4, _count: { _all: 2 } }])
          .mockResolvedValueOnce([{ watchPlatform: 'OTHER', _count: { _all: 1 } }]),
        count: jest.fn().mockResolvedValueOnce(2).mockResolvedValueOnce(1).mockResolvedValueOnce(1),
        findUnique: jest.fn().mockResolvedValue({ rating: 4, watchPlatform: 'OTHER', feelings: ['HAPPY'], feelingsParticipated: true }),
        upsert: jest.fn().mockRejectedValue({ code: 'P2002' }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      $queryRaw: jest.fn().mockResolvedValue([{ feeling: 'HAPPY', count: 1n }]),
    };
    service = new MovieExperienceService(prisma as PrismaService);
  });

  it('agrega percentuais de notas e plataformas', async () => {
    const result = await service.get( ThorTmdbId, 'user-1');
    expect(result.ratings.distribution[3]).toEqual({ value: 4, count: 2, percent: 100 });
    expect(result.platforms.distribution).toEqual([{ value: 'OTHER', count: 1, percent: 100 }]);
  });

  it('resolve criação concorrente usando a constraint única e atualização parcial', async () => {
    await service.update( ThorTmdbId, 'user-1', { feelings: ['SAD'] });
    expect(prisma.movieExperience.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', movieId: 'movie-1' },
      data: { feelings: ['SAD'], feelingsParticipated: true },
    });
  });
});

const ThorTmdbId = 284053;
