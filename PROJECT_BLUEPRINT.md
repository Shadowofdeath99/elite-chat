# 🏗️ المرجع الهندسي الشامل لمشروع: شات النخبة VIP (Elite Chat / CodyChat Clean)

> **تاريخ التحديث والنسخة الاحتياطية:** 2026-12-02  
> **وسم الاستقرار (Git Tag):** `v2.3-stable`  
> **النسخة الاحتياطية المحلية:** `/home/mina/Desktop/elite-chat-backup-2026-12-02.tar.gz`  
> **رابط النشر المباشر (Vercel):** `https://elite-chat-kappa.vercel.app`  
> **رابط قراءة هذا الملف مباشرة للذكاء الاصطناعي:** `https://elite-chat-kappa.vercel.app/PROJECT_BLUEPRINT.md`

---

## 1. نظرة عامة على المشروع والبنية التقنية
* **اسم المنصة:** شات النخبة VIP (`Elite Chat`) — منصة دردشة عربية تفاعلية بتصميم `CodyChat Clean` المتوافق بالكامل مع الاتجاه العربي (`RTL`).
* **المسار الجذري على الجهاز المحلي:** `/home/mina/Desktop/elite-chat`
* **المكدس التقني (Tech Stack):**
  * **الواجهة الأمامية:** HTML5 + Tailwind CSS + ملف الهوية البصرية المخصص `assets/css/clean-luxury-layout.css` (يدعم الوضع الفاتح `--cc-body-bg: #eef2f6` والوضع الداكن `body.dark-theme`).
  * **قاعدة البيانات والمصادقة:** Firebase Realtime Database (`db`) + Firebase Authentication (`auth` — دخول بالبريد وكلمة المرور، دخول زائر مجهول، ودخول سريع بحساب Google عبر `signInWithPopup` مع التحويل التلقائي إلى `signInWithRedirect` عند حظر النوافذ المنبثقة).
  * **سير العمل والنشر (CI/CD):** أي تعديل يتم رفعه عبر `git add . && git commit && git push` على فرع `main` يُنشر تلقائياً على Vercel خلال ~15 ثانية.

---

## 2. شجرة الملفات الكاملة للمشروع
- `.gitignore` (0.0 KB)
- `.vercel/README.txt` (0.5 KB)
- `.vercel/project.json` (0.1 KB)
- `README.md` (0.0 KB)
- `_redirects` (0.0 KB)
- `assets/css/clean-luxury-layout.css` (10.2 KB)
- `assets/css/custom.css` (0.0 KB)
- `assets/js/app.js` (15.2 KB)
- `assets/js/firebase-config.js` (0.5 KB)
- `assets/js/moderation.js` (0.0 KB)
- `config/database.rules.json` (0.0 KB)
- `config/firebase-config.js` (0.5 KB)
- `core/constants.js` (0.2 KB)
- `core/export-logs.js` (1.9 KB)
- `core/main-engine.js` (48.4 KB)
- `core/updater-engine.js` (2.6 KB)
- `index.html` (69.3 KB)
- `modules/01-auth-security.js` (11.2 KB)
- `modules/02-rooms-chat.js` (6.5 KB)
- `modules/03-whisper-reports.js` (1.0 KB)
- `modules/04-media-ephemeral.js` (1.8 KB)
- `modules/05-voice-mics.js` (9.3 KB)
- `modules/06-private-chat.js` (4.6 KB)
- `modules/07-friends-ignore.js` (6.2 KB)
- `modules/08-profile-system.js` (35.7 KB)
- `modules/09-stories-wall.js` (2.3 KB)
- `modules/10-levels-xp.js` (1.3 KB)
- `modules/11-ruby-palette.js` (0.9 KB)
- `modules/12-vip-timer.js` (0.8 KB)
- `modules/13-shop-inventory.js` (4.5 KB)
- `modules/14-games-envelopes.js` (8.4 KB)
- `modules/15-welcome-bots.js` (4.8 KB)
- `modules/16-acp-archive-logs.js` (9.6 KB)
- `modules/17-advanced-profile-engine.js` (9.9 KB)
- `modules/18-ui-organizer.js` (13.8 KB)
- `modules/19-cody-modals-suite.js` (43.6 KB)
- `ranks/01-guest.js` (1.0 KB)
- `ranks/02-member.js` (1.2 KB)
- `ranks/03-vip-silver.js` (1.3 KB)
- `ranks/04-vip-gold.js` (1.2 KB)
- `ranks/05-vip-royal.js` (1.3 KB)
- `ranks/06-mod.js` (1.3 KB)
- `ranks/07-smart-admin.js` (1.7 KB)
- `ranks/08-admin.js` (1.3 KB)
- `ranks/09-super-admin.js` (1.4 KB)
- `ranks/10-co-owner.js` (1.4 KB)
- `ranks/11-owner.js` (1.5 KB)
- `ranks/12-honor-owner.js` (1.6 KB)
- `ranks/13-founder.js` (1.6 KB)
- `ranks/ranks-registry.js` (1.7 KB)
- `ui/shortcuts-modal.js` (0.6 KB)
- `ui/themes-manager.js` (1.4 KB)
- `version.json` (0.6 KB)

