import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO_ROOT, SKILL_DIR, syncSkillReferences } from './skill-sync.ts';

const SKILL_NAME = 'negaresh-design-system';
const DEFAULT_OUT_FILE = path.join(REPO_ROOT, 'dist', `${SKILL_NAME}-skill.zip`);

const EXPECTED_FILES = ['SKILL.md', 'references/handoff-v1.md', 'references/props.json'] as const;

function parseOutArg(argv: readonly string[]): string {
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--out') {
      const next = argv[i + 1];
      if (!next) {
        throw new Error('Missing value after --out');
      }
      return path.resolve(REPO_ROOT, next);
    }
    if (arg?.startsWith('--out=')) {
      const value = arg.slice('--out='.length);
      if (!value) {
        throw new Error('Missing value in --out=<path>');
      }
      return path.resolve(REPO_ROOT, value);
    }
  }
  return DEFAULT_OUT_FILE;
}

function assertValidSkillFrontmatter(skillMdPath: string): void {
  const content = fs.readFileSync(skillMdPath, 'utf8');
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    throw new Error(`Invalid SKILL.md frontmatter in ${skillMdPath}`);
  }
  const frontmatter = match[1] ?? '';
  if (!/^name:\s*negaresh-design-system\s*$/m.test(frontmatter)) {
    throw new Error(`SKILL.md frontmatter must declare "name: ${SKILL_NAME}"`);
  }
  if (!/^description:\s*\S+/m.test(frontmatter)) {
    throw new Error('SKILL.md frontmatter must declare a non-empty "description"');
  }
}

function buildDeterministicZip(outFile: string): void {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  if (fs.existsSync(outFile)) {
    fs.rmSync(outFile);
  }

  // Prefer Python stdlib zipfile for deterministic timestamps, permissions, and sorted entries.
  const pythonScript = `
import os, sys, zipfile

skill_dir = sys.argv[1]
out_file = sys.argv[2]
prefix = sys.argv[3]
rel_files = sys.argv[4:]

with zipfile.ZipFile(out_file, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
    for rel in sorted(rel_files):
        full_path = os.path.join(skill_dir, rel)
        arcname = f"{prefix}/{rel}"
        info = zipfile.ZipInfo(arcname, date_time=(2026, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        with open(full_path, "rb") as fh:
            zf.writestr(info, fh.read())
`.trim();

  try {
    execFileSync(
      'python3',
      ['-c', pythonScript, SKILL_DIR, outFile, SKILL_NAME, ...EXPECTED_FILES],
      {
        stdio: 'inherit',
      },
    );
    return;
  } catch {
    // Fallback to standard `zip` CLI if python3 is unavailable.
  }

  execFileSync(
    'zip',
    ['-q', '-9', '-X', outFile, ...EXPECTED_FILES.map((rel) => `${SKILL_NAME}/${rel}`)],
    {
      cwd: path.dirname(SKILL_DIR),
      stdio: 'inherit',
    },
  );
}

export function packSkill(outFile: string): { readonly outFile: string; readonly bytes: number } {
  const { drifted } = syncSkillReferences({ check: true });
  if (drifted.length > 0) {
    throw new Error(
      `Skill references are out of sync (${drifted.join(', ')}). Run "pnpm skill:sync" before packing.`,
    );
  }

  for (const rel of EXPECTED_FILES) {
    const abs = path.join(SKILL_DIR, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing required skill file: ${abs}`);
    }
  }

  assertValidSkillFrontmatter(path.join(SKILL_DIR, 'SKILL.md'));
  buildDeterministicZip(outFile);

  const stat = fs.statSync(outFile);
  return { outFile, bytes: stat.size };
}

const isDirectExecution =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  const outFile = parseOutArg(process.argv.slice(2));
  const result = packSkill(outFile);
  const relOut = path.relative(REPO_ROOT, result.outFile);
  const kb = (result.bytes / 1024).toFixed(1);
  console.log(`skill:pack: wrote ${relOut} (${kb} KB, ${EXPECTED_FILES.length} files)`);
}
