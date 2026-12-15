import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PatchSchema, isPlaceholderSha256 } from '../src/schemas/patch';

const PATCHES_DIR = resolve(process.cwd(), 'content', 'patches');

describe('PatchSchema validation', () => {
  it('validates every real JSON file inside content/patches/', async () => {
    const files = (await readdir(PATCHES_DIR)).filter((f) => f.endsWith('.json'));
    expect(files.length).toBeGreaterThanOrEqual(2);

    const slugs = new Set<string>();

    for (const file of files) {
      const raw = await readFile(join(PATCHES_DIR, file), 'utf8');
      const data = JSON.parse(raw);
      const parsed = PatchSchema.safeParse(data);

      expect(parsed.success, `${file} şema hatası: ${JSON.stringify(parsed.error?.format())}`).toBe(true);
      if (parsed.success) {
        expect(`${parsed.data.slug}.json`).toBe(file);
        expect(slugs.has(parsed.data.slug)).toBe(false);
        slugs.add(parsed.data.slug);
      }
    }

    expect(slugs.has('cities-skylines-2')).toBe(true);
    expect(slugs.has('tropico-5')).toBe(true);
  });

  it('rejects invalid platforms, completionPercent > 100, and malformed sha256', () => {
    const invalid = {
      slug: 'Invalid Slug!',
      title: '',
      description: 'Kısa',
      coverImage: 'http://insecure.example.com/a.jpg',
      genres: [],
      platforms: ['Origin'],
      patchVersion: 'v1.0',
      gameVersion: '1.0',
      translationType: 'Otomatik',
      status: 'Bilinmiyor',
      completionPercent: 150,
      fileSizeMb: -2,
      downloadUrl: 'not-a-url',
      sha256: '12345',
      virusTotalUrl: 'not-a-url',
      translators: [],
      installSteps: [],
      changelog: [],
      updatedAt: '15-12-2026',
    };

    const result = PatchSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('distinguishes real 64-char SHA-256 from placeholder markers', () => {
    expect(isPlaceholderSha256('PLACEHOLDER_SHA256_TROPICO_5')).toBe(true);
    expect(
      isPlaceholderSha256('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855')
    ).toBe(false);
  });
});
