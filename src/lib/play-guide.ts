import records from '../data/play-tests.json';
import translations from '../data/arabic-controls.json';
import { catalogs, familyReviews, sectionListings } from './catalog';
import type { Section } from './sections';
import { currentTest, type PlayGuide, type PlayTest } from './play';

const tests: Record<string, PlayTest> = records;
const arabicControls: Record<string, string> = translations;

function guideFor(section: Section): PlayGuide {
  return Object.fromEntries(catalogs[section].games.map(game => {
    const { slug } = game;
    const fingerprint = section === 'games' ? familyReviews[slug].fingerprint : sectionListings[slug].fingerprint;
    const test = currentTest(tests[slug], fingerprint);
    const raw = String(game.provider_metadata.controls ?? '').replaceAll('*', '').trim();
    const instructions = /^(none|n\/a)?$/i.test(raw) ? 'Follow the instructions inside the game.'
      : raw.split(/\r?\n/).slice(0, 2).join('\n').slice(0, 300);
    const arabic = section === 'games' ? arabicControls[slug] : sectionListings[slug].arabic;
    return [slug, { instructions, arabic, test }];
  }));
}
export const guides = { games: guideFor('games'), unrated: guideFor('unrated'), adults: guideFor('adults') };
export const playGuide = guides.games;
