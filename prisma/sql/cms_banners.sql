-- CMS de banners/páginas (port do Repuestos Avenida). Ver docs/CMS_BANNERS.md.
-- Aditivo e idempotente: CREATE TABLE IF NOT EXISTS. Não usar `prisma db push` neste
-- projeto (o banco tem tabelas só-SQL fora do schema, ex.: cubagem_ref, b2b_produtos).
-- Aplicar local e em produção com:
--   npx prisma db execute --file prisma/sql/cms_banners.sql --schema prisma/schema.prisma

CREATE TABLE IF NOT EXISTS `banner_templates` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(191) NOT NULL,
  `key`        VARCHAR(191) NOT NULL,
  `config`     TEXT NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `banner_templates_key_key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `banners` (
  `id`                 INT NOT NULL AUTO_INCREMENT,
  `parent_banner_id`   INT NULL,
  `banner_template_id` INT NOT NULL,
  `internal_title`     VARCHAR(191) NOT NULL,
  `page`               VARCHAR(191) NOT NULL DEFAULT 'home',
  `pais`               VARCHAR(191) NOT NULL DEFAULT 'ambos',
  `position`           INT NOT NULL DEFAULT 0,
  `data`               TEXT NOT NULL,
  `status`             VARCHAR(191) NOT NULL DEFAULT 'draft',
  `published_at`       DATETIME(3) NULL,
  `created_at`         DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at`         DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `banners_banner_template_id_idx` (`banner_template_id`),
  KEY `banners_parent_banner_id_idx` (`parent_banner_id`),
  KEY `banners_page_position_idx` (`page`, `position`),
  CONSTRAINT `banners_banner_template_id_fkey` FOREIGN KEY (`banner_template_id`)
    REFERENCES `banner_templates` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `banners_parent_banner_id_fkey` FOREIGN KEY (`parent_banner_id`)
    REFERENCES `banners` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
