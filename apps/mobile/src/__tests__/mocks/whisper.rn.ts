export async function initWhisper() {
  return {
    transcribe: async () => ({ result: 'mock transcript' }),
  };
}
