CREATE TABLE IF NOT EXISTS citizens (
  platform_user_id VARCHAR(32) PRIMARY KEY,
  citizen_id VARCHAR(14) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at BIGINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS citizen_requests (
  id VARCHAR(36) PRIMARY KEY,
  platform_user_id VARCHAR(32) NOT NULL,
  citizen_id VARCHAR(14) NOT NULL,
  service_code VARCHAR(40) NOT NULL,
  service_name VARCHAR(160) NOT NULL,
  details TEXT NOT NULL,
  status VARCHAR(32) NOT NULL,
  created_at BIGINT NOT NULL,
  INDEX citizen_requests_owner_created_idx (platform_user_id, created_at),
  CONSTRAINT citizen_requests_owner_fk FOREIGN KEY (platform_user_id) REFERENCES citizens(platform_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
