-- Marketplace: tabela de favoritos (coração para guardar anúncios).
-- Rodar UMA VEZ no banco de produção (Hostinger). Seguro: só cria se não existir.

CREATE TABLE IF NOT EXISTS `mkt_favorito` (
  `id`         INTEGER NOT NULL AUTO_INCREMENT,
  `user_id`    INTEGER NOT NULL,
  `anuncio_id` INTEGER NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `mkt_favorito_user_anuncio_key` (`user_id`, `anuncio_id`),
  INDEX `mkt_favorito_user_idx` (`user_id`),
  INDEX `mkt_favorito_anuncio_idx` (`anuncio_id`),
  PRIMARY KEY (`id`),
  CONSTRAINT `mkt_favorito_anuncio_fk` FOREIGN KEY (`anuncio_id`)
    REFERENCES `mkt_anuncio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
