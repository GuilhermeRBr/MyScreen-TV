import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getQueueToken } from '@nestjs/bullmq';
import { WatchService } from './watch.service';
import { PrismaService } from '../prisma/prisma.service';
import { TmdbService } from '../tmdb/tmdb.service';
import { QUEUE_NAMES } from '../queue/queue.constants';

const mockTx = {
  $queryRaw: jest.fn(),
  watchProgress: {
    findUnique: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
  },
};

const mockPrisma = {
  $transaction: jest.fn(
    async (callback: (tx: typeof mockTx) => Promise<unknown>) => callback(mockTx),
  ),
  episode: {
    findUnique: jest.fn(),
    count: jest.fn(),
  },
  watchProgress: {
    findUnique: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
    createMany: jest.fn(),
    count: jest.fn(),
    findMany: jest.fn(),
  },
  season: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
  },
  movie: {
    findUnique: jest.fn(),
  },
  movieWatch: {
    findUnique: jest.fn(),
    update: jest.fn(),
    upsert: jest.fn(),
    count: jest.fn(),
    findMany: jest.fn(),
  },
  userShowSubscription: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    upsert: jest.fn(),
    update: jest.fn(),
  },
};

describe('WatchService', () => {
  let service: WatchService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WatchService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: TmdbService, useValue: {} },
        {
          provide: getQueueToken(QUEUE_NAMES.SHOW_SYNC),
          useValue: { add: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<WatchService>(WatchService);
    mockPrisma.userShowSubscription.findUnique.mockResolvedValue(null);
  });

  // ---------------------------------------------------------------------------
  // toggleEpisodeWatched
  // ---------------------------------------------------------------------------

  describe('toggleEpisodeWatched', () => {
    const userId = 'user-1';
    const episodeId = 'ep-1';

    it('deve marcar episodio como assistido quando ainda nao assistido', async () => {
      mockPrisma.episode.findUnique.mockResolvedValue({
        id: episodeId,
        season: { showId: 'show-1' },
      });
      mockTx.watchProgress.findUnique.mockResolvedValue(null);
      mockTx.watchProgress.create.mockResolvedValue({ id: 'progress-1' });

      const result = await service.toggleEpisodeWatched(userId, episodeId);

      expect(result).toEqual({ watched: true, rewatchCount: 0 });
      expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
      expect(mockTx.$queryRaw).toHaveBeenCalledTimes(1);
      expect(mockTx.watchProgress.create).toHaveBeenCalledWith({
        data: { userId, episodeId },
      });
    });

    it('deve desmarcar episodio quando ja assistido', async () => {
      mockPrisma.episode.findUnique.mockResolvedValue({
        id: episodeId,
        season: { showId: 'show-1' },
      });
      mockTx.watchProgress.findUnique.mockResolvedValue({ id: 'progress-1' });
      mockTx.watchProgress.delete.mockResolvedValue({ id: 'progress-1' });

      const result = await service.toggleEpisodeWatched(userId, episodeId);

      expect(result).toEqual({ watched: false, rewatchCount: 0 });
      expect(mockTx.watchProgress.delete).toHaveBeenCalledWith({
        where: { id: 'progress-1' },
      });
    });

    it('deve lancar NotFoundException se episodio nao existe', async () => {
      mockPrisma.episode.findUnique.mockResolvedValue(null);

      await expect(
        service.toggleEpisodeWatched(userId, 'nonexistent-ep'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ---------------------------------------------------------------------------
  // getUserStats
  // ---------------------------------------------------------------------------

  describe('getUserStats', () => {
    it('deve retornar stats com minutos separados por serie e filme', async () => {
      const userId = 'user-1';

      mockPrisma.watchProgress.count.mockResolvedValue(150);
      mockPrisma.movieWatch.count.mockResolvedValue(20);
      mockPrisma.watchProgress.findMany.mockResolvedValue([
        { rewatchCount: 0, episode: { runtime: 25 } },
        { rewatchCount: 0, episode: { runtime: 30 } },
        { rewatchCount: 0, episode: { runtime: null } }, // usa fallback de 25min
      ]);
      mockPrisma.movieWatch.findMany.mockResolvedValueOnce([
        { rewatchCount: 0, movie: { runtime: 120 } },
        { rewatchCount: 0, movie: { runtime: 95 } },
        { rewatchCount: 0, movie: { runtime: null } }, // usa fallback de 120min
      ]);

      const result = await service.getUserStats(userId);

      const seriesMinutes = 25 + 30 + 25;   // 80
      const movieMinutes  = 120 + 95 + 120; // 335

      expect(result.totalEpisodesWatched).toBe(3);
      expect(result.totalMoviesWatched).toBe(20);
      expect(result.seriesMinutesWatched).toBe(seriesMinutes);
      expect(result.moviesMinutesWatched).toBe(movieMinutes);
      expect(result.totalMinutesWatched).toBe(seriesMinutes + movieMinutes); // 415
    });
  });

  // ---------------------------------------------------------------------------
  // markSeasonWatched
  // ---------------------------------------------------------------------------

  describe('markSeasonWatched', () => {
    it('deve criar progresso apenas para episodios nao assistidos', async () => {
      const userId = 'user-1';
      const seasonId = 'season-1';

      mockPrisma.season.findUnique.mockResolvedValue({
        id: seasonId,
        episodes: [
          { id: 'ep-1' },
          { id: 'ep-2' },
          { id: 'ep-3' },
        ],
      });

      // ep-1 ja assistido
      mockPrisma.watchProgress.findMany.mockResolvedValue([
        { episodeId: 'ep-1' },
      ]);

      mockPrisma.watchProgress.createMany.mockResolvedValue({ count: 2 });

      const result = await service.markSeasonWatched(userId, seasonId);

      expect(result.markedCount).toBe(2);
      expect(mockPrisma.watchProgress.createMany).toHaveBeenCalledWith({
        data: expect.arrayContaining([
          { userId, episodeId: 'ep-2' },
          { userId, episodeId: 'ep-3' },
        ]),
      });
    });

    it('deve lancar NotFoundException se temporada nao existe', async () => {
      mockPrisma.season.findUnique.mockResolvedValue(null);

      await expect(
        service.markSeasonWatched('user-1', 'nonexistent'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
