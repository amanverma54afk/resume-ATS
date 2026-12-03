// These are text-extraction checks, not a guarantee for any employer's ATS.
export function checkReadiness(text) {
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const heading = pattern => lines.some(line => line.length <= 100 && pattern.test(line.replace(/[:|]+$/, '').trim()));
  const checks = [
    { label: 'Readable text', passed: text.trim().length >= 80, note: 'The file contains selectable or pasted text.' },
    { label: 'Contact information', passed: /\b[^\s@]+@[^\s@]+\.[^\s@]+\b/.test(text), note: 'An email address was detected.' },
    { label: 'Education section', passed: heading(/^(education|academic (background|qualifications?))$/i), note: 'A recognizable education heading was detected.' },
    { label: 'Skills section', passed: heading(/^(technical skills|skills|core skills|key skills)$/i), note: 'A recognizable skills heading was detected.' },
    { label: 'Experience or projects section', passed: heading(/^(experience|work experience|professional experience|employment|projects|personal projects|academic projects)$/i), note: 'A recognizable experience or projects heading was detected.' }
  ];
  return { checks, limitation: 'Checks extracted text and common headings only. It cannot guarantee how any ATS reads visual layout, tables, columns, images or links.' };
}
