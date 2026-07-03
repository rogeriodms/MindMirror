import { OnDeviceLocalAiProvider } from './on-device-provider';
import type { LocalAiProvider } from './local-ai-provider';

/** Single AI entry point: reflective analysis always on; native LLM when available. */
export class MindMirrorAiProvider extends OnDeviceLocalAiProvider implements LocalAiProvider {}

export function createMindMirrorAiProvider(): LocalAiProvider {
  return new MindMirrorAiProvider();
}
