import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(testDir, '../../../../..');
const skillDir = path.join(repoRoot, 'skills', 'negaresh-design-system');
const skillRefsDir = path.join(skillDir, 'references');

describe('Portable NDS Agent Skill (skills/negaresh-design-system/)', () => {
  it('ships SKILL.md with valid YAML frontmatter and bundled reference pointers', () => {
    const skillMdPath = path.join(skillDir, 'SKILL.md');
    expect(fs.existsSync(skillMdPath)).toBe(true);

    const content = fs.readFileSync(skillMdPath, 'utf8');
    const frontmatterMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    expect(frontmatterMatch).not.toBeNull();

    const frontmatter = frontmatterMatch?.[1] ?? '';
    expect(frontmatter).toMatch(/^name:\s*negaresh-design-system\s*$/m);
    expect(frontmatter).toMatch(/^description:\s*\S+/m);

    expect(content).toContain('references/handoff-v1.md');
    expect(content).toContain('references/props.json');
    expect(content).toContain('Context7');
  });

  it('keeps references/handoff-v1.md in exact byte-for-byte sync with docs/handoff-v1.md', () => {
    const canonical = fs.readFileSync(path.join(repoRoot, 'docs', 'handoff-v1.md'), 'utf8');
    const synced = fs.readFileSync(path.join(skillRefsDir, 'handoff-v1.md'), 'utf8');
    expect(synced).toBe(canonical);
  });

  it('keeps references/props.json in exact byte-for-byte sync with apps/docs/src/docs/generated/props.json', () => {
    const canonicalPath = path.join(
      repoRoot,
      'apps',
      'docs',
      'src',
      'docs',
      'generated',
      'props.json',
    );
    const canonical = fs.readFileSync(canonicalPath, 'utf8');
    const synced = fs.readFileSync(path.join(skillRefsDir, 'props.json'), 'utf8');
    expect(synced).toBe(canonical);

    const parsed = JSON.parse(synced) as { components: Record<string, unknown> };
    expect(Object.keys(parsed.components).length).toBe(257);
  });
});
