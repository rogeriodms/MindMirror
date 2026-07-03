let llamaAvailable: boolean | null = null;
let whisperAvailable: boolean | null = null;

export async function isLlamaNativeAvailable(): Promise<boolean> {
  if (llamaAvailable !== null) return llamaAvailable;
  try {
    await import('llama.rn');
    llamaAvailable = true;
  } catch {
    llamaAvailable = false;
  }
  return llamaAvailable;
}

export async function isWhisperNativeAvailable(): Promise<boolean> {
  if (whisperAvailable !== null) return whisperAvailable;
  try {
    await import('whisper.rn');
    whisperAvailable = true;
  } catch {
    whisperAvailable = false;
  }
  return whisperAvailable;
}
