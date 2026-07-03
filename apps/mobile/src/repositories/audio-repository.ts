import type * as SQLite from 'expo-sqlite';
import { generateId } from '../utils/uuid';

export type TranscriptionStatus = 'pending' | 'done' | 'failed';

export interface AudioEntry {
  id: string;
  journalEntryId: string | null;
  filePath: string;
  durationSeconds: number;
  transcript: string | null;
  transcriptionStatus: TranscriptionStatus;
  createdAt: string;
}

interface AudioRow {
  id: string;
  journal_entry_id: string | null;
  file_path: string;
  duration_seconds: number;
  transcript: string | null;
  transcription_status: TranscriptionStatus;
  created_at: string;
}

function mapRow(row: AudioRow): AudioEntry {
  return {
    id: row.id,
    journalEntryId: row.journal_entry_id,
    filePath: row.file_path,
    durationSeconds: row.duration_seconds,
    transcript: row.transcript,
    transcriptionStatus: row.transcription_status,
    createdAt: row.created_at,
  };
}

export class AudioRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async create(filePath: string, durationSeconds: number): Promise<AudioEntry> {
    const id = generateId();
    const now = new Date().toISOString();
    await this.db.runAsync(
      `INSERT INTO audio_entries (id, journal_entry_id, file_path, duration_seconds, transcript, transcription_status, created_at)
       VALUES (?, NULL, ?, ?, NULL, 'pending', ?)`,
      [id, filePath, durationSeconds, now],
    );
    return {
      id,
      journalEntryId: null,
      filePath,
      durationSeconds,
      transcript: null,
      transcriptionStatus: 'pending',
      createdAt: now,
    };
  }

  async linkJournalEntry(audioId: string, journalEntryId: string): Promise<void> {
    await this.db.runAsync(
      'UPDATE audio_entries SET journal_entry_id = ? WHERE id = ?',
      [journalEntryId, audioId],
    );
  }

  async setTranscript(audioId: string, transcript: string, status: TranscriptionStatus = 'done'): Promise<void> {
    await this.db.runAsync(
      'UPDATE audio_entries SET transcript = ?, transcription_status = ? WHERE id = ?',
      [transcript, status, audioId],
    );
  }

  async getById(id: string): Promise<AudioEntry | null> {
    const row = await this.db.getFirstAsync<AudioRow>('SELECT * FROM audio_entries WHERE id = ?', [id]);
    return row ? mapRow(row) : null;
  }

  async listRecent(limit = 20): Promise<AudioEntry[]> {
    const rows = await this.db.getAllAsync<AudioRow>(
      'SELECT * FROM audio_entries ORDER BY created_at DESC LIMIT ?',
      [limit],
    );
    return rows.map(mapRow);
  }
}
