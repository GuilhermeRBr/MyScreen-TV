CREATE TABLE "episode_experiences" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "episodeId" TEXT NOT NULL,
    "rating" INTEGER,
    "watchPlatform" TEXT,
    "feelings" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "feelingsParticipated" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "episode_experiences_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "episode_experiences_userId_episodeId_key" ON "episode_experiences"("userId", "episodeId");
CREATE INDEX "episode_experiences_episodeId_idx" ON "episode_experiences"("episodeId");

ALTER TABLE "episode_experiences" ADD CONSTRAINT "episode_experiences_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "episode_experiences" ADD CONSTRAINT "episode_experiences_episodeId_fkey"
    FOREIGN KEY ("episodeId") REFERENCES "episodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