---

## 3. ترتيب تحميل ملفات التصميم والوحدات البرمجية في `index.html`

### ملفات التنسيق (CSS):
- `https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css`
- `assets/css/clean-luxury-layout.css`

### الوحدات والسكربتات (JS Modules):
- `https://cdn.tailwindcss.com`
- `https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js`
- `https://www.gstatic.com/firebasejs/10.8.0/firebase-auth-compat.js`
- `https://www.gstatic.com/firebasejs/10.8.0/firebase-database-compat.js`
- `config/firebase-config.js`
- `core/constants.js`
- `core/updater-engine.js`
- `core/export-logs.js`
- `ranks/01-guest.js`
- `ranks/02-member.js`
- `ranks/03-vip-silver.js`
- `ranks/04-vip-gold.js`
- `ranks/05-vip-royal.js`
- `ranks/06-mod.js`
- `ranks/07-smart-admin.js`
- `ranks/08-admin.js`
- `ranks/09-super-admin.js`
- `ranks/10-co-owner.js`
- `ranks/11-owner.js`
- `ranks/12-honor-owner.js`
- `ranks/13-founder.js`
- `ranks/ranks-registry.js`
- `modules/01-auth-security.js`
- `modules/02-rooms-chat.js`
- `modules/03-whisper-reports.js`
- `modules/04-media-ephemeral.js`
- `modules/05-voice-mics.js`
- `modules/06-private-chat.js`
- `modules/07-friends-ignore.js`
- `modules/17-advanced-profile-engine.js`
- `modules/08-profile-system.js`
- `modules/09-stories-wall.js`
- `modules/10-levels-xp.js`
- `modules/11-ruby-palette.js`
- `modules/12-vip-timer.js`
- `modules/13-shop-inventory.js`
- `modules/14-games-envelopes.js`
- `modules/15-welcome-bots.js`
- `modules/16-acp-archive-logs.js`
- `ui/themes-manager.js`
- `ui/shortcuts-modal.js`
- `core/main-engine.js`
- `modules/18-ui-organizer.js`
- `modules/19-cody-modals-suite.js`

---

## 4. التفاصيل الهندسية الدقيقة لكل وحدة رئيسية

### أ) `assets/css/clean-luxury-layout.css` (الهوية البصرية والتخطيط RTL)
* **متغيرات الألوان:** `--cc-header-bg: #546e86` (أو `#162032` في الوضع الليلي)، `--cc-body-bg: #eef2f6`، `--cc-panel-bg: #ffffff`، `--cc-blue: #3b99d8`، `--cc-orange: #f58220`، `--cc-green: #22c55e`.
* **شاشة الدخول (`#login-screen`):** تدرج لوني هادئ مع بطاقة دخول بيضاء (`.cc-auth-card`) وتبويبات (`.cc-auth-tabs`). يتم إخفاؤها فوراً عبر `#login-screen.hidden` أو `display: none !important` فور تحقق المصادقة.
* **التخطيط العربي ثلاثي المحاور (`#cc-main-grid`):**
  * العمود الأيمن (`#cc-right-users-col` بعرض `270px`): مخصص لقائمة المتواجدين الآن (`#online-users-list`)، قابل للطي بضغطة زر.
  * العمود الأوسط/الأيسر (`#center-chat` بعرض كامل `flex: 1`): يضم شريط النخبة الدائري، شريط القصص، شريط الظروف، شريط المايكات القابل للطي (`#voice-mics-bar.collapsed`)، صندوق الرسائل (`#messages-container`)، وشريط الكتابة (`#chat-msg-input`).
