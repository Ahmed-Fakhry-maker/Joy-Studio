<script lang="ts">
  import { onMount } from 'svelte';
  import { supabaseBrowser } from '../../lib/supabase';
  let { gameSlug, iframeId }: { gameSlug: string; iframeId: string } = $props();
  let messages = $state<
    { id: number; time: string; origin: string; payload: string }[]
  >([]);
  let sequence = 0;
  let status = $state(''),
    busy = $state(false);
  onMount(() => {
    const listener = (event: MessageEvent) => {
      const frame = document.getElementById(
        iframeId,
      ) as HTMLIFrameElement | null;
      if (!frame || event.source !== frame.contentWindow) return;
      let payload: string;
      try {
        payload = JSON.stringify(event.data, null, 2) ?? String(event.data);
      } catch {
        payload = '[Payload cannot be serialized]';
      }
      messages = [
        {
          id: sequence++,
          time: new Date().toISOString(),
          origin: event.origin,
          payload: payload.slice(0, 12000),
        },
        ...messages,
      ].slice(0, 100);
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  });
  async function simulate() {
    busy = true;
    status = '';
    try {
      const session = await supabaseBrowser()?.auth.getSession();
      const token = session?.data.session?.access_token;
      const response = await fetch(
        `/api/scores/${encodeURIComponent(gameSlug)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            player_name: 'Lab player',
            score: Math.floor(Math.random() * 10000),
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Score request failed.');
      status = data.message || 'Simulated score saved as unverified.';
      window.dispatchEvent(new Event('joy:score-saved'));
    } catch (e) {
      status = e instanceof Error ? e.message : 'Score request failed.';
    } finally {
      busy = false;
    }
  }
</script>

<details class="panel debugger" open>
  <summary>Iframe message lab · {messages.length} events</summary>
  <p class="notice">
    Development only. Messages are observations, not trusted scores. Listening
    only to the game frame; newest events appear first.
  </p>
  <div class="debug-controls">
    <button onclick={simulate} disabled={busy}>
      {busy ? 'Sending…' : 'Simulate Score Event'}
    </button><button class="small-button" onclick={() => (messages = [])}>
      Clear events
    </button><span class="notice" role="status">{status}</span>
  </div>
  <div class="events" aria-label="Iframe message log">
    {#each messages as message (message.id)}<article class="event">
        <small>{message.time} / {message.origin}</small>
        <pre>{message.payload}</pre>
      </article>{/each}{#if !messages.length}<p class="notice">
        Waiting for the game to send a message. In the local fixture, click the
        star.
      </p>{/if}
  </div>
</details>
