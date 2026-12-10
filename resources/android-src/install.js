/* Копіює власний Java-код «Форми» в Android-проєкт після «npx cap sync».
   Запускається сам: package.json → scripts → "capacitor:sync:after". */
var fs = require("fs"), path = require("path");
var root = process.env.CAPACITOR_ROOT_DIR || process.cwd();
var android = path.join(root, "android");
if (!fs.existsSync(android)) { console.log("Форма: папки android ще немає, пропускаю"); process.exit(0); }
var dst = path.join(android, "app", "src", "main", "java", "com", "forma", "tracker");
fs.mkdirSync(dst, { recursive: true });
["SystemBarsPlugin.java", "MainActivity.java"].forEach(function (f) {
  fs.copyFileSync(path.join(__dirname, f), path.join(dst, f));
});
console.log("Форма: кольори системних смуг підключено");
