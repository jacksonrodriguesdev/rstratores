-- Marketplace: resposta a avaliações + bloqueio de usuário + pedido de verificação do selo.
-- Rodar UMA VEZ no banco de produção (Hostinger). Seguro: só cria o que falta.

-- 1) Coluna resposta em mkt_avaliacao (resposta do dono da loja)
SET @col := (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mkt_avaliacao' AND COLUMN_NAME = 'resposta');
SET @sql := IF(@col = 0,
  'ALTER TABLE mkt_avaliacao ADD COLUMN resposta VARCHAR(500) NULL AFTER comentario',
  'SELECT "resposta ja existe" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

-- 2) Usuários bloqueados
CREATE TABLE IF NOT EXISTS `mkt_bloqueio` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `user_id` INTEGER NOT NULL,
  `motivo` VARCHAR(200) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `mkt_bloqueio_user_key` (`user_id`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 3) Pedidos de verificação do selo
CREATE TABLE IF NOT EXISTS `mkt_verificacao` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `empresa_id` INTEGER NOT NULL,
  `documento` VARCHAR(120) NULL,
  `nombre` VARCHAR(160) NULL,
  `status` VARCHAR(12) NOT NULL DEFAULT 'PENDIENTE',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `mkt_verificacao_empresa_key` (`empresa_id`),
  INDEX `mkt_verificacao_status_idx` (`status`),
  PRIMARY KEY (`id`),
  CONSTRAINT `mkt_verificacao_empresa_fk` FOREIGN KEY (`empresa_id`)
    REFERENCES `mkt_empresa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
