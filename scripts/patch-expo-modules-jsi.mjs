import fs from 'node:fs';
import path from 'node:path';

const scriptPath = path.resolve(
  'node_modules/expo-modules-jsi/apple/scripts/build-xcframework.sh'
);
const continuation = String.fromCharCode(92);
const marker = `    COMPILER_INDEX_STORE_ENABLE=NO ${continuation}\n`;
const signingOverride = `    CODE_SIGNING_ALLOWED=NO ${continuation}\n`;

if (!fs.existsSync(scriptPath)) {
  throw new Error(`ExpoModulesJSI build script is missing: ${scriptPath}`);
}

const source = fs.readFileSync(scriptPath, 'utf8');
if (source.includes(signingOverride)) {
  process.exit(0);
}

if (!source.includes(marker)) {
  throw new Error('ExpoModulesJSI build script changed; review the local code-signing patch.');
}

fs.writeFileSync(scriptPath, source.replace(marker, `${marker}${signingOverride}`));
console.log('Patched ExpoModulesJSI nested framework signing for synced macOS folders.');
