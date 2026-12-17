import { describe, expect, it } from 'vitest';
import { buildAgentInstallPrompt } from '../src/lib/agent-prompt';
import type { Patch } from '../src/schemas/patch';

const SAMPLE_PATCH: Patch = {
  slug: 'tropico-5',
  title: 'Tropico 5',
  description: 'Tropico 5 için doğrudan kurulabilir Türkçe yama.',
  coverImage: '/images/patches/tropico-5.jpg',
  genres: ['Strateji'],
  platforms: ['Steam', 'Epic'],
  patchVersion: 'v1.0.0',
  gameVersion: '1.10',
  status: 'Tamamlandı',
  completionPercent: 100,
  fileSizeMb: 1.15,
  downloadUrl: 'https://github.com/bektaskraa/temizyama/releases/download/tropico-5-v1.0.0/Tropico-5-TR-v1.0.0.zip',
  sha256: '3efd17ccf90cce1d4536db2fbefd707ac7b1b7e34208599d8aab388953fced25',
  virusTotalUrl: 'https://www.virustotal.com/gui/file/3efd17ccf90cce1d4536db2fbefd707ac7b1b7e34208599d8aab388953fced25',
  translators: [{ name: 'Bektaş Kara', role: 'Çeviri' }],
  installPaths: [
    { platform: 'Steam', path: 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Tropico 5\\Local' },
    { platform: 'Epic', path: 'C:\\Program Files\\Epic Games\\Tropico5\\Local' },
  ],
  installSteps: ['Arşivdeki `English.hpk` dosyasını **Local** klasörüne kopyalayın.'],
  changelog: [{ version: 'v1.0.0', date: '2026-12-05', notes: ['İlk sürüm.'] }],
  updatedAt: '2026-12-05',
};

describe('buildAgentInstallPrompt', () => {
  it('includes download URL, exact SHA-256, platform paths, safety checks, and clean steps', () => {
    const prompt = buildAgentInstallPrompt(SAMPLE_PATCH);

    expect(prompt).toContain('Tropico 5');
    expect(prompt).toContain('v1.0.0');
    expect(prompt).toContain(SAMPLE_PATCH.downloadUrl);
    expect(prompt).toContain(SAMPLE_PATCH.sha256);
    expect(prompt).toContain('Steam: C:\\Program Files (x86)\\Steam\\steamapps\\common\\Tropico 5\\Local');
    expect(prompt).toContain('Epic Games: C:\\Program Files\\Epic Games\\Tropico5\\Local');
    expect(prompt).toContain('Get-FileHash -Algorithm SHA256');
    expect(prompt).toContain('_temizyama_backup');
    expect(prompt).toContain('Arşivdeki English.hpk dosyasını Local klasörüne kopyalayın.');
  });
});
