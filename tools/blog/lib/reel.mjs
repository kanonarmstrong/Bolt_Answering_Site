/* AFMBP-2735 (owner: "2/ yes", then "1/ blog2social 2/ default 3/ yes, go"): a post whose featured image is an animated
   GIF also gets a Reel-ready video at /blog/<slug>/reel.mp4, to post to Instagram (which takes no GIFs) and Facebook as
   a video. It keeps the GIF's own shape (the owner's pick). H.264 with a silent AAC track, 30 fps, an even size 720 to
   1080 px wide, the moov box first (faststart), and whole loops of the GIF lasting at least 6 seconds (Instagram's
   minimum is 3). Made with ffmpeg. GitHub's runner has none, so the Blog workflow installs it only when a build reports
   that a new GIF needs a video. A note next to the post's images records which GIF the video was made from, so later
   builds keep the video without ffmpeg. */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

export const REEL_MIN_MS = 6000;
export const REEL_MAX_MS = 60000;
export const REEL_FPS = 30;
export const REEL_MIN_WIDTH = 720;
export const REEL_MAX_WIDTH = 1080;

export const reelPath = (slug) => `blog/${slug}/reel.mp4`;
export const reelNote = (hash) => `${hash}-reel.txt`;

/** A GIF frame's delay as browsers play it: 0 to 10 ms shows as 100 ms. */
const frameMs = (d) => (d > 10 ? d : 100);

/** The video for a GIF: whole loops lasting at least REEL_MIN_MS (cut at REEL_MAX_MS), and the GIF's width brought
 *  into 720 to 1080 px, even (the height follows, also even). */
export function reelPlan({ width, pages = 1, delay = [] }) {
  const loopMs = Array.from({ length: pages || 1 }, (_, i) => frameMs(delay[i] ?? 100)).reduce((a, b) => a + b, 0);
  const durationMs = Math.min(Math.max(1, Math.ceil(REEL_MIN_MS / loopMs)) * loopMs, REEL_MAX_MS);
  const w = Math.min(Math.max(width, REEL_MIN_WIDTH), REEL_MAX_WIDTH);
  return { loopMs, loops: Math.ceil(durationMs / loopMs), durationMs, width: w - (w % 2) };
}

export function ffmpegArgs(input, output, plan) {
  return ['-y', '-hide_banner', '-loglevel', 'error',
    '-stream_loop', String(plan.loops - 1), '-i', input,
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-filter_complex', `[0:v]fps=${REEL_FPS},scale=${plan.width}:-2:flags=lanczos,format=yuv420p[v]`,
    '-map', '[v]', '-map', '1:a', '-t', (plan.durationMs / 1000).toFixed(3),
    '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-preset', 'medium', '-crf', '20',
    '-maxrate', '8M', '-bufsize', '16M', '-g', String(REEL_FPS * 2),
    '-c:a', 'aac', '-b:a', '128k', '-ar', '48000',
    '-movflags', '+faststart', output];
}

export const hasFfmpeg = (bin) => spawnSync(bin, ['-version'], { stdio: 'ignore' }).status === 0;

/**
 * Makes, or keeps, a post's reel. buf = the GIF's bytes; hash = processImage's content hash, which names the note.
 * Returns { status: 'kept' | 'made' | 'no-ffmpeg' | 'failed', rel, note, error? }.
 */
export async function makeReel({ buf, hash, slug, repoRoot, ffmpeg = 'ffmpeg' }) {
  const rel = reelPath(slug);
  const out = join(repoRoot, rel);
  const note = reelNote(hash);
  const notePath = join(repoRoot, 'blog', 'img', slug, note);
  if (existsSync(notePath) && existsSync(out)) return { status: 'kept', rel, note };
  if (!hasFfmpeg(ffmpeg)) return { status: 'no-ffmpeg', rel, note };
  const plan = reelPlan(await sharp(buf, { animated: true }).metadata());
  const tmp = mkdtempSync(join(tmpdir(), 'bolt-reel-'));
  try {
    const gif = join(tmp, 'in.gif');
    writeFileSync(gif, buf);
    mkdirSync(join(repoRoot, 'blog', slug), { recursive: true });
    const r = spawnSync(ffmpeg, ffmpegArgs(gif, out, plan), { encoding: 'utf8', timeout: 300000 });
    if (r.status !== 0 || !existsSync(out) || statSync(out).size === 0) {
      rmSync(out, { force: true });
      const why = (r.stderr || r.error?.message || `exit ${r.status}`).trim().split('\n').slice(-1)[0];
      return { status: 'failed', rel, note, error: why };
    }
    mkdirSync(join(repoRoot, 'blog', 'img', slug), { recursive: true });
    writeFileSync(notePath, `blog/${slug}/reel.mp4 was made from this post's featured GIF (AFMBP-2735): ${(plan.durationMs / 1000).toFixed(2)} s, ${plan.width} px wide.\n`);
    return { status: 'made', rel, note };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
