import type { Migration } from './index';

export const MIGRATION_V4 = `
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('theme_mode', '"system"');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('ads_enabled', 'true');
INSERT OR IGNORE INTO user_settings (key, value) VALUES ('ads_personalized', 'false');
`;

export const migrationV4: Migration = {
  version: 4,
  sql: MIGRATION_V4,
};
