import { MIGRATION_V1 } from '../schema';
import { MIGRATION_V2 } from './v2';
import { MIGRATION_V3 } from './v3';
import { MIGRATION_V4 } from './v4';
import { MIGRATION_V5 } from './v5';

export interface Migration {
  version: number;
  sql: string;
}

export const MIGRATIONS: Migration[] = [
  { version: 1, sql: MIGRATION_V1 },
  { version: 2, sql: MIGRATION_V2 },
  { version: 3, sql: MIGRATION_V3 },
  { version: 4, sql: MIGRATION_V4 },
  { version: 5, sql: MIGRATION_V5 },
];
