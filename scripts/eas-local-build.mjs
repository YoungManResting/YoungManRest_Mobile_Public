import { mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const platform = process.argv[2];
const extensions = { android: 'aab', ios: 'ipa' };
const extension = extensions[platform];

if (!extension) {
  throw new Error('Usage: node scripts/eas-local-build.mjs <android|ios>');
}

const artifactDirectory = resolve('build_artifact', platform);
mkdirSync(artifactDirectory, { recursive: true });

const filenamePattern = new RegExp(`^(\\d+)\\.${extension}$`);
const highestBuildNumber = readdirSync(artifactDirectory).reduce((highest, filename) => {
  const match = filename.match(filenamePattern);
  return match ? Math.max(highest, Number(match[1])) : highest;
}, 0);
const outputPath = resolve(artifactDirectory, `${highestBuildNumber + 1}.${extension}`);
const xcodeDeveloperDirectory = '/Applications/Xcode.app/Contents/Developer';

console.log(`Building ${platform} artifact: ${outputPath}`);

const result = spawnSync(
  'npx',
  [
    'eas-cli',
    'build',
    '--platform',
    platform,
    '--profile',
    'production',
    '--local',
    '--output',
    outputPath,
  ],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'production',
      // 현재 셸의 Xcode-beta 선택 상태와 무관하게 설치된 정식 Xcode로 iOS 빌드한다.
      ...(platform === 'ios' ? { DEVELOPER_DIR: xcodeDeveloperDirectory } : {}),
    },
  },
);

if (result.error) throw result.error;
process.exit(result.status ?? 1);