* **شريط النخبة والأثرياء الدائري (`#cc-top-circles-bar`):** يعرض أعلى الدردشة دوائر متوهجة لأغنى الأعضاء وأصحاب رتب VIP، وعند الضغط على أي دائرة يُفتح بروفايل العضو.
* **شريط التنقل السفلي الثابت (`#cc-bottom-dock`):** شريط موحد بارتفاع `46px` في أسفل الشاشة يضم أزرار: `المتصلون`، `الشات`، `الغرف`، `المنشورات`، `ظرف أحمر`، `المتجر`، `الألعاب`، `المايكات`، `السمات`، و`ملفي`.
* **تأثير الهدايا العملاقة (`#cc-gift-fullscreen-overlay`):** طبقة ملء الشاشة (`z-index: 9999`) تعرض أيقونة الهدية بحجم `150px` مع أنيميشن `ccGiftZoomBurst` (تكبر وتدور في منتصف الشاشة لمدة 3.6 ثانية) وشريط إهداء متدرج (`.cc-gift-hero-banner`).

### ب) `modules/18-ui-organizer.js` (`UIOrganizerModule`)
* **`renderLoginScreen()`:** يبني نماذج الدخول الثلاثة ويربطها بالدوال الأصلية في `core/main-engine.js`:
  * `handleMemberLogin(event)`
  * `handleGuestEntry(event)`
  * `handleMemberRegister(event)`
  * `handleGoogleLogin()`
* **مراقب المصادقة (`auth.onAuthStateChanged`):** يخفي `#login-screen` تلقائياً فور نجاح تسجيل الدخول.
* **`fixChatColumnsRTL()`:** يخفي `#center-wall` و `#center-shop` افتراضياً لمنع تداخل الأعمدة، ينقل `#voice-mics-bar` و `#stories-bar` و `#envelopes-bar` داخل `#center-chat`، يطوي المايكات افتراضياً، ويرتب `#cc-right-users-col` على اليمين و `#center-chat` على اليسار، مع تنظيف أي عناصر قديمة أسفل قائمة المتصلين.
* **`renderTopCirclesBar()`:** يجلب أعلى 12 عضواً من `profiles` حسب مجموع (`rubies * 100 + coins`) ويعرضهم في شريط الدوائر العلوي.

### ج) `modules/19-cody-modals-suite.js` (`CodyModalsSuite`)
* **القائمة المنسدلة لملفي (`toggleProfileDropdown`):** تعرض الصورة، الاسم، رصيد الذهب والروبي، واختصارات مباشرة.
* **البروفايل الموسّع بـ 7 تابات (`openExtendedProfile(targetUid, activeTab)`):**
  1. `about` (نبذة + بطاقات الذهب/الروبي/الخبرة + شريط حصة التخزين السحابية `MB` حسب الرتبة من `RANK_STORAGE_MB`).
  2. `compat` (مؤشر التوافق السلوكي والتزامن الزمني بالـ %).
  3. `duel` (إرسال تحدي رهان حر بالذهب بدون حد أقصى إلى `duels/{targetUid}`).
  4. `sarahah` (إرسال واستقبال رسائل الصراحة السرية في `sarahah/{targetUid}`).
  5. `gifts` (إرسال هدايا سريعة مع بثها للجميع).
  6. `appearance` (تخصيص التدرج الثلاثي `triGradient` لاسم العضو وإطاره وحفظه في `profiles/{uid}`).
  7. `admin` (أدوات الإشراف السريع ولوحة التحكم).
  * *ملاحظة الربط:* تم ربط `window.openProfileModal` ومراقب النقرات العام (`document.addEventListener("click", ..., true)`) بحيث يفتح أي نقر على عضو في قائمة المتصلين أو الشات أو الدوائر هذا البروفايل الموسّع مباشرة.
* **نظام بث الهدايا العملاقة (`sendQuickGift` & `listenRoomGiftBroadcast`):**
  * يخصم سعر الهدية من `profiles/{uid}/coins`.
  * يرسل إعلاناً عاماً في `rooms/{roomId}/messages`.
  * يكتب حدث البث في `rooms/{roomId}/gift_broadcast` ليظهر أنيميشن ملء الشاشة في المنتصف لجميع المتواجدين في الغرفة في نفس اللحظة.
* **متصفح الغرف وتثبيت المفضلة (`openRoomsBrowser`):** يعرض الغرف الأساسية والمخصصة (`rooms_meta`) ويدعم تثبيتها بالنجوم في `localStorage` (`cc_pinned_rooms`).
* **البنك والمحفظة (`openBankModal`):** صرف المكافأة اليومية (`+150 ذهب`) وتصريف الروبي إلى ذهب (`1 روبي = 100 ذهب`).
* **المتجر الشامل (`openFullStore`):** شراء رتب `vip_gold` و `vip_diamond` والشارات وتأثيرات الدخول.
* **الظرف الأحمر (`openRedEnvelopeModal`):** توزيع ذهب عشوائي في الغرفة مع إعلان عام.
* **مركز الألعاب (`openGamesCenter`):** عجلة الحظ، النرد السريع، والألغاز الفورية.
* **الإعدادات والخصوصية (`openSettingsPanel`):** إخفاء الرصيد (`hideCoins`)، قفل الخاص على الأصدقاء (`pmFriendsOnly`)، وتسجيل الخروج.

