# مستكشف داتافيرس — Dataverse repository explorer

![لقطة من البرنامج / Screenshot](shots/overview-ar.png)

**أسئلة يجيبها:** أي المستودعات تنمو؟ وأيها توقف عن استقبال الإيداعات؟
**Questions it answers:** Which repositories are growing, and which stopped accepting deposits?

### تطبيق تحليلي ومحاكاة من شبكة مستودعات داتافيرس — ملف HTML واحد يعمل بدون إنترنت

---

## بالعربي

### إيه ده؟
تطبيق واحد، ملف HTML واحد، بيفتح بالدبل كليك من غير إنترنت ومن غير تثبيت. جواه لقطة بيانات من **شبكة مستودعات داتافيرس**: 152 مستودعاً في 45 دولة، وأرقام مجموعات البيانات المسحوبة من واجهة كل مستودع، ومجموعات البيانات التي تذكر مصر والدول المقارنة.

**الملف:** `Dataverse.html` (حوالي 895 كيلوبايت، البيانات مخزّنة جواه).

### الشاشات
| الشاشة | فيها إيه |
|---|---|
| نظرة عامة | 6 كروت: المستودعات، الدول، المجموعات الموثقة، المستودعات التي ردّت، المجموعات التي تذكر مصر، المستودعات الحاملة لها. وأربع جمل محسوبة، ورسم بالقارة، ورسم بأكبر 12 دولة، وجدول مصدر كل رقم |
| السلاسل الزمنية | خمس سلاسل: التراكمي كما نُشر، التراكمي بعد استبعاد إعادة العدّ، الإيداعات الجديدة في السنة، الجديد كما نُشر، وعدد المستودعات. رسم + جدول سنة بسنة + قائمة الشهور الناقصة |
| المقارنة | الدول السبع (مصر، السعودية، المغرب، الأردن، تركيا، جنوب أفريقيا، لبنان) على أي مقياس تختاره، وجدولها الكامل، وجدول 45 دولة، وأكبر 25 مستودعاً |
| محاكاة | آخر رقم مقاس + معدل تختاره = إسقاط بمعادلة ظاهرة، وحساب عكسي للهدف، وجدول ثلاثة سيناريوهات (2027/2030/2035)، ومحاكاة عدد المستودعات |
| التحليلات | **105 تحليلاً مرقّماً** في 9 أقسام، كل واحد بأرقامه ومعادلته وافتراضه وخلاصة مستخلصة من الأرقام |
| المصادر والمنهج | المصدر، الترخيص، المسار الكامل لكل طلب، أسباب عدم الرد لكل مستودع، الحدود، وتنزيل كل البيانات CSV |

### اللي اتطلب وموجود
- **ملف واحد يفتح بالدبل كليك ويعمل أوفلاين** — البيانات كلها مخزّنة جوه الملف، مفيش أي طلب شبكة وقت التشغيل.
- **عربي وإنجليزي** بزر تبديل، **مع لغة افتراضية قابلة للتحديد** بتتحفظ في المتصفح، واتجاه RTL كامل.
- **شرح مبسط** (مطوي، يفتح بكليك) على **كل شاشة وكل رسم وكل جدول وكل تحكم وكل تحليل**: بيقيس إيه، مثال من الحياة، من أين تأتي الأرقام، وليه يهم.
- **105 تحليلات مرقّمة** في أقسام، كل واحد بأرقام محسوبة وقت العرض، ومعادلة بأرقامها، وافتراض صريح، وخلاصة تقول ماذا يعني الرقم لا ماذا هو.
- **مصر أولاً**: مصر في كل قسم. ولا يوجد مستودع داتافيرس في مصر، والتطبيق يقول ذلك صريحاً ويشرح أن ما يظهر هو بيانات عن مصر محفوظة خارجها.
- **كل رقم بيسمّي مؤشره وسنته ومصدره**، والأرقام المنشورة مفصولة عن المقاسة.
- **السنوات الناقصة فراغ مش صفر**، والفراغ مسمّى في الجداول.
- **الإسقاطات مكتوب عليها «إسقاط»** والمعادلة ظاهرة، ومفيش رقم إسقاط منسوب للمستودعات.
- **تصدير CSV** من شاشة السلاسل والمقارنة ومن قائمة المستودعات كلها.

