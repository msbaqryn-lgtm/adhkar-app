# حصن المسلم
تشغيل محلي: افتح `www/index.html` (أو قدّم المجلد `www` عبر أي خادم). يعمل دون إنترنت.

## بناء APK
1. ارفع هذا المجلد إلى مستودع GitHub، ثم من تبويب Actions شغّل "Build APK" وحمّل `app-debug.apk`.
2. أو محليًا (يتطلب Node 20 + JDK 17 + Android SDK):
   `npm install` ثم `npx cap add android` ثم `npx cap sync android` ثم `cd android && gradlew assembleDebug`
3. أو بلا أدوات: استضف `www` على HTTPS وارفع الرابط إلى pwabuilder.com.
