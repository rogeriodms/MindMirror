export interface CrisisResource {
  id: string;
  labelKey: string;
  phone: string;
  telUri: string;
}

const RESOURCES: Record<string, CrisisResource[]> = {
  'pt-BR': [
    { id: 'cvv', labelKey: 'crisis.cvv', phone: '188', telUri: 'tel:188' },
    { id: 'samu', labelKey: 'crisis.samu', phone: '192', telUri: 'tel:192' },
  ],
  en: [
    { id: 'suicide', labelKey: 'crisis.suicide988', phone: '988', telUri: 'tel:988' },
    { id: 'emergency', labelKey: 'crisis.emergency', phone: '911', telUri: 'tel:911' },
  ],
  es: [
    { id: 'telefono', labelKey: 'crisis.telefonoAnar', phone: '900 525 100', telUri: 'tel:900525100' },
    { id: 'emergency', labelKey: 'crisis.emergency112', phone: '112', telUri: 'tel:112' },
  ],
};

export function getCrisisResources(locale: string): CrisisResource[] {
  const base = locale.startsWith('pt') ? 'pt-BR' : locale.startsWith('es') ? 'es' : 'en';
  return RESOURCES[base] ?? RESOURCES.en;
}

export function getPrimaryCrisisResource(locale: string): CrisisResource {
  return getCrisisResources(locale)[0];
}
