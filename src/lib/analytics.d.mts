export function publicPage(value: string): string;
export function analyticsEnabled(id: string, origin: string, consent: string | null, privacySignal: boolean): boolean;
export function portfolioAction(href: string | null, download: boolean): string | undefined;
export function sectionName(view: string, hash: string): string | undefined;
