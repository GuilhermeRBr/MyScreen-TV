import { EpisodeExperienceService } from './episode-experience.service';
import { PrismaService } from '../prisma/prisma.service';

describe('EpisodeExperienceService', () => {
  let service: EpisodeExperienceService;
  let prisma: {
    episode: { findUnique: jest.Mock };
    episodeExperience: { groupBy: jest.Mock; count: jest.Mock; findUnique: jest.Mock; upsert: jest.Mock; updateMany: jest.Mock };
    $queryRaw: jest.Mock;
  };

  beforeEach(() => {
    prisma = {
      episode: { findUnique: jest.fn().mockResolvedValue({ id: 'episode-1' }) },
      episodeExperience: {
        groupBy: jest.fn()
          .mockResolvedValueOnce([{ rating: 5, _count: { _all: 1 } }])
          .mockResolvedValueOnce([{ watchPlatform: 'OTHER', _count: { _all: 1 } }]),
        count: jest.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(1).mockResolvedValueOnce(2),
        findUnique: jest.fn().mockResolvedValue({ rating: 5, watchPlatform: null, feelings: ['HAPPY'], feelingsParticipated: true }),
        upsert: jest.fn().mockResolvedValue({}),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      $queryRaw: jest.fn().mockResolvedValue([{ feeling: 'HAPPY', count: 1n }, { feeling: 'SAD', count: 1n }]),
    };
    service = new EpisodeExperienceService(prisma as unknown as PrismaService);
  });

  it('calcula distribuições pelo total de votos e participantes', async () => {
    const result = await service.get(9001, 'user-1');
    expect(result.ratings.total).toBe(1);
    expect(result.ratings.distribution[4]).toEqual({ value: 5, count: 1, percent: 100 });
    expect(result.platforms.distribution).toEqual([{ value: 'OTHER', count: 1, percent: 100 }]);
    expect(result.feelings.participants).toBe(2);
    expect(result.feelings.distribution[0]).toEqual({ value: 'HAPPY', count: 1, percent: 50 });
    expect(result.feelings.distribution[2]).toEqual({ value: 'SAD', count: 1, percent: 50 });
    expect(result.mine?.feelings).toEqual(['HAPPY']);
  });

  it('remove a participação ao zerar todas as reações', async () => {
    await service.update(9001, 'user-1', { feelings: [] });
    expect(prisma.episodeExperience.upsert).toHaveBeenCalledWith(expect.objectContaining({
      where: { userId_episodeId: { userId: 'user-1', episodeId: 'episode-1' } },
      create: expect.objectContaining({ feelings: [], feelingsParticipated: false }),
      update: { feelings: [], feelingsParticipated: false },
    }));
  });

  it('remove a avaliação por estrelas quando recebe null', async () => {
    await service.update(9001, 'user-1', { rating: null });
    expect(prisma.episodeExperience.upsert).toHaveBeenCalledWith(expect.objectContaining({
      update: { rating: null },
    }));
  });

  it('recupera a corrida da constraint única preservando atualização parcial', async () => {
    prisma.episodeExperience.upsert.mockRejectedValueOnce({ code: 'P2002' });
    await service.update(9001, 'user-1', { watchPlatform: 'OTHER' });
    expect(prisma.episodeExperience.updateMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', episodeId: 'episode-1' },
      data: { watchPlatform: 'OTHER' },
    });
  });
});
