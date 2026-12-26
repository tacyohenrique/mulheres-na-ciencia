// Optional decorative audio; navigation works when audio is unavailable.
let context: AudioContext | undefined;
export const soundManager = {
  playWarp() {
    try {
      const Audio =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Audio) return;
      context ??= new Audio();
      if (context.state === "suspended") void context.resume().catch(() => {});
      const now = context.currentTime;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.connect(gain);
      gain.connect(context.destination);
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.3);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      /* Browsers may disable sound; the page stays usable. */
    }
  },
};