---

## 5. خريطة مسارات قاعدة البيانات (Firebase Realtime Database Schema)
* `profiles/{uid}`: `{ uid, name, rank, coins, rubies, xp, avatarUrl, bio, triGradient, usedStorageMb, hideCoins, pmFriendsOnly }`
* `rooms/{roomId}/messages/{msgId}`: `{ uid, name, text, isSystem, timestamp }`
* `rooms/{roomId}/gift_broadcast`: `{ id, icon, giftName, senderName, receiverName, timestamp }`
* `rooms_meta/{roomId}`: `{ name, desc, createdAt }`
* `sarahah/{targetUid}/{msgId}`: `{ text, timestamp }`
* `duels/{targetUid}/{duelId}`: `{ fromUid, fromName, amount, timestamp }`
* `admin_logs`: سجلات الإدارة والرقابة.

---

## 6. تعليمات استكمال التطوير للذكاء الاصطناعي في أي جلسة جديدة
1. اقرأ هذا الملف بالكامل لفهم البنية الحالية وعدم تكرار أي كود أو كسر التنسيق.
2. نفّذ جميع التعديلات عبر أوامر `node` / `bash` داخل `/home/mina/Desktop/elite-chat` ثم ارفع التحديثات بـ `git add . && git commit && git push`.
3. حافظ على التوافق التام مع الاتجاه العربي (`RTL`) ومعرفات `index.html` الأصلية.
4. للعودة إلى هذه النسخة المستقرة في أي وقت: `git checkout v2.3-stable` أو فك ضغط `~/Desktop/elite-chat-backup-2026-12-02.tar.gz`.


---

## 7. الوحدات التفاعلية المضافة في التحديث v2.1
* `modules/20-room-radio.js`: راديو وموسيقى الغرفة المباشرة (Room Radio & DJ) عبر `rooms/{roomId}/radio_state`.
* `modules/21-vip-auction.js`: نظام مزاد الألقاب والشارات النادرة (VIP Auction) عبر `auctions/active`.
* `modules/22-quiz-bot.js`: البوت التفاعلي الذكي والمسابقات التلقائية (`!مسابقة`, `!تلميح`, `!حظي`) عبر `rooms/{roomId}/active_quiz`.
* `modules/23-vip-entrance-fx.js`: تأثيرات الدخول الملكية المتقدمة ونغمة الترحيب عبر `rooms/{roomId}/vip_entrance`.
* `modules/24-voice-mics-pro.js`: تطوير المايكات الصوتية بمؤشر النبض الصوتي الحي والكتم السريع ونظام طلب المايك.
* `modules/25-live-notifications-wall.js`: إشعارات الصراحة والتحديات اللحظية + تفاعلات الحائط والقصص.

## 8. اكتمال الربط الوظيفي وإثراء الوحدات (v2.2-complete)
* `modules/26-complete-ui-bridge.js`: الجسر الشامل لتفعيل كافة دوال لوحة التحكم ACP، دليل الرتب، صندوق البريد الخاص، الأصدقاء والتجاهل، أدوات تنسيق النص، مركز الألعاب، وتصدير السجلات.
* إثراء الوحدات الأساسية: `03-whisper-reports.js` (الهمس السري والبلاغات)، `10-levels-xp.js` (نظام المستويات والترقية التلقائية)، `11-ruby-palette.js` (تخصيص الخط والألوان)، و `12-vip-timer.js` (مؤقت صلاحية اشتراكات VIP).

## 9. مركز القيادة المطلق ACP Pro ورادار التطوير الحي (v2.3-stable)
* `modules/27-admin-special-upgrades.js`: مركز القيادة والتحكم المطلق (ACP Pro) بـ 9 أقسام، العقوبات الزمنية (تحذير، كتم، طرد، باند، فك حظر)، زر الاختصار الإداري السريع (⚙️)، وشريط البحث والفلترة الفوري أعلى قائمة المتصلين.
* `modules/28-ai-blueprint-exporter.js`: رادار التطوير الحي ومولّد البرومبت المعماري الشامل والتقارير بصيغ (Word / PDF / JSON).
