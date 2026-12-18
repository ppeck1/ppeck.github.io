export interface DemoRoute { slug: string; url: string; remote: boolean }
export function demoName(slug: string): string | undefined;
export function demoRoute(href?: string | null): DemoRoute | null;
export function directoryDemo(href?: string | null): string | undefined;
