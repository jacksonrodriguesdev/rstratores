-- Marketplace: coluna `notificar` em mkt_seguidor (sininho de notificações).
-- Rodar UMA VEZ no banco de produção (Hostinger) antes/junto do deploy.
-- Seguro: só adiciona se ainda não existir.

SET @col := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'mkt_seguidor'
    AND COLUMN_NAME = 'notificar'
);
SET @sql := IF(@col = 0,
  'ALTER TABLE mkt_seguidor ADD COLUMN notificar TINYINT(1) NOT NULL DEFAULT 1 AFTER user_id',
  'SELECT "coluna notificar ja existe" AS info'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