### التحليلات (105) في تسعة أقسام
1. **الشبكة: الحجم والتوزيع (1–10):** الحجم كرقم واحد، توزيع الدول، أكبر عشرة، الوسيط والمتوسط، المستودعات الصغيرة، العمر والحجم، سنوات الانضمام، القارات، أفريقيا والعالم العربي، التركز.
2. **التغطية (11–17):** كم مستودعاً ردّ، أسباب عدم الرد، نصيب المقاس، المستودعات بلا رقم، هارفارد، نسخ البرنامج، الملفات والتنزيلات.
3. **الزمن (18–26):** النمو كما نُشر، النمو بعد استبعاد إعادة العدّ، القفزات المفردة، أقوى سنة، المعدل المركب، مدة التضاعف، التأريخ الرجعي، نمو المستودعات مقابل البيانات، آخر 12 شهراً.
4. **مصر (27–48):** صفر مستودعات، الرقم الأساسي، مصر وحدها مقابل العالم، من يحفظ بياناتها، سنوات النشر، الموضوعات، فجوة الميتاداتا، الترتيب، الكثافة، الملفات، فئات التغطية، المسوح متعددة الدول، الموضوع القطري مقابل العالمي، الحداثة، التركّز، كثافة الملفات، كلمات العناوين، مقابل السعودية، الحامل العربي، أصغر المجموعات، الفجوة الزمنية، البيئة والزراعة.
5. **المنطقة (49–64):** مصر والسعودية، جنوب أفريقيا وتركيا، لبنان، أفريقيا، الحاملون خارج المنطقة، نصيب المنطقة، حصة مصر، عدد الحاملين، دول بلا بيانات مصر، دول بلا مستودع، بيانات السعودية، الدول العربية، أفريقيا وبيانات مصر، الفارق مع السعودية، المنطقة كميزان، ترتيب مصر.
6. **الجودة والحدود (65–72):** القائمة مقابل الواجهة، مستودعات بصفر، التنزيلات، جودة ميتاداتا مصر، ما لا تقوله البيانات، ما يغيّر الأرقام غداً، كيف تقرأ الشبكة، الحدان.
7. **المحاكاة (73–80):** ثلاثة سيناريوهات، سنة المليون، حساسية نقطتين، معدل هدف 800 ألف، المستودعات في 2035، مضاعفة بيانات مصر، الشبكة بدون هارفارد، متى يلتحق المعدّل بالمنشور.
8. **الحجم والنشاط (81–91):** الملفات لكل مجموعة، الإنتاجية، التنزيلات لكل ملف، الحجم والاستخدام، خمس فئات، مجموعة واحدة، الأقدم، من لم يضف شيئاً، من يضيف فعلاً، أكبر قفزة، المتراجعون.
9. **التغطية والمؤسسات (92–105):** التغطية في كل قارة، الأقل تغطية، الإصدار والحجم، طول الوصف، الوطني، الجامعي، صفر ملفات، خمسة أرقام، ما لا تقوله الشبكة عن مصر، الترتيب بدون هارفارد، الفارق بين الأول والثاني، وسيط السبع، مقابل المتوسط، كيف تستخدم الشبكة.

### البيانات والمنهج
- **المصدر:** مشروع داتافيرس — صفحة `https://dataverse.org/explore/` (قائمة المستودعات الرسمية: 152 مستودعاً في 45 دولة، 6 قارات، سنوات تأسيس 2008–2026).
- **الأرقام:** سُحبت من **واجهة كل مستودع** يوم **2026-12-26**:
  - `/api/info/version` — إصدار البرنامج.
  - `/api/info/metrics/datasets` — عدد مجموعات البيانات المنشورة.
  - `/api/info/metrics/files` و `/downloads` — الملفات والتنزيلات.
  - `/api/info/metrics/datasets/monthly` — السلسلة الشهرية التراكمية.
  - `/api/search?q=*&type=dataset&per_page=0&fq=country:<country>` — المجموعات التي تذكر دولة في تغطيتها الجغرافية (مصر والسعودية والمغرب والأردن وتركيا وجنوب أفريقيا ولبنان).
  - `/api/search?q=Egypt&type=dataset&per_page=0` — قياس نصّي أوسع.
