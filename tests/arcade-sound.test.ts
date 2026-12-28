import test from 'node:test';
import assert from 'node:assert/strict';
import {
  arcadeSounds,
  isMuted,
  playSound,
  setMuted,
} from '../src/lib/arcade-sound';

test('every joystick control has its own arcade sound', () => {
  for (const name of [
    'click',
    'boost',
    'shieldOn',
    'shieldOff',
    'modeOn',
    'modeOff',
    'trigger',
    'fire',
  ])
    assert.ok(arcadeSounds.includes(name as never), name);
});

test('sounds are silent no-ops without browser audio, muted or not', () => {
  for (const muted of [false, true]) {
    setMuted(muted);
    assert.equal(isMuted(), muted);
    for (const name of arcadeSounds) assert.doesNotThrow(() => playSound(name));
  }
  setMuted(false);
});
