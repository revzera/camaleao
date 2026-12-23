-- Memória do que cada aparelho já viu, pra não repetir conteúdo entre salas.
-- Duas tabelas novas: nada do que existe muda.
CREATE TABLE IF NOT EXISTS "PlayerDevice" (
    "playerId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,

    CONSTRAINT "PlayerDevice_pkey" PRIMARY KEY ("playerId"),
    CONSTRAINT "PlayerDevice_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "SeenContent" (
    "deviceId" TEXT NOT NULL,
    "modeId" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "timesSeen" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "SeenContent_pkey" PRIMARY KEY ("deviceId", "modeId", "contentId")
);
