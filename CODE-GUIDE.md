# دليل الكود — Code guide
### مستكشف داتافيرس · Dataverse repository explorer

---

## بالعربي

### كيف يُبنى الملف الواحد
```
python3 build_snapshot.py     # 1. من القائمة وواجهات المستودعات إلى data/snapshot.json
python3 build/build.py        # 2. snapshot + shell + app.js + ana/*.js → app/Dataverse.html
```

`build/build.py` يقرأ:
- `data/snapshot.json` — البيانات، تُحقن في `<script id="dv-data" type="application/json">`.
- `build/shell.html` — الهيكل والتنسيق، فيه علامتان: `/*__DATA__*/` و `/*__APPJS__*/`.
- `build/app.js` — المحرك، فيه علامة `/*__ANALYSES__*/` تُستبدل بمحتوى ملفات `build/ana/*.js` مرتبة بالاسم.
- يكتب `app/Dataverse.html`.

### ملفات البيانات
| الملف | ما فيه | من ينتجه |
|---|---|---|
| `data/registry.json` | 152 مستودعاً: الاسم، الدولة، القارة، سنة التأسيس، الوصف، الرابط | قُرئ من صفحة Explore the Dataverse |
| `data/registry_map.json` | نفس القائمة مع إحصاءات الصفحة لكل مستودع (المصدر الاحتياطي للأرقام) | نفس المصدر |
| `data/probe_cache/NNN.json` | رد كل مستودع كما وصل: النسخة، المجموعات، الملفات، التنزيلات، السلسلة الشهرية، فلاتر الدول، حالة كل طلب | `probe.py` |
| `data/probe_raw.json` | تجميع الكاش في ملف واحد | `probe.py --collect` |
| `data/egypt_detail.json` | تفاصيل كل مجموعة تذكر مصر | `egypt_detail.py` |
| `data/snapshot.json` | اللقطة النهائية التي يدخلها التطبيق | `build_snapshot.py` |
| `data/verification.json` | نتيجة التحقق | `verify.py` |

### سبر المستودعات — `probe.py`
- لكل مستودع، مرة واحدة لكل نقطة: `/api/info/version`، `/api/info/metrics/datasets`، `/files`، `/downloads`، `/datasets/monthly`، ثم `fq=country:<C>` لسبع دول، ثم `q=Egypt`.
- كل نتيجة تُحفظ في `data/probe_cache/NNN.json` فور وصولها، فإعادة التشغيل تكمل من حيث توقفت.
- الأخطاء تُسجَّل بنصها (`HTTP 403`, `TimeoutError`, `not-json`) ولا تُستبدل بقيمة.
- `sess.py` يعالج حالة خاصة: بعض المستودعات ترد بصفحة تحويل JavaScript مع كوكي (`redirect_...`)؛ يُتبع التحويل مرة واحدة ثم يُعاد الطلب. حائط إثبات العمل (Anubis) لا يُهاجَم، ويُسجَّل المستودع كغير مقاس.

### بناء اللقطة — `build_snapshot.py`
- يدمج القائمة مع الردود، ويحسب لكل مستودع: `ds` (المجموعات)، `ds_src` (`api` أو `page` أو `registry` أو `null`)، `files`، `downloads`، `version`، `monthly`، `by_country`، `text_egypt`.
- يبني السلسلة الشهرية للشبكة: مجموع المستودعات التي تنشر سلسلة، بقيمة آخر شهر معروف لكل مستودع.
- يبني تجميعات الدول والقارات وقائمة النظراء ومجموع مصر.
- **قاعدة صارمة:** لا تقدير. المستودع بلا رقم يبقى `null` ويُستبعد من كل مجموع.

### المحرك — `build/app.js`
يُقسَّم إلى أحد عشر جزءاً مرقّماً في الملف نفسه:
1. البيانات واللغة والتنسيق والأحصاءات الصغيرة (`median`, `mean`, `pearson`, `hhi`).
2. الرسوم: `svgLine` و`svgBars` مكتوبة يدوياً بلا أي مكتبة، والأعمدة تبدأ من الصفر دائماً.
3. `EX` — شروح الشاشات والتحكمات.
4. الهيكل: التبويبات، اللغة، الافتراضية المحفوظة، التوجيه بالـ hash.
5. شاشة النظرة العامة.
6. شاشة السلاسل: `yearlySeries` مع خمس سلاسل، و`missingMonths`.
7. شاشة المقارنة.
8. شاشة المحاكاة: `simBase`، `projSeries`، `repoRate`، وجدول السيناريوهات.
9. التحليلات: `sec()` و`ana()` و`anaCard` والبحث.
10. المصادر والمنهج: `failGroups` تجمع أسباب عدم الرد.
11. CSV، `render()`، الأحداث، `boot()`، `selfTest()`.

