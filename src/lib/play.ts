import { searchGames } from './directory';
import type { DiscoveryGame } from './discovery';

export const inputs = ['keyboard', 'mouse', 'touch', 'gamepad'] as const;
export type Input = typeof inputs[number];

export type PlayTest = {
  fingerprint: string;
  testedOn: string;
  // Missing = untested. Reserve false for an observed failure.
  inputs: Partial<Record<Input, boolean>>;
  firstRoundSeconds?: number;
  // Name the provider mode when the timing is specific to that mode.
  firstRoundMode?: string;
};
export type PlayInfo = {
  instructions: string;
  arabic?: string;
  test?: Omit<PlayTest, 'fingerprint'>;
};
export type PlayGuide = Record<string, PlayInfo>;

export function currentTest(record: PlayTest | undefined, fingerprint: string): PlayInfo['test'] {
  if (!record || record.fingerprint !== fingerprint) return;
  const { testedOn, inputs: tested, firstRoundSeconds, firstRoundMode } = record;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(testedOn) ||
      !Number.isFinite(Date.parse(testedOn)) ||
      new Date(testedOn).toISOString().slice(0, 10) !== testedOn ||
      !Object.entries(tested).every(([key, value]) => inputs.some(input => input === key) && typeof value === 'boolean') ||
      (firstRoundMode !== undefined && (!firstRoundSeconds || typeof firstRoundMode !== 'string' || !firstRoundMode.trim())) ||
      (firstRoundSeconds !== undefined && (!Number.isInteger(firstRoundSeconds) || firstRoundSeconds < 1))) {
    throw new Error('Invalid play test');
  }
  return { testedOn, inputs: tested, firstRoundSeconds, firstRoundMode };
}

export function matchesForPlay(games: readonly DiscoveryGame[], guide: PlayGuide,
  query: string, genre: string | undefined, input: string, quick: boolean) {
  return searchGames(games, query, genre).filter(game => {
    const test = guide[game.slug]?.test;
    if (input && !inputs.some(key => key === input && test?.inputs[key] === true)) return false;
    return !quick || (!!test?.firstRoundSeconds && test.firstRoundSeconds <= 120 &&
      Object.values(test.inputs).includes(true));
  });
}

export function suggest(matches: readonly DiscoveryGame[], previous?: string) {
  const pool = matches.length > 1 ? matches.filter(game => game.slug !== previous) : matches;
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : undefined;
}
