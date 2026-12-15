import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildPatchTemplate, computeFileMeta, slugifyTurkish } from '../scripts/lib/hash-file.mjs';
import { PatchSchema } from '../src/schemas/patch';

describe('CLI hash & template generator', () => {
  it('converts Turkish game titles to clean ASCII slugs', () => {
    expect(slugifyTurkish('Cities: Skylines II')).toBe('cities-skylines-ii');
    expect(slugifyTurkish('Mount & Blade II: Bannerlord — Çağ')).toBe('mount-blade-ii-bannerlord-cag');
    expect(slugifyTurkish('Işığın Ötesi: Şafak')).toBe('isigin-otesi-safak');
  });

  it('computes exact SHA-256 hash and file size from a zip archive', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'temizyama-test-'));
    try {
      const sampleFile = join(dir, 'test-patch.zip');
      const payload = Buffer.from('TemizYama sample localization payload 2026', 'utf8');
      await writeFile(sampleFile, payload);

      const expectedHash = createHash('sha256').update(payload).digest('hex');
      const meta = await computeFileMeta(sampleFile);

      expect(meta.fileName).toBe('test-patch.zip');
      expect(meta.sizeBytes).toBe(payload.length);
      expect(meta.fileSizeMb).toBeGreaterThan(0);
      expect(meta.sha256).toBe(expectedHash);

      const generated = buildPatchTemplate({
        title: 'Manor Lords',
        platforms: ['Steam', 'GamePass'],
        genres: ['Strateji', 'Simülasyon'],
        fileName: meta.fileName,
        fileSizeMb: meta.fileSizeMb,
        sha256: meta.sha256,
      });

      const validation = PatchSchema.safeParse(generated);
      expect(validation.success).toBe(true);
      expect(generated.virusTotalUrl).toBe(`https://www.virustotal.com/gui/file/${expectedHash}`);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