**نقاط مهمة:**
- `shiftsOf()` و`SHIFTS` و`adjAt()` — كشف إعادة العدّ: أي زيادة شهرية أكبر من `max(200, 30% من الشهر السابق)` تُعتبر إعادة عدّ، تُطرح من النمو ولا تُطرح من المستوى المنشور.
- `t(ar, en)` كل نص. لا نص مكتوب خارجها.
- `explainHtml` يبني كتلة «شرح مبسط» بأربعة أقسام، وتعمل حتى لو نقص حقل.
- `selfTest()` يعمل عند `?selftest=1`: يمر على الشاشات في اللغتين، يفتح كل شرح، يجرّب كل تحكم، ويكتب النتيجة في `<pre id="selftest">`.

### التحليلات — `build/ana/*.js`
كل ملف يبدأ بـ`sec(...)` مرة واحدة (أول ملف في القسم)، ثم سلسلة `ana({...})`.
```js
ana({ sec: "eg",
  t: ["العنوان بالعربي", "Title in English"],
  s: ["سطر توضيحي", "One-line subtitle"],
  ex: { what: [ar, en], ana: [ar, en], where: [ar, en], why: [ar, en] },
  run: function () {
    // كل الأرقام تُحسب هنا وقت العرض
    return { html: figs([...]), f: "formula with numbers", as: "assumption", cn: "conclusion" };
  }});
```
- `figs([[label, value, unit, note], ...])` كروت أرقام.
- `f` معادلة نصية بأرقامها الحقيقية.
- `as` الافتراض.
- `cn` الخلاصة، ويجب أن تقول ماذا يعني الرقم.
- الترتيب: الملفات تُقرأ بالاسم المرتب، فترقيم التحليلات يتبع ترتيب الملفات: `10a, 10b, 20a, … 90b`.
- لإضافة تحليل: أضف `ana({...})` في نهاية ملف القسم، ثم `python3 build/build.py`. الترقيم يُعاد تلقائياً.

### التحقق — `verify.py`
1. يعيد حساب 34 رقماً من `data/probe_cache` و`data/registry.json` و`data/egypt_detail.json` بكود مستقل تماماً عن التطبيق.
2. يعيد سؤال 9 مستودعات مباشرة ويقارن بالرقم المخزّن.
3. يشغّل Chrome بلا واجهة على الملف، يقرأ DOM الناتج، ويتأكد أن كل رقم محسوب يظهر داخل التحليل الذي يدّعيه.
4. يكتب `data/verification.json` ويطبع الملخص.

### كيف تعيد البناء من الصفر
```bash
python3 probe.py            # قد يحتاج عدة جولات: كل جولة تكمل من الكاش
python3 probe.py --collect
python3 egypt_detail.py
python3 build_snapshot.py
python3 build/build.py
python3 verify.py
```

---

## English

### How the single file is built
```
python3 build_snapshot.py     # 1. the list and the repository APIs → data/snapshot.json
python3 build/build.py        # 2. snapshot + shell + app.js + ana/*.js → app/Dataverse.html
```
`build/build.py` reads `data/snapshot.json` (injected into `<script id="dv-data">`), `build/shell.html` (markers `/*__DATA__*/` and `/*__APPJS__*/`), and `build/app.js` (marker `/*__ANALYSES__*/` replaced by `build/ana/*.js` in name order), then writes `app/Dataverse.html`.

### Data files
| File | Contents | Produced by |
|---|---|---|
| `data/registry.json` | 152 repositories: name, country, continent, launch year, description, URL | read from Explore the Dataverse |
| `data/registry_map.json` | the same list plus each repository's statistics as printed on the page (the fallback source) | same |
| `data/probe_cache/NNN.json` | each repository's response as received: version, datasets, files, downloads, monthly series, country facets, per-request status | `probe.py` |
| `data/probe_raw.json` | the cache collected into one file | `probe.py --collect` |
| `data/egypt_detail.json` | the details of every dataset naming Egypt | `egypt_detail.py` |
| `data/snapshot.json` | the final snapshot the app embeds | `build_snapshot.py` |
| `data/verification.json` | the verification result | `verify.py` |

