<script lang="ts">
  import { onMount } from 'svelte';
  import RefreshCw from '@lucide/svelte/icons/refresh-cw';
  import type { LeaderboardEntry } from '../../lib/types';
  import { scoreSupport } from '../../lib/score-support';
  import type { Game } from '../../lib/types';
  let {
    gameSlug,
    scoreSource,
  }: { gameSlug: string; scoreSource: Game['score_source_type'] } = $props();
  const support = $derived(scoreSupport({ score_source_type: scoreSource }));
  let scores = $state<LeaderboardEntry[]>([]);
  let loading = $state(false),
    error = $state(''),
    demo = $state(false);
  let direction = $state('DESC');
  let controller: AbortController | undefined;
  async function refresh() {
    controller?.abort();
    controller = new AbortController();
    loading = true;
    error = '';
    try {
      const response = await fetch(
        `/api/scores/${encodeURIComponent(gameSlug)}`,
        { signal: controller.signal },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load scores.');
      scores = data.entries;
      demo = data.demo;
      direction = data.direction;
    } catch (e) {
      if (!(e instanceof Error && e.name === 'AbortError'))
        error = e instanceof Error ? e.message : 'Could not load scores.';
    } finally {
      loading = false;
    }
  }
  onMount(() => {
    void refresh();
    const listener = () => {
      void refresh();
    };
    window.addEventListener('joy:score-saved', listener);
    return () => {
      controller?.abort();
      window.removeEventListener('joy:score-saved', listener);
    };
  });
</script>

<aside class="panel" aria-label="Leaderboard">
  <div class="panel-head">
    <h2>{support.label}</h2>
    <button
      class="small-button"
      onclick={refresh}
      disabled={loading}
      aria-label="Refresh leaderboard"
    >
      <RefreshCw size={14} />
    </button>
  </div>
  <p class="notice">{support.description}</p>
  <p class="notice">
    {direction === 'ASC' ? 'Lowest score wins.' : 'Highest score wins.'} Your personal
    best counts.
  </p>
  {#if demo}<span class="tag">Local demo scores</span>{/if}
  <div aria-live="polite">
    {#if loading}<p class="notice">Loading scores…</p>{/if}{#if error}<p
        class="notice error"
        role="alert"
      >
        {error}
      </p>{/if}
  </div>
  <table class="leaderboard">
    <thead>
      <tr>
        <th scope="col">Rank</th><th scope="col">Player</th><th scope="col">
          Score
        </th>
      </tr>
    </thead><tbody>
      {#each scores as entry (entry.user_id)}<tr>
          <td>{entry.rank}</td><td>
            {entry.player_name}<span class="badge">
              {entry.is_verified ? '✓ Verified' : 'Casual / Unverified'}
            </span>
          </td><td>{entry.score.toLocaleString()}</td>
        </tr>{/each}
    </tbody>
  </table>
  {#if !loading && !error && scores.length === 0}<p class="notice">
      An open leaderboard. Who’s going first?
    </p>{/if}
</aside>
