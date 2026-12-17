/* Готує Android-проєкт «Форми» після «npx cap sync»: власний Java-код і налаштування для кроків з Health Connect.
   Запускається сам: package.json → scripts → "capacitor:sync:after". Можна запускати скільки завгодно разів. */
var fs = require("fs"), path = require("path");
var root = process.env.CAPACITOR_ROOT_DIR || process.cwd();
var android = path.join(root, "android");
if (!fs.existsSync(android)) { console.log("Форма: папки android ще немає, пропускаю"); process.exit(0); }

// 1. Кольори системних смуг
var dst = path.join(android, "app", "src", "main", "java", "com", "forma", "tracker");
fs.mkdirSync(dst, { recursive: true });
["SystemBarsPlugin.java", "MainActivity.java"].forEach(function (f) {
  fs.copyFileSync(path.join(__dirname, f), path.join(dst, f));
});
console.log("Форма: кольори системних смуг підключено");

// 2. Health Connect потребує Android 8 і новіше
var vg = path.join(android, "variables.gradle");
if (fs.existsSync(vg)) {
  var v = fs.readFileSync(vg, "utf8").replace(/minSdkVersion\s*=\s*\d+/, "minSdkVersion = 26");
  fs.writeFileSync(vg, v);
}

// 3. Маніфест: пояснення дозволу для Health Connect, пошук застосунку Health Connect, лише дозвіл на кроки
var mf = path.join(android, "app", "src", "main", "AndroidManifest.xml");
if (fs.existsSync(mf)) {
  var m = fs.readFileSync(mf, "utf8");
  if (m.indexOf("forma-health") < 0) {
    if (m.indexOf("xmlns:tools") < 0) m = m.replace("<manifest ", '<manifest xmlns:tools="http://schemas.android.com/tools" ');
    m = m.replace("</application>",
      '    <!-- forma-health: пояснення, навіщо «Формі» дозвіл на кроки -->\n' +
      '        <activity android:name="com.fit_up.health.capacitor.PermissionsRationaleActivity" android:exported="true">\n' +
      '            <intent-filter><action android:name="androidx.health.ACTION_SHOW_PERMISSIONS_RATIONALE" /></intent-filter>\n' +
      '        </activity>\n' +
      '        <activity-alias android:name="ViewPermissionUsageActivity" android:exported="true"\n' +
      '            android:targetActivity="com.fit_up.health.capacitor.PermissionsRationaleActivity"\n' +
      '            android:permission="android.permission.START_VIEW_PERMISSION_USAGE">\n' +
      '            <intent-filter>\n' +
      '                <action android:name="android.intent.action.VIEW_PERMISSION_USAGE" />\n' +
      '                <category android:name="android.intent.category.HEALTH_PERMISSIONS" />\n' +
      '            </intent-filter>\n' +
      '        </activity-alias>\n' +
      '    </application>');
    var keep = ["EXERCISE", "DISTANCE", "ACTIVE_CALORIES_BURNED", "TOTAL_CALORIES_BURNED", "HEART_RATE", "EXERCISE_ROUTE"].map(function (p) {
      return '    <uses-permission android:name="android.permission.health.READ_' + p + '" tools:node="remove" />\n';
    }).join("");
    m = m.replace("</manifest>",
      '    <queries><package android:name="com.google.android.apps.healthdata" /></queries>\n' +
      '    <uses-permission android:name="android.permission.health.READ_STEPS" />\n' + keep + '</manifest>');
    fs.writeFileSync(mf, m);
  }
  console.log("Форма: Health Connect (кроки) підключено");
}

// 4. Текст, який Health Connect показує за посиланням «Політика конфіденційності»
var vals = path.join(android, "app", "src", "main", "res", "values");
fs.mkdirSync(vals, { recursive: true });
var html = '<meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:16px;line-height:1.5">' +
  '<h2>Форма і Health Connect</h2><p>«Форма» читає з Health Connect лише кількість кроків за день, щоб показати їх у застосунку. ' +
  'Дані зберігаються на телефоні й нікуди не надсилаються. Дозвіл можна забрати будь-коли в Health Connect.</p></body>';
var url = "data:text/html;charset=utf-8," + encodeURIComponent(html);
fs.writeFileSync(path.join(vals, "forma_health.xml"),
  '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="privacy_policy_url" translatable="false" formatted="false">' +
  url.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "\\'").replace(/"/g, '\\"') + '</string>\n</resources>\n');
