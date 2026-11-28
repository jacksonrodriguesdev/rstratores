-- Marketplace: adiciona a coluna `cidade` aos anúncios (cidade + departamento no endereço).
-- Rodar UMA VEZ no banco de produção (Hostinger) antes/junto do deploy.
-- Seguro: só adiciona a coluna se ainda não existir.

SET @col := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'mkt_anuncio'
    AND COLUMN_NAME = 'cidade'
);
SET @sql := IF(@col = 0,
  'ALTER TABLE mkt_anuncio ADD COLUMN cidade VARCHAR(120) NULL AFTER departamento',
  'SELECT "coluna cidade ja existe" AS info'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
