// Display strings only. Game names, keyboard symbols and provider text stay intact.
export const genreNames: Record<string, string> = {
  Adventure: 'المغامرة', Casino: 'الكازينو', Educational: 'التعليم', 'Role-playing': 'تقمّص الأدوار', Sports: 'الرياضة',
  Action: 'الحركة', Arcade: 'الأركيد', Board: 'الألعاب اللوحية', Card: 'الورق',
  Casual: 'الألعاب الخفيفة', Music: 'الموسيقى', Puzzle: 'الألغاز', Racing: 'السباق',
  Simulation: 'المحاكاة', Strategy: 'الاستراتيجية', Word: 'الكلمات',
};

const labels: Record<string, string> = {
  ...genreNames,
  'Joy Studio home': 'الصفحة الرئيسية لموقع Joy Studio',
  'Good games. Great energy.': 'ألعاب ممتعة وطاقة إيجابية.',
  'Family guide & privacy': 'دليل الأسرة والخصوصية',
  'Family guide': 'دليل الأسرة',
  'All games': 'كل الألعاب',
  '‹ All games': '› كل الألعاب',
  'Discover games': 'اكتشف الألعاب',
  'Browse all games': 'تصفّح كل الألعاب',
  'Page unavailable': 'الصفحة غير متاحة',
  'This link may be out of date. You can still explore the current collection.': 'قد يكون هذا الرابط قديمًا. يمكنك تصفّح الألعاب المتاحة حاليًا.',
  'YOUR NEXT ROUND STARTS HERE': 'جولتك القادمة تبدأ هنا',
  'Less scrolling.': 'تصفّح أقل.',
  'More playing.': 'لعب أكثر.',
  'Your browser. Your playground. Jump into a game, chase a new best, and make a little room for joy.': 'حوّل متصفّحك إلى ساحة لعب. اختر لعبة وحاول تحطيم رقمك القياسي.',
  'Let’s play': 'هيا نلعب',
  '✦ Instant play': '✦ لعب فوري',
  '✦ No downloads': '✦ بلا تنزيل',
  '✦ All good vibes': '✦ أجواء مرحة',
  'PRESS PLAY': 'ابدأ اللعب',
  'FIND YOUR FLOW': 'استمتع بوقتك',
  'BEAT YOUR BEST': 'حطّم رقمك القياسي',
  'REPEAT': 'كرّر المحاولة',
  'THE PLAYLIST': 'مجموعة الألعاب',
  'Pick your next obsession': 'اختر لعبتك القادمة',
  'New games are on their way. Check back soon.': 'ألعاب جديدة قريبًا. عد لاحقًا.',
  'Discover 12 more': 'اكتشف 12 لعبة أخرى',
  'See a different set of 12 games.': 'شاهد مجموعة مختلفة من 12 لعبة.',
  '12 different games are ready. Pick your next one!': 'إليك 12 لعبة مختلفة. اختر لعبتك القادمة!',
  '12 different games are ready. This selection lasts until you leave or reload the page.': 'إليك 12 لعبة مختلفة. تبقى المجموعة حتى تغادر الصفحة أو تعيد تحميلها.',
  'Finding your next games…': 'جارٍ اختيار ألعاب أخرى…',
  'Couldn’t load more games. Your current games are still here. Try again.': 'تعذّر تحميل المزيد من الألعاب. مجموعتك الحالية متاحة. حاول مجددًا.',
  'THE ARCADE': 'صالة الألعاب',
  'Search all games': 'ابحث في كل الألعاب',
  'Title or genre': 'اسم اللعبة أو نوعها',
  'Clear': 'مسح',
  'Browse by genre': 'تصفّح حسب النوع',
  'Tested controls': 'أدوات التحكّم المجرّبة',
  'All controls': 'كل أدوات التحكّم',
  Keyboard: 'لوحة المفاتيح', Mouse: 'الفأرة', Touch: 'اللمس', Gamepad: 'يد التحكّم',
  'Quick rounds · 2 min or less': 'جولات سريعة · دقيقتان أو أقل',
  'Quick rounds includes games whose first round took us two minutes or less. Your time may vary. Choose All controls to include untested controls.': 'تضم «جولات سريعة» الألعاب التي استغرقت جولتها الأولى دقيقتين أو أقل في تجربتنا. قد يختلف وقتك. اختر «كل أدوات التحكّم» لعرض الألعاب حتى لو لم نجرّب أدوات التحكّم فيها.',
  'No games available yet.': 'لا توجد ألعاب حاليًا.',
  'Searching…': 'جارٍ البحث…',
  'Search is unavailable. You can still browse the games below.': 'البحث غير متاح. يمكنك تصفّح الألعاب أدناه.',
  'No games found. Try another title or clear the filters.': 'لا توجد نتائج. جرّب اسمًا آخر أو امسح عوامل التصفية.',
  'Retry search': 'إعادة البحث',
  'Copy link': 'نسخ الرابط',
  'Page link': 'رابط الصفحة',
  'Page link copied. Searches stay private.': 'نُسخ رابط الصفحة دون كلمات البحث.',
  'Copy the page link below. It leaves out your search.': 'انسخ رابط الصفحة أدناه. لن يتضمن كلمات البحث.',
  'Game pages': 'صفحات الألعاب',
  '← Previous': '→ السابق',
  'Next →': 'التالي ←',
  '↗': '↖', '→': '←',
  'AGE UNKNOWN': 'العمر غير محدد',
  Play: 'العب',
  'Surprise me': 'اختر لي لعبة',
  'Pick again': 'اختر لعبة أخرى',
  'Choosing a game…': 'جارٍ اختيار لعبة…',
  'No matching games. Close this preview and try different filters.': 'لا توجد ألعاب مطابقة. أغلق المعاينة وجرّب عوامل تصفية أخرى.',
  'This is the only match.': 'هذه هي اللعبة الوحيدة المطابقة.',
  'Couldn’t load games. Close the preview and try again.': 'تعذّر تحميل الألعاب. أغلق المعاينة وحاول مجددًا.',
  'See instructions in the game.': 'راجع التعليمات داخل اللعبة.',
  Close: 'إغلاق',
  'YOUR SAVED PICKS': 'اختياراتك المحفوظة',
  Favorites: 'المفضلة',
  'Saved on this browser, ready to play across every discovery group.': 'تبقى ألعابك المفضلة في هذا المتصفّح عند تغيير المجموعة.',
  'Try loading favorites again': 'إعادة تحميل المفضلة',
  'Remove unavailable favorites': 'إزالة الألعاب غير المتاحة',
  'Checking saved games…': 'جارٍ التحقّق من الألعاب المحفوظة…',
  'Loading your favorites…': 'جارٍ تحميل المفضلة…',
  'Tap a heart on any game to save it here.': 'اضغط على القلب بجانب أي لعبة لحفظها هنا.',
  'Your picks stay here when you discover another group.': 'تبقى اختياراتك هنا عند اكتشاف مجموعة أخرى.',
  'Saved count unavailable': 'عدد الألعاب المحفوظة غير متاح',
  'Couldn’t load your favorite games. Your saved list is still kept.': 'تعذّر تحميل المفضلة. قائمتك ما زالت محفوظة.',
  'Your saved list is full. Remove a favorite on the home page first.': 'قائمة المفضلة ممتلئة. أزل لعبة من الصفحة الرئيسية أولًا.',
  'Browser storage is unavailable. Favorites will only last on this page.': 'التخزين غير متاح. ستبقى المفضلة على هذه الصفحة فقط.',
  'Move favorites': 'نقل المفضلة',
  'Save a JSON file or merge favorites from another browser. Files stay on your device.': 'احفظ ملف JSON أو ادمج المفضلة من متصفّح آخر. تبقى الملفات على جهازك.',
  'Export favorites': 'تصدير المفضلة', 'Import favorites': 'استيراد المفضلة',
  'Merge favorites': 'دمج المفضلة', Cancel: 'إلغاء',
  'Checking favorites…': 'جارٍ فحص المفضلة…',
  'Couldn’t import. Check the connection, file format, size (64 KB) and list limit (500).': 'تعذّر الاستيراد. تحقّق من الاتصال وصيغة الملف وحجمه (64 كيلوبايت) وحدّ القائمة (500 لعبة).',
  'Favorites changed. Preview the file again.': 'تغيّرت المفضلة. عاين الملف مجددًا.',
  'Couldn’t save changes. Your favorites are unchanged.': 'تعذّر الحفظ. لم تتغيّر المفضلة.',
  'Favorites merged.': 'تم دمج المفضلة.',
  'Recently played': 'آخر الألعاب',
  'Keep up to 10 game links on this browser after you press Play game. Reopening a game does not restore progress. Turning this off deletes the list.': 'احتفظ بروابط آخر 10 ألعاب في هذا المتصفّح بعد الضغط على «ابدأ اللعب». فتح اللعبة مجددًا لا يستعيد تقدّمك. إيقاف الخيار يحذف القائمة.',
  'Remember games on this browser': 'تذكّر الألعاب في هذا المتصفّح',
  'Clear recent games': 'مسح قائمة آخر الألعاب',
  'Browser storage is unavailable.': 'التخزين في المتصفّح غير متاح.',
  'No recent games available.': 'لا توجد ألعاب سابقة متاحة.',
  'Couldn’t load recent games. Reload to try again.': 'تعذّر تحميل آخر الألعاب. أعد تحميل الصفحة للمحاولة مجددًا.',
  'Couldn’t change history. Check browser storage settings.': 'تعذّر تغيير السجلّ. تحقّق من إعدادات التخزين في المتصفّح.',
  'Game player controls': 'أدوات مشغّل اللعبة',
  Fullscreen: 'ملء الشاشة', 'Exit fullscreen': 'الخروج من ملء الشاشة',
  'Exit expanded view': 'الخروج من العرض الموسّع',
  'Fullscreen unavailable. Fitting to window.': 'ملء الشاشة غير متاح. تم توسيع اللعبة لتناسب النافذة.',
  'Press Escape to exit fullscreen.': 'اضغط على Escape للخروج من ملء الشاشة.',
  'Back to the game page.': 'عدت إلى صفحة اللعبة.',
  'Reload game': 'إعادة تحميل اللعبة',
  'Restart game; unsaved progress may be lost': 'إعادة بدء اللعبة قد تفقدك التقدّم غير المحفوظ',
  'Restart this game? Unsaved progress may be lost.': 'هل تريد إعادة بدء اللعبة؟ قد تفقد التقدّم غير المحفوظ.',
  'Opening the game on GameArter…': 'جارٍ فتح اللعبة على GameArter…',
  'Restarting game. Unsaved progress may be reset.': 'جارٍ إعادة بدء اللعبة. قد تفقد التقدّم غير المحفوظ.',
  'If the game does not start, use Reload game or choose another title.': 'إذا لم تبدأ اللعبة فأعد تحميلها أو اختر لعبة أخرى.',
  'How to play': 'طريقة اللعب',
  'Play game': 'ابدأ اللعب',
  'Game sections': 'أقسام الألعاب',
  Family: 'العائلة', Unrated: 'غير مصنّفة', 'Adults 18+': 'للبالغين ⁦18+⁩',
  'Family games': 'ألعاب العائلة', 'Unrated games': 'ألعاب غير مصنّفة',
  'Adults only · 18+': 'للبالغين فقط · ⁦18+⁩',
  'This section includes simulated gambling. Continue only if you are 18 or older.': 'يتضمن هذا القسم محاكاة للمقامرة. تابع فقط إذا كان عمرك 18 سنة أو أكثر.',
  'These games have no Joy Studio family review. Some have no age rating. Others may include violence, online interactions or mature themes.': 'لم نراجع هذه الألعاب للعائلات. بعض الألعاب بلا تصنيف عمري، وقد تتضمّن عنفًا أو تفاعلًا مع آخرين عبر الإنترنت أو محتوى للبالغين.',
  'Continuing loads GameArter images. Games only load after you press Play.': 'عند المتابعة تُحمّل الصور من GameArter. لا تبدأ اللعبة إلا بعد ضغط زر اللعب.',
  'No Joy Studio family review. Age labels come from GameArter. An unknown age does not mean a game is suitable for children.': 'لم نراجع هذه الألعاب للعائلات. مصدر التصنيفات العمرية هو GameArter. عدم تحديد العمر لا يعني أن اللعبة مناسبة للأطفال.',
  'Adults only. This section contains simulated gambling.': 'للبالغين فقط. يتضمن هذا القسم محاكاة للمقامرة.',
  'Back to Family': 'العودة إلى ألعاب العائلة',
  'I am 18 or older': 'عمري 18 سنة أو أكثر',
  'Browse unrated games': 'تصفّح الألعاب غير المصنّفة',
  'No provider age rating': 'لم يحدّد الناشر عمرًا مناسبًا',
  'Before you play': 'قبل اللعب',
  'Follow the instructions inside the game.': 'اتّبع التعليمات داخل اللعبة.',
  'Under 13? A parent or guardian must allow and supervise play where permitted.': 'عمرك أقل من 13 سنة؟ يجب الحصول على إذن وليّ الأمر واللعب تحت إشرافه حيث يُسمح بذلك.',
  'GameArter may show ads and store data.': 'قد يعرض GameArter إعلانات ويخزّن بيانات.',
  'For families': 'للأسرة',
  'Scores and progress stay inside the game.': 'تبقى النقاط والتقدّم داخل اللعبة.',
  'Game not starting?': 'اللعبة لا تبدأ؟',
  'Check your connection and try Reload game after pressing Play. Restarting may lose progress. You can also': 'تحقّق من اتصالك وأعد تحميل اللعبة بعد بدء اللعب. قد تفقد تقدّمك. يمكنك أيضًا',
  'choose another game': 'اختيار لعبة أخرى',
  'GameArter instructions are in English. The game language may differ from this site.': 'تعليمات GameArter بالإنجليزية. تغيير لغة الموقع لا يغيّر لغة اللعبة.',
  'KEEP THE GOOD TIMES GOING': 'واصل اللعب',
  'More games to try': 'جرّب ألعابًا أخرى',
  'Report a problem': 'الإبلاغ عن مشكلة',
  'Issue category': 'نوع المشكلة',
  'Image missing': 'صورة مفقودة',
  'Game won’t load': 'اللعبة لا تعمل',
  'Controls not working': 'أدوات التحكّم لا تعمل',
  'Content concern': 'محتوى غير مناسب',
  'Report summary': 'ملخّص البلاغ',
  'Copy summary': 'نسخ الملخّص',
  'Nothing is sent. Copy this summary to share it yourself.': 'لن يُرسل أي شيء. انسخ الملخّص لمشاركته بنفسك.',
  'Summary copied.': 'نُسخ الملخّص.',
  'Copy the selected text manually.': 'انسخ النص المحدّد يدويًا.',
};

