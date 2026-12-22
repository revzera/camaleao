-- Campo novo e opcional: quem já existe continua como está. O IF NOT EXISTS
-- deixa rodar de novo sem erro se a coluna já tiver sido criada pelo painel.
ALTER TABLE "Player" ADD COLUMN IF NOT EXISTS "face" TEXT;
