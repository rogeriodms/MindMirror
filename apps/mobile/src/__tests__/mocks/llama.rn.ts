export async function initLlama() {
  return {
    completion: async () => ({ text: '{}' }),
    embedding: async () => ({ embedding: [0.1, 0.2, 0.3] }),
    release: async () => {},
  };
}