- **التغطية:** 98 مستودعاً من 152 ردّت على الواجهة (516,666 مجموعة مقاسة). هارفارد (121,613) من رقمها المنشور على صفحة المشروع لأن واجهتها ترفض الوصول الآلي (403). 25 مستودعاً بأرقام من القائمة الرسمية (42,361). 28 مستودعاً بلا رقم، غير محسوبة وغير مقدّرة.
- **الإجمالي الموثق:** 680,640 مجموعة — حد أدنى، لا تقدير.
- **الترخيص كما هو مذكور في التطبيق:** برنامج داتافيرس Apache كما يعلنه المشروع؛ الموقع لا يعلن ترخيصاً لنص الصفحة أو للقائمة؛ وكل مجموعة بيانات لها ترخيصها الخاص كما يعلنه المستودع، ولا يعيد التطبيق توزيع محتوى أي مجموعة.

### خطأ بيانات حقيقي اكتُشف وصُحّح قبل التسليم
السلسلة الشهرية المنشورة تقفز **31.4%** في 2026. التحقق كشف أن **79%** من هذه القفزة ثلاث عمليات **إعادة عدّ** في شهر واحد، لا إيداعات: ARP +60,080 (283 → 60,363)، bonndata +9,997، AUSSDA +1,303. التطبيق الآن:
1. يكشف القفزات المفردة (زيادة شهرية أكبر من 30% وأكبر من 200 مجموعة) ويعرضها باسم المستودع والشهر.
2. يحسب معدل النمو من الإيداعات فقط: **7.04%** في السنة بدل 31.4%.
3. يعرض الرقمين معاً، ويسمّي إجمالي إعادة العدّ (87,881 مجموعة) في شاشة المصادر وفي المحاكاة.

### التحقق
- **25 رقماً** أعيد حسابها من ردود الواجهات الخام بسكربت مستقل (`verify.py`) لا يشارك أي كود مع التطبيق، وقُورنت بما يعرضه الصفحة في متصفح حقيقي (Headless Chrome): **25/25 مطابق**.
- **9 مستودعات** أعيد سؤالها مباشرة في وقت التحقق: 6 طابقت الرقم المخزّن، و3 كانت محمية في تلك اللحظة (403 أو قطع اتصال) فسُجّلت كغير قابلة للتحقق لا كمخالفة.
- **اختبار ذاتي** داخل التطبيق (`?selftest=1`) يمر على الشاشات الست في اللغتين، يفتح كل شرح، ويجرّب كل تحكم: **0 أخطاء JavaScript**، 105 تحليلات، 9 أقسام.
- **مراجعة بصرية** لـ12 صورة حقيقية، وأُصلح ما أظهرته: أسماء دول لاتينية في صفحة عربية، وترتيب الأرقام والملاحظات في الرسم (bidi)، ونسبة التغير في أول صف من الجدول، وعمود «لكل 10 آلاف» عندما لا يوجد مستودع في الدولة.

### الملفات
```
Dataverse.html            التطبيق (افتحه بالدبل كليك)
shots/                    12 صورة حقيقية (6 شاشات × عربي/إنجليزي)
build/shell.html          الهيكل والتنسيق
build/app.js              المحرك (بيانات، لغة، رسوم، شاشات، CSV، اختبار ذاتي)
build/ana/*.js            التحليلات (19 ملفاً، 105 تحليلاً)
build/build.py            تجميع الملف الواحد
build_snapshot.py         بناء اللقطة من القائمة وواجهات المستودعات
probe.py                  سبر كل مستودع (نسخ، مجموعات، ملفات، تنزيلات، سلسلة شهرية، فلاتر الدول)
egypt_detail.py           سحب تفاصيل كل مجموعة تذكر مصر
verify.py                 التحقق المستقل + مقارنة بالصفحة في متصفح
data/snapshot.json        اللقطة المخزّنة (نفسها المدمجة في الملف)
data/verification.json    نتيجة التحقق
LOG.md                    سجل المشروع
CODE-GUIDE.md             شرح كل جزء من الكود
```

