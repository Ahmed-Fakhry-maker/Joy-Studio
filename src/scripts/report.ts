import { message } from './language';

const report = document.querySelector<HTMLElement>('#game-report')!;
const issue = report.querySelector<HTMLSelectElement>('#issue')!;
const summary = report.querySelector<HTMLTextAreaElement>('#report-summary')!;
const status = report.querySelector<HTMLElement>('#report-status')!;
const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');

if (canonical && report.dataset.title) {
  const title = report.dataset.title;
  const url = new URL(canonical.href);
  report.hidden = false;
  function preview() {
    // Only public, build-time fields. Never include the address bar or any
    // browser data, and never submit the report to a third party.
    summary.value = [title, url.origin + url.pathname, issue.selectedOptions[0]!.textContent].join('\n');
    message(status, '');
  }
  preview();
  issue.addEventListener('change', preview);
  document.addEventListener('joy:language', preview);
  report.querySelector('#copy-report')!.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(summary.value);
      message(status, 'Summary copied.');
    } catch {
      summary.focus();
      summary.select();
      message(status, 'Copy the selected text manually.');
    }
  });
}
