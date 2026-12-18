// Never include the search box, query string, URL fragment, link text or iframe contents.
export function publicPage(value) {
  const url = new URL(value);
  return url.origin + url.pathname;
}

export function analyticsEnabled(id, origin, consent, privacySignal) {
  return /^G-[A-Z0-9]{6,20}$/.test(id) && origin === 'https://ppeck.me'
    && consent === 'yes' && !privacySignal;
}

export function portfolioAction(href, download) {
  if (href?.startsWith('/assets/resume.pdf')) return download ? 'resume_download' : 'resume_open';
  if (href?.startsWith('mailto:')) return 'contact_email';
  if (href?.startsWith('https://www.linkedin.com/')) return 'contact_linkedin';
}

export function sectionName(view, hash) {
  if (/^(project-|example-|startup$|desktop$)/.test(hash)) return;
  return ['summary', 'history', 'projects', 'documents', 'notes', 'contact'].includes(view) ? view : undefined;
}