### Probing — `probe.py`
- For each repository, once per endpoint: `/api/info/version`, `/api/info/metrics/datasets`, `/files`, `/downloads`, `/datasets/monthly`, then `fq=country:<C>` for seven countries, then `q=Egypt`.
- Every result is written to `data/probe_cache/NNN.json` as it arrives, so a re-run resumes where it stopped.
- Failures are recorded with their own text (`HTTP 403`, `TimeoutError`, `not-json`) and never replaced by a value.
- `sess.py` handles one special case: some hosts answer with a JavaScript cookie-redirect page (`redirect_...`); the redirect is followed once and the request repeated. A proof-of-work wall (Anubis) is not attacked; that repository is recorded as unmeasured.

### Building the snapshot — `build_snapshot.py`
- Merges the list with the responses and sets for each repository: `ds` (datasets), `ds_src` (`api`, `page`, `registry` or `null`), `files`, `downloads`, `version`, `monthly`, `by_country`, `text_egypt`.
- Builds the network monthly series: the sum over repositories that publish one, carrying each repository's last known value forward.
- Builds country and continent aggregates, the peer list, and the Egypt total.
- **Hard rule:** no estimation. A repository without a figure stays `null` and is excluded from every sum.

### The engine — `build/app.js`
Eleven numbered parts in the file itself:
1. Data, language, formatting, small statistics (`median`, `mean`, `pearson`, `hhi`).
2. Charts: `svgLine` and `svgBars` written by hand with no library; bars always start at zero.
3. `EX` — explanations for screens and controls.
4. Shell: tabs, language, saved default, hash routing.
5. Overview.
6. Series: `yearlySeries` with five series, and `missingMonths`.
7. Comparison.
8. Simulation: `simBase`, `projSeries`, `repoRate`, and the scenario table.
9. Analyses: `sec()`, `ana()`, `anaCard`, and search.
10. Sources and method: `failGroups` groups the refusal reasons.
11. CSV, `render()`, events, `boot()`, `selfTest()`.

**Key points:**
- `shiftsOf()`, `SHIFTS`, `adjAt()` — re-count detection: any monthly rise above `max(200, 30% of the previous month)` is treated as a re-count, removed from growth but kept in the published level.
- `t(ar, en)` wraps every string; no text lives outside it.
- `explainHtml` builds the plain explanation with four parts and tolerates a missing part.
- `selfTest()` runs on `?selftest=1`: every screen in both languages, every explanation opened, every control exercised, result written to `<pre id="selftest">`.

### The analyses — `build/ana/*.js`
Each section's first file calls `sec(...)` once, then a series of `ana({...})`:
```js
ana({ sec: "eg",
  t: ["Arabic title", "English title"],
  s: ["Arabic subtitle", "English subtitle"],
  ex: { what: [ar, en], ana: [ar, en], where: [ar, en], why: [ar, en] },
  run: function () {
    // every figure is computed here, at render time
    return { html: figs([...]), f: "formula with numbers", as: "assumption", cn: "conclusion" };
  }});
```
- `figs([[label, value, unit, note], ...])` renders figure cards.
- `f` is the formula with its real numbers.
- `as` is the assumption.
- `cn` is the conclusion, and it must say what the figure means.
- Ordering: files are read in name order, so numbering follows `10a, 10b, 20a, … 90b`. To add an analysis, append `ana({...})` to a section file and rebuild; numbering is reassigned automatically.

### Verification — `verify.py`
1. Recomputes 34 figures from `data/probe_cache`, `data/registry.json` and `data/egypt_detail.json` with code independent of the app.
2. Re-queries 9 repositories live and compares with the stored figure.
3. Runs headless Chrome on the file, reads the resulting DOM, and confirms every recomputed figure appears inside the analysis that claims it.
4. Writes `data/verification.json` and prints the summary.

### Rebuild from scratch
```bash
python3 probe.py            # may need several rounds; each resumes from the cache
python3 probe.py --collect
python3 egypt_detail.py
python3 build_snapshot.py
python3 build/build.py
python3 verify.py
```
