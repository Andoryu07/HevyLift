// Adds HevyLift's native code to the generated Capacitor Android project.
// Run after `npx cap add android` (safe to run again).
//
//   node scripts/patch-android.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const app = join(root, 'android', 'app', 'src', 'main')
const pkgDir = join(app, 'java', 'io', 'github', 'andoryu07', 'hevylift')
const native = join(root, 'native', 'android')

if (!existsSync(app)) {
  console.error('android/ not found – run `npx cap add android` first')
  process.exit(1)
}

// 1. Java sources
mkdirSync(pkgDir, { recursive: true })
for (const f of ['RestTimer.java', 'RestAlarmReceiver.java', 'RestTimerPlugin.java']) {
  copyFileSync(join(native, f), join(pkgDir, f))
}

// 2. Status-bar icon
mkdirSync(join(app, 'res', 'drawable'), { recursive: true })
copyFileSync(join(native, 'ic_stat_rest.xml'), join(app, 'res', 'drawable', 'ic_stat_rest.xml'))

// 3. Register the plugin before the bridge starts
writeFileSync(
  join(pkgDir, 'MainActivity.java'),
  `package io.github.andoryu07.hevylift;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(RestTimerPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
`,
)

// 4. Manifest: permissions and the alarm receiver
const manifestPath = join(app, 'AndroidManifest.xml')
let manifest = readFileSync(manifestPath, 'utf8')
const permissions = [
  '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
  '<uses-permission android:name="android.permission.VIBRATE" />',
  '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32" />',
  '<uses-permission android:name="android.permission.USE_EXACT_ALARM" />',
]
for (const p of permissions) {
  if (!manifest.includes(p)) manifest = manifest.replace('</manifest>', `    ${p}\n</manifest>`)
}
const receiver = '<receiver android:name=".RestAlarmReceiver" android:exported="false" />'
if (!manifest.includes('RestAlarmReceiver')) manifest = manifest.replace('</application>', `    ${receiver}\n    </application>`)
writeFileSync(manifestPath, manifest)

console.log('Android project patched: rest timer plugin, icon, permissions and receiver')
