Moroger Mela — Vercel-ready PWA package

ফাইল:
- index.html: মূল অ্যাপ; PWA installation অংশ ছাড়া অন্য অ্যাপ ফিচার পরিবর্তন করা হয়নি
- manifest.json: PWA metadata ও 192x192 / 512x512 icons
- service-worker.js: app shell, manifest ও icon offline cache
- icons/: Android/Desktop এবং Apple touch icons

Vercel deploy:
1. ZIP extract করে সব ফাইল/ফোল্ডার একই project root-এ রাখুন।
2. Vercel-এ Static/Other project হিসেবে deploy করুন; Build Command ফাঁকা এবং Output Directory `.` রাখুন।
3. Deploy শেষে /manifest.json, /service-worker.js, /icons/icon-192.png, /icons/icon-512.png খুলে HTTP 200 যাচাই করুন।
4. HTTPS domain-এ Chrome দিয়ে খুলুন। পুরোনো service worker/cache থাকলে site data clear করে reload করুন।

Installation:
- Android Chrome/Desktop Chrome: Install prompt পাওয়া গেলে Install চাপুন; না এলে Chrome menu > Install app / Add to Home screen।
- iPhone/iPad: Safari > Share > Add to Home Screen > Add।
- Install শেষ হলে appinstalled বা standalone display-mode শনাক্ত হলে popup বন্ধ হবে। Prompt আটকে গেলে 12 সেকেন্ডে বাটন পুনরায় সক্রিয় হবে।

নোট: PWA install prompt Chrome-এর eligibility, HTTPS, browser support ও user engagement-এর ওপর নির্ভর করে। iOS Safari-তে beforeinstallprompt নেই, তাই ম্যানুয়াল নির্দেশনা দেখানো হয়। এই প্যাকেজে live Vercel deployment বা বাস্তব ডিভাইসে installation test করা হয়নি।