export function gamesInArabic(count: number) {
  if (count === 0) return 'لا ألعاب';
  if (count === 1) return 'لعبة واحدة';
  if (count === 2) return 'لعبتان';
  if (count % 100 >= 3 && count % 100 <= 10) return count + ' ألعاب';
  return count + ' لعبة';
}

export function arabic(text: string): string {
  if (Object.hasOwn(labels, text)) return labels[text];
  const warning = 'Browser storage is unavailable. Changes will only last on this page. ';
  if (text.startsWith(warning)) return 'التخزين غير متاح. ستبقى التغييرات على هذه الصفحة فقط. ' + arabic(text.slice(warning.length));
  for (const [genre, name] of Object.entries(genreNames)) {
    if (text === genre + ' games') return 'قسم ' + name;
    if (text === 'Search ' + genre.toLowerCase() + ' games') return 'ابحث في قسم ' + name;
  }
  const n = Number.parseInt(text, 10);
  if (/^\d+ saved games?$/.test(text)) return n ? 'في المفضلة · ' + gamesInArabic(n) : 'المفضلة فارغة';
  if (/^\d+ games? found$/.test(text)) return 'نتائج البحث · ' + gamesInArabic(n);
  if (/^\d+ saved games? (is|are) no longer available\.$/.test(text)) return 'عدد الألعاب المحفوظة غير المتاحة الآن · ' + n;
  return text
    .replace(/^Showing (\d+–\d+) of (\d+) games?$/, 'عرض ⁦$1⁩ من أصل $2')
    .replace(/^Page (\d+)$/, 'الصفحة $1')
    .replace(/^Browse all (\d+) games$/, 'تصفّح كل الألعاب ($1)')
    .replace(/^(\d+) of (\d+) games$/, '$1 من أصل $2')
    .replace(/^(\d+) games to explore$/, 'ألعاب للاستكشاف · $1')
    .replace(/^(\d+) to add · (\d+) skipped .+$/, 'للإضافة · $1 | تم تخطّي $2 لوجودها مسبقًا أو تكرارها أو عدم توفّرها.')
    .replace(/^AGES (\d+)\+$/, 'العمر ⁦$1+⁩')
    .replace(/^GameArter guidance · Ages (\d+)\+$/, 'توصية GameArter · العمر ⁦$1+⁩')
    .replace(/^By (.+) · Ages (\d+)\+ according to GameArter$/, 'من تطوير ⁨$1⁩ · العمر ⁦$2+⁩ حسب GameArter')
    .replace(/^Ages (\d+)\+ · Under 13\?.+$/, 'العمر ⁦$1+⁩ · دون 13 سنة؟ احصل على إذن وليّ الأمر والعب تحت إشرافه.')
    .replace(/^First round · (\d+) s$/, 'الجولة الأولى · $1 ثانية')
    .replace(/^(keyboard|mouse|touch|gamepad) ([✓✗])$/, (_, key: string, mark: string) => labels[key[0]!.toUpperCase() + key.slice(1)] + ' ' + mark);
}
