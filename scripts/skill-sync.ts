import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(scriptDir, '..');
export const SKILL_DIR = path.join(REPO_ROOT, 'skills', 'negaresh-design-system');
export const SKILL_REFS_DIR = path.join(SKILL_DIR, 'references');

export interface SkillReferenceMapping {
  readonly name: string;
  readonly sourcePath: string;
  readonly targetPath: string;
}

export const SKILL_REFERENCE_MAPPINGS: readonly SkillReferenceMapping[] = [
  {
    name: 'handoff-v1.md',
    sourcePath: path.join(REPO_ROOT, 'docs', 'handoff-v1.md'),
    targetPath: path.join(SKILL_REFS_DIR, 'handoff-v1.md'),
  },
  {
    name: 'props.json',
    sourcePath: path.join(REPO_ROOT, 'apps', 'docs', 'src', 'docs', 'generated', 'props.json'),
    targetPath: path.join(SKILL_REFS_DIR, 'props.json'),
  },
];

export function syncSkillReferences(options?: { readonly check?: boolean }): {
  readonly updated: string[];
  readonly drifted: string[];
} {
  const checkOnly = options?.check === true;
  const updated: string[] = [];
  const drifted: string[] = [];

  for (const mapping of SKILL_REFERENCE_MAPPINGS) {
    if (!fs.existsSync(mapping.sourcePath)) {
      throw new Error(`Missing canonical source file: ${mapping.sourcePath}`);
    }
    const sourceContent = fs.readFileSync(mapping.sourcePath);
    const targetExists = fs.existsSync(mapping.targetPath);
    const targetContent = targetExists ? fs.readFileSync(mapping.targetPath) : null;
    const isSynced = targetContent !== null && sourceContent.equals(targetContent);

    if (!isSynced) {
      if (checkOnly) {
        drifted.push(mapping.name);
      } else {
        fs.mkdirSync(path.dirname(mapping.targetPath), { recursive: true });
        fs.writeFileSync(mapping.targetPath, sourceContent);
        updated.push(mapping.name);
      }
    }
  }

  return { updated, drifted };
}

const isDirectExecution =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  const check = process.argv.includes('--check');
  const { updated, drifted } = syncSkillReferences({ check });

  if (check) {
    if (drifted.length > 0) {
      console.error(
        `skill:sync --check failed: drifted references (${drifted.join(', ')}). Run "pnpm skill:sync".`,
      );
      process.exit(1);
    }
    console.log('skill:sync --check: all skill references match canonical sources.');
  } else if (updated.length > 0) {
    console.log(
      `skill:sync: updated ${updated.join(', ')} in skills/negaresh-design-system/references/`,
    );
  } else {
    console.log('skill:sync: skills/negaresh-design-system/references/ already up to date.');
  }
}
