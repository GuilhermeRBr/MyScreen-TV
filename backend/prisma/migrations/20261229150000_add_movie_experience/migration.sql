CREATE TABLE "movie_experiences" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "movieId" TEXT NOT NULL,
    "rating" INTEGER,
    "watchPlatform" TEXT,
    "feelings" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "feelingsParticipated" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "movie_experiences_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "movie_experiences_userId_movieId_key" ON "movie_experiences"("userId", "movieId");
CREATE INDEX "movie_experiences_movieId_idx" ON "movie_experiences"("movieId");
ALTER TABLE "movie_experiences" ADD CONSTRAINT "movie_experiences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "movie_experiences" ADD CONSTRAINT "movie_experiences_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "movies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
