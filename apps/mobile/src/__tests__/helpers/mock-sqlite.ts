/**
 * In-memory SQLite mock for Vitest repository tests.
 */
export interface MockRow {
  [key: string]: unknown;
}

export class MockSqliteDatabase {
  private tables = new Map<string, MockRow[]>();

  async execAsync(sql: string): Promise<void> {
    const trimmed = sql.trim().toUpperCase();
    if (trimmed === 'BEGIN' || trimmed === 'COMMIT' || trimmed === 'ROLLBACK') return;

    const createMatch = sql.match(/CREATE TABLE IF NOT EXISTS (\w+)/i);
    if (createMatch) {
      const name = createMatch[1];
      if (!this.tables.has(name)) this.tables.set(name, []);
      return;
    }

    const createVirtual = sql.match(/CREATE VIRTUAL TABLE IF NOT EXISTS (\w+)/i);
    if (createVirtual) {
      const name = createVirtual[1];
      if (!this.tables.has(name)) this.tables.set(name, []);
    }
  }

  async runAsync(sql: string, params: unknown[] = []): Promise<void> {
    const upper = sql.toUpperCase();
    const insert = sql.match(/INSERT (?:OR IGNORE |OR REPLACE )?INTO (\w+)/i);
    if (insert) {
      const table = insert[1];
      const rows = this.tables.get(table) ?? [];
      const cols = this.parseColumns(sql);
      const values = this.parseValues(sql, params);
      const row: MockRow = {};
      cols.forEach((col, i) => {
        row[col] = values[i];
      });
      if (upper.includes('OR REPLACE')) {
        const pkCol = cols[0];
        const pkVal = row[pkCol];
        const filtered = rows.filter((r) => r[pkCol] !== pkVal);
        filtered.push(row);
        this.tables.set(table, filtered);
        return;
      }
      if (sql.toUpperCase().includes('OR IGNORE')) {
        const pk = row.id ?? row.key;
        if (pk && rows.some((r) => (r.id ?? r.key) === pk)) return;
      }
      rows.push(row);
      this.tables.set(table, rows);
      return;
    }

    const update = sql.match(/UPDATE (\w+) SET/i);
    if (update) {
      const table = update[1];
      const rows = this.tables.get(table) ?? [];
      const setCols = sql.match(/SET (.+?) WHERE/i)?.[1];
      const whereCol = sql.match(/WHERE (\w+) = \?/i)?.[1];
      if (!setCols || !whereCol) return;
      const setParts = setCols.split(',').map((s) => s.trim().split('=')[0].trim());
      const whereVal = params[params.length - 1];
      for (const row of rows) {
        if (row[whereCol] === whereVal) {
          setParts.forEach((col, i) => {
            row[col] = params[i];
          });
        }
      }
      return;
    }

    const del = sql.match(/DELETE FROM (\w+)/i);
    if (del) {
      const table = del[1];
      if (sql.includes('WHERE')) {
        const whereCol = sql.match(/WHERE (\w+) = \?/i)?.[1];
        const val = params[0];
        const rows = (this.tables.get(table) ?? []).filter((r) => r[whereCol!] !== val);
        this.tables.set(table, rows);
      } else {
        this.tables.set(table, []);
      }
    }
  }

  async getFirstAsync<T>(sql: string, params: unknown[] = []): Promise<T | null> {
    const rows = await this.getAllAsync<T>(sql, params);
    return rows[0] ?? null;
  }

  async getAllAsync<T>(sql: string, params: unknown[] = []): Promise<T[]> {
    const from = sql.match(/FROM (\w+)/i)?.[1];
    if (!from) return [];

    let rows = [...(this.tables.get(from) ?? [])];

    if (sql.includes('WHERE')) {
      const whereMatch = sql.match(/WHERE (.+?)(?: ORDER| LIMIT|$)/i);
      if (whereMatch) {
        const clause = whereMatch[1];
        const conditions = clause.split(/\s+AND\s+/i);
        let paramIdx = 0;
        for (const cond of conditions) {
          const eq = cond.match(/(\w+)\s*=\s*\?/);
          if (eq) {
            const col = eq[1];
            rows = rows.filter((r) => r[col] === params[paramIdx]);
            paramIdx++;
          }
          if (cond.includes('>=') && cond.includes('<=')) {
            const dateCol = cond.match(/(\w+)\s*>=/)?.[1];
            if (dateCol && params.length >= paramIdx + 2) {
              rows = rows.filter((r) => {
                const d = String(r[dateCol]);
                return d >= String(params[paramIdx]) && d <= String(params[paramIdx + 1]);
              });
              paramIdx += 2;
            }
          }
        }
      }
    }

    if (sql.includes('LIKE')) {
      const term = String(params[0]).replace(/%/g, '');
      rows = rows.filter((r) => String(r.body ?? '').includes(term));
    }

    if (sql.includes('ORDER BY')) {
      const desc = sql.includes('DESC');
      const orderCol = sql.match(/ORDER BY (\w+)/i)?.[1];
      if (orderCol) {
        rows.sort((a, b) => {
          const av = String(a[orderCol]);
          const bv = String(b[orderCol]);
          return desc ? bv.localeCompare(av) : av.localeCompare(bv);
        });
      }
    }

    if (sql.includes('LIMIT')) {
      const limit = Number(params[params.length - 1]);
      if (!Number.isNaN(limit)) rows = rows.slice(0, limit);
    }

    return rows as T[];
  }

  private parseColumns(sql: string): string[] {
    const match = sql.match(/\(([^)]+)\)\s*VALUES/i);
    if (!match) return [];
    return match[1].split(',').map((c) => c.trim());
  }

  private parseInlineValues(sql: string): unknown[] {
    const match = sql.match(/VALUES\s*\((.+)\)\s*$/i);
    if (!match) return [];
    return match[1].split(',').map((v) => {
      const trimmed = v.trim();
      if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
        return trimmed.slice(1, -1);
      }
      const num = Number(trimmed);
      return Number.isNaN(num) ? trimmed : num;
    });
  }

  private parseValues(sql: string, params: unknown[]): unknown[] {
    const match = sql.match(/VALUES\s*\((.+)\)\s*$/i);
    if (!match) return params;
    let paramIndex = 0;
    return match[1].split(',').map((raw) => {
      const trimmed = raw.trim();
      if (trimmed === '?') {
        const value = params[paramIndex];
        paramIndex++;
        return value;
      }
      if (trimmed.toUpperCase() === 'NULL') return null;
      if (trimmed.startsWith("'") && trimmed.endsWith("'")) return trimmed.slice(1, -1);
      const num = Number(trimmed);
      return Number.isNaN(num) ? trimmed : num;
    });
  }

  seed(table: string, rows: MockRow[]): void {
    this.tables.set(table, rows);
  }
}

export async function createTestDatabase(): Promise<MockSqliteDatabase> {
  const db = new MockSqliteDatabase();
  const { MIGRATIONS } = await import('../../db/migrations/index');
  for (const m of MIGRATIONS) {
    const statements = m.sql.split(';').map((s) => s.trim()).filter(Boolean);
    for (const stmt of statements) {
      if (stmt.toUpperCase().startsWith('INSERT')) {
        await db.runAsync(stmt);
      } else {
        await db.execAsync(stmt);
      }
    }
    await db.runAsync(
      "INSERT INTO schema_meta (version, applied_at) VALUES (?, ?)",
      [m.version, new Date().toISOString()],
    );
  }
  return db;
}
