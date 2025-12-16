-- 관리자 콘텐츠 관리 테이블 생성

-- 1. admin_contents 테이블 (이미지 여러 개)
CREATE TABLE IF NOT EXISTS `admin_contents` (
  `id` CHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID',
  `user_id` CHAR(36) NOT NULL COMMENT '관리자 사용자 ID',
  `image_url` VARCHAR(500) NOT NULL COMMENT '이미지 URL',
  `display_order` INT NOT NULL DEFAULT 0 COMMENT '노출 순서',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  INDEX `idx_user_id` (`user_id`),
  INDEX `idx_display_order` (`user_id`, `display_order`),
  CONSTRAINT `fk_admin_contents_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='관리자 콘텐츠 이미지';

-- 2. admin_videos 테이블 (유튜브 링크 1개)
CREATE TABLE IF NOT EXISTS `admin_videos` (
  `id` CHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID',
  `user_id` CHAR(36) NOT NULL UNIQUE COMMENT '관리자 사용자 ID (1:1 관계)',
  `youtube_url` VARCHAR(500) NOT NULL COMMENT '유튜브 URL',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '생성일시',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '수정일시',
  INDEX `idx_user_id` (`user_id`),
  CONSTRAINT `fk_admin_videos_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='관리자 유튜브 영상';