### ملاحظات تشغيل
- يفتح في Chrome أو Edge أو Firefox حديث. مفيش أي تثبيت.
- الأرقام كلها إنجليزية (1,234.5) في اللغتين عشان النقل إلى Excel ما يتلغبطش.
- زر «تنزيل CSV» ينزّل ملفاً بترميز UTF-8 بعلامة BOM عشان يفتح عربي صح في Excel.
- بعض الأرقام في هذا التطبيق منشورة على صفحة المشروع أو القائمة وليست مقاسة؛ التطبيق يفصل بينها في كل مكان.

---

## English

### What this is
One HTML file that opens with a double click, works fully offline, and holds a snapshot of the **Dataverse repository network**: 152 repositories in 45 countries, dataset counts pulled from each repository's own API, and the datasets that name Egypt and six comparison countries.

**File:** `Dataverse.html` (~895 KB, data embedded).

### Screens
| Screen | What it holds |
|---|---|
| Overview | Six cards (repositories, countries, documented datasets, repositories that answered, datasets naming Egypt, repositories holding them), four computed sentences, a continent chart, a top-12 country chart, and a table of where each figure came from |
| Series | Five series: cumulative as published, cumulative with re-counts removed, new deposits per year, new datasets as published, and repository count. Chart, year table, missing months |
| Comparison | The seven countries on any measure you pick, their full table, all 45 countries, and the 25 largest repositories |
| Simulation | Last measured value plus a rate you choose, with the formula printed, a reverse calculation for a target, a three-scenario table (2027/2030/2035), and a repository-count simulation |
| Analyses | **105 numbered analyses** in nine sections, each with computed figures, its formula, its assumption, and a conclusion drawn from the numbers |
| Sources and method | Source, licence, the full request path, the reason each repository did not answer, the limits, and a full CSV export |

### What was asked for and is here
- One file, double click, fully offline, snapshot embedded, no network calls at runtime.
- Arabic and English with a configurable saved default language and full RTL.
- A collapsed plain explanation on every screen, chart, table, control and analysis: what it measures, an everyday analogy, where the numbers come from, why it matters.
- 105 numbered analyses, each with the formula carrying real numbers, a stated assumption, and a conclusion that says what the figure means rather than what it is.
- Egypt first throughout. There is no Dataverse repository in Egypt, and the app says so plainly and explains that what appears is data about Egypt held elsewhere.
- Every figure names its measure, year and source; measured and published figures are kept apart everywhere.
- Missing years stay gaps and are named.
- Simulations print their formula and are labelled projections.
- CSV export from the series screen, the comparison screen, and the full repository list.

### The analyses (105) in nine sections
1. **The network: size and distribution (1–10):** size in one number, country spread, the ten largest, median and mean, small repositories, age against size, joining years, continents, Africa and the Arab region, concentration.
2. **Coverage (11–17):** how many answered, why the rest did not, the measured share, repositories with no figure, Harvard, software versions, files and downloads.
3. **Time (18–26):** growth as published, growth with re-counts removed, the single jumps, the strongest year, compound growth, doubling time, backdating, repositories against data, the last twelve months.
4. **Egypt (27–48):** zero repositories, the headline figure, Egypt alone against the world, who keeps the data, publication years, subjects, the metadata gap, rank, density, files, coverage bands, multi-country surveys, national against global subjects, recency, concentration, file density, title words, against Saudi Arabia, Arab holder, smallest datasets, the time gap, environment and agriculture.
5. **The region (49–64):** Egypt and Saudi Arabia, South Africa and Turkey, Lebanon, Africa, holders outside the region, the region's share, Egypt's share, holder counts, countries without Egypt data, countries without a repository, Saudi data, Arab countries listed and in the data, Africa and Egypt, the Egypt–Saudi gap, the region on one scale, Egypt's rank.
6. **Quality and limits (65–72):** the list against the API, repositories at zero, downloads, metadata quality, what the data does not say, what could change the numbers, how to read the network, the two bounds.
7. **Simulations (73–80):** three scenarios, the year of one million, two-point sensitivity, the rate a target needs, repositories in 2035, doubling Egypt's data, the network without Harvard, when the adjusted level catches the published one.
8. **Size and activity (81–91):** files per dataset, productivity, downloads per file, size against use, five size bands, single-dataset repositories, the oldest, those that added nothing, who actually adds, the largest jump, those that went backwards.
9. **Coverage and institutions (92–105):** measured share per continent, the least covered, version and size, description length, national repositories, university repositories, zero files, five figures, what the network does not say about Egypt, the ranking without Harvard, the gap between first and second, the seven-country median, against the average, how to use the network.

