import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';

type RenderProfile = {
  colors?: Record<string, string>;
  fonts?: Record<string, string>;
  tokens?: Record<string, number>;
  frame?: Record<string, number>;
  [key: string]: unknown;
};

type StylePreset = {
  label: string;
  overrides: RenderProfile;
};

const STYLE_PRESETS: Record<string, StylePreset> = {
  'bold-tech': {
    label: 'Bold Tech',
    overrides: {
      colors: {
        bg: '#050912',
        text: '#F5F9FF',
        accent: '#42E8FF',
        muted: '#8DA6C1',
        stroke: '#16304A'
      },
      tokens: {
        h1Size: 112,
        bodySize: 22,
        labelSize: 12,
        gap: 28,
        padding: 58
      }
    }
  },
  'clean-minimal': {
    label: 'Clean Minimal',
    overrides: {
      colors: {
        bg: '#0F1217',
        text: '#F6F7FA',
        accent: '#A8D8FF',
        muted: '#A0AAB9',
        stroke: '#2A3340'
      },
      tokens: {
        h1Size: 96,
        bodySize: 21,
        labelSize: 12,
        gap: 24,
        padding: 56
      }
    }
  },
  'punchy-social': {
    label: 'Punchy Social',
    overrides: {
      colors: {
        bg: '#12070F',
        text: '#FFF7FB',
        accent: '#FF4FD8',
        muted: '#C4A8C0',
        stroke: '#3B1F37'
      },
      tokens: {
        h1Size: 116,
        bodySize: 23,
        labelSize: 12,
        gap: 30,
        padding: 60
      }
    }
  }
};

function printUsage(): void {
  console.log('Usage: npm run client-preview -- "Client Name" [stylePreset]');
  console.log('Example: npm run client-preview -- "Richard Harvey Watch Co" bold-tech');
  console.log('Style presets: bold-tech, clean-minimal, punchy-social');
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function mergeDeep(base: Record<string, unknown>, override: Record<string, unknown>): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...base };

  for (const [key, overrideValue] of Object.entries(override)) {
    const baseValue = merged[key];

    if (isPlainObject(baseValue) && isPlainObject(overrideValue)) {
      merged[key] = mergeDeep(baseValue, overrideValue);
      continue;
    }

    merged[key] = overrideValue;
  }

  return merged;
}

function runOrThrow(command: string, args: string[]): void {
  const result = spawnSync(command, args, { stdio: 'inherit' });

  if (result.status !== 0) {
    throw new Error(`Command failed: ${command} ${args.join(' ')}`);
  }
}

function main(): void {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    printUsage();
    process.exit(1);
  }

  const maybeStyle = args.at(-1)?.toLowerCase();
  const hasStyle = Boolean(maybeStyle && STYLE_PRESETS[maybeStyle]);
  const styleKey = hasStyle && maybeStyle ? maybeStyle : 'bold-tech';
  const clientName = (hasStyle ? args.slice(0, -1) : args).join(' ').trim();

  if (!clientName) {
    printUsage();
    process.exit(1);
  }

  const preset = STYLE_PRESETS[styleKey];
  const defaultProfilePath = path.resolve('profiles', 'default.json');

  if (!fs.existsSync(defaultProfilePath)) {
    throw new Error('profiles/default.json not found.');
  }

  const defaultProfileRaw = fs.readFileSync(defaultProfilePath, 'utf8');
  const defaultProfile = JSON.parse(defaultProfileRaw) as Record<string, unknown>;
  const mergedProfile = mergeDeep(defaultProfile, preset.overrides as Record<string, unknown>);

  const activeProfilePath = path.resolve('run', 'active-profile.json');
  fs.mkdirSync(path.dirname(activeProfilePath), { recursive: true });
  fs.writeFileSync(activeProfilePath, `${JSON.stringify(mergedProfile, null, 2)}\n`, 'utf8');

  const activeStylePath = path.resolve('run', 'active-style.json');
  fs.writeFileSync(
    activeStylePath,
    `${JSON.stringify(
      {
        stylePreset: styleKey,
        styleLabel: preset.label,
        updatedAt: new Date().toISOString()
      },
      null,
      2
    )}\n`,
    'utf8'
  );

  runOrThrow('npx', ['tsx', 'scripts/switch-client.ts', clientName]);
  runOrThrow('npx', ['tsx', 'scripts/render.ts', '--profile', 'run/active-profile.json']);
  runOrThrow('npx', ['tsx', 'scripts/preview.ts']);

  console.log(`Client preview complete: ${clientName}`);
  console.log(`Style preset: ${styleKey}`);
  console.log('Updated files:');
  console.log(' - run/active-profile.json');
  console.log(' - run/active-style.json');
  console.log(' - run/intake.json');
}

main();
