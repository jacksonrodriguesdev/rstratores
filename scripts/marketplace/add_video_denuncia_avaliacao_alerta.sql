-- Marketplace: vídeo no anúncio + denúncias + avaliações + alertas de busca.
-- Rodar UMA VEZ no banco de produção (Hostinger). Seguro: só cria o que falta.

-- 1) Coluna video_url em mkt_anuncio (link do YouTube)
SET @col := (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'mkt_anuncio' AND COLUMN_NAME = 'video_url');
SET @sql := IF(@col = 0,
  'ALTER TABLE mkt_anuncio ADD COLUMN video_url VARCHAR(300) NULL AFTER cidade',
  'SELECT "video_url ja existe" AS info');
PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;

-- 2) Denúncias
CREATE TABLE IF NOT EXISTS `mkt_denuncia` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `anuncio_id` INTEGER NOT NULL,
  `user_id` INTEGER NULL,
  `motivo` VARCHAR(40) NOT NULL,
  `texto` VARCHAR(500) NULL,
  `status` VARCHAR(12) NOT NULL DEFAULT 'PENDIENTE',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `mkt_denuncia_status_idx` (`status`, `created_at`),
  INDEX `mkt_denuncia_anuncio_idx` (`anuncio_id`),
  PRIMARY KEY (`id`),
  CONSTRAINT `mkt_denuncia_anuncio_fk` FOREIGN KEY (`anuncio_id`)
    REFERENCES `mkt_anuncio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 3) Avaliações (estrelas)
CREATE TABLE IF NOT EXISTS `mkt_avaliacao` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `empresa_id` INTEGER NOT NULL,
  `user_id` INTEGER NOT NULL,
  `estrelas` INTEGER NOT NULL,
  `comentario` VARCHAR(500) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `mkt_avaliacao_empresa_user_key` (`empresa_id`, `user_id`),
  INDEX `mkt_avaliacao_empresa_idx` (`empresa_id`),
  PRIMARY KEY (`id`),
  CONSTRAINT `mkt_avaliacao_empresa_fk` FOREIGN KEY (`empresa_id`)
    REFERENCES `mkt_empresa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 4) Alertas de busca
CREATE TABLE IF NOT EXISTS `mkt_alerta` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `user_id` INTEGER NOT NULL,
  `tipo` VARCHAR(30) NULL,
  `marca` VARCHAR(60) NULL,
  `departamento` VARCHAR(40) NULL,
  `preco_max` INTEGER NULL,
  `q` VARCHAR(120) NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `mkt_alerta_user_idx` (`user_id`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
