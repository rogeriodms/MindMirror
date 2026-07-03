import { MIGRATION_V1 } from '../schema';
import { MIGRATION_V2 } from './v2';
import { MIGRATION_V3 } from './v3';

export interface Migration {
  version: number;
  sql: string;
}

export const MIGRATIONS: Migration[] = [
  { version: 1, sql: MIGRATION_V1 },
  { version: 2, sql: MIGRATION_V2 },
  { version: 3, sql: MIGRATION_V3 },
];