### Data and method
- **Source:** the Dataverse Project, `https://dataverse.org/explore/` (the official list: 152 repositories, 45 countries, 6 continents, launch years 2008–2026).
- **Figures** came from each repository's own API on **2026-12-26**: `/api/info/version`, `/api/info/metrics/datasets`, `/metrics/files`, `/metrics/downloads`, `/metrics/datasets/monthly`, and `/api/search` with the country facet for Egypt, Saudi Arabia, Morocco, Jordan, Turkey, South Africa and Lebanon, plus a text search for Egypt.
- **Coverage:** 98 of 152 repositories answered (516,666 measured datasets). Harvard (121,613) comes from its published figure on the project page because its API refuses automated access (403). 25 repositories have figures from the official list (42,361). 28 have no figure and are neither counted nor estimated.
- **Documented total:** 680,640 datasets, a minimum rather than an estimate.
- **Licence as stated in the app:** the Dataverse software is Apache as the project states; the site states no licence for its page text or the repository list; each dataset carries its own licence as its repository states it, and the app redistributes no dataset content.

### A real data error found and fixed before delivery
The published monthly series jumps **31.4%** in 2026. Verification showed **79%** of that jump is three single-month re-counts, not deposits: ARP +60,080 (283 → 60,363), bonndata +9,997, AUSSDA +1,303. The app now detects single-month jumps, lists them by repository and month, computes growth from deposits only (**7.04%** a year instead of 31.4%), shows both figures, and names the total removed (87,881 datasets) on the sources screen and in the simulation.

### Verification
- **25 figures** recomputed from the raw API responses by an independent script (`verify.py`) sharing no code with the app, then compared with what the rendered page prints in a real browser (headless Chrome): **25/25 match**.
- **9 repositories** re-queried live at verification time: 6 matched the stored figure and 3 were protected at that moment (403 or connection reset), recorded as unverifiable rather than as mismatches.
- **Built-in self-test** (`?selftest=1`) walks all six screens in both languages, opens every explanation and exercises every control: **0 JavaScript errors**, 105 analyses, 9 sections.
- **Visual review** of 12 real screenshots; fixed what they showed: Latin country names on the Arabic page, number and note ordering in charts (bidi), the first row's percentage change, and the per-10,000 column when a country has no repository.

### Files
```
Dataverse.html            the app (double click it)
shots/                    12 real screenshots (6 screens × Arabic/English)
build/shell.html          layout and styling
build/app.js              the engine (data, language, charts, screens, CSV, self-test)
build/ana/*.js            the analyses (19 files, 105 analyses)
build/build.py            assembles the single file
build_snapshot.py         builds the snapshot from the list and the repository APIs
probe.py                  probes every repository (version, datasets, files, downloads, monthly series, country facets)
egypt_detail.py           pulls the details of every dataset naming Egypt
verify.py                 independent verification plus a browser comparison
data/snapshot.json        the stored snapshot (the same one embedded in the file)
data/verification.json    the verification result
LOG.md                    project log
CODE-GUIDE.md             how every part of the code works
```

### Run notes
- Opens in any current Chrome, Edge or Firefox. Nothing to install.
- All numbers are Latin digits (1,234.5) in both languages so they paste into Excel cleanly.
- The CSV button writes UTF-8 with a BOM so Arabic opens correctly in Excel.
- Some figures come from the project page or the official list rather than from an API; the app separates the two everywhere.

## لينكس / Linux

```bash
bash run.sh
# ثم افتح http://localhost:8000/app/Dataverse.html في المتصفح
```

نفس الخطوات من شِل: السكربت يبدأ سيرفر محلي على المنفذ 8000 (غيّره بـ `PORT=9000 bash run.sh`).

```bash
bash run.sh
# then open http://localhost:8000/app/Dataverse.html in the browser
```

The same steps from a shell: the script starts a local server on port 8000 (change it with `PORT=9000 bash run.sh`).
