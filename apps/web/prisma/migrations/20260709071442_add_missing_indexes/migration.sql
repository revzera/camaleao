-- CreateIndex
CREATE INDEX "Answer_playerId_idx" ON "Answer"("playerId");

-- CreateIndex
CREATE INDEX "Clue_playerId_idx" ON "Clue"("playerId");

-- CreateIndex
CREATE INDEX "FlaggedContent_playerId_idx" ON "FlaggedContent"("playerId");

-- CreateIndex
CREATE INDEX "PlayerNote_playerId_idx" ON "PlayerNote"("playerId");

-- CreateIndex
CREATE INDEX "Vote_targetId_idx" ON "Vote"("targetId");
