/* ============================================================================
   Section 4 continued (32–36)
   ========================================================================== */
ana({ sec: "eg",
  t: ["موضوعات بيانات مصر", "What the Egypt data is about"],
  s: ["توزيع الموضوعات على المجموعات التي تذكر مصر.", "The subject spread across datasets naming Egypt."],
  ex: { what: ["بيعد كل موضوع (subject) في ميتاداتا المجموعات ويحسب نصيبه.", "It counts each subject in the datasets' metadata and computes its share."],
        ana: ["زي ما تصنّف كتب مكتبة على الرفوف: اجتماعيات، بيئة، زراعة.", "Like sorting a library's books onto shelves: social sciences, environment, agriculture."],
        where: ["حقل subjects لكل مجموعة من الـ125 المسحوبة.", "The subjects field of each of the 125 retrieved datasets."],
        why: ["عشان تعرف نوع البيانات المتاح عن مصر، وبالتالي نوع الأسئلة اللي ممكن تتحل.", "So you know what kind of data on Egypt exists, and therefore what questions can be answered."] },
  run: function () {
    var c = {};
    EROWS.forEach(function (r) { (r.subjects || []).forEach(function (s) { if (s) c[s] = (c[s] || 0) + 1; }); });
    var ks = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
    var none = EROWS.filter(function (r) { return !(r.subjects || []).filter(Boolean).length; }).length;
    return {
      html: svgBars(ks.map(function (k) { return { label: k, v: c[k], note: pct(c[k] / EROWS.length * 100), color: COLORS[3] }; }), { ml: 260 }) +
        figs([[t("موضوعات مختلفة", "Distinct subjects"), fmtN(ks.length), "", ""],
              [t("الأكثر", "Most common"), ks[0], "", c[ks[0]] + t(" مجموعة", " datasets")],
              [t("بلا موضوع", "Without a subject"), fmtN(none), t("مجموعة", "datasets"), ""]]),
      f: "count(subject) over " + EROWS.length + " retrieved datasets\nmost common = " + ks[0] + " in " + c[ks[0]] + " (" + pct(c[ks[0]] / EROWS.length * 100) + ")",
      as: t("المجموعة قد تحمل أكثر من موضوع، فالمجموع أكبر من عدد المجموعات.", "A dataset can carry several subjects, so the total exceeds the number of datasets."),
      cn: t("الموضوع الغالب " + ks[0] + " (" + c[ks[0]] + " مجموعة)، وبعده " + (ks[1] || "—") + " (" + (c[ks[1]] || 0) + ")؛ فالبيانات المتاحة عن مصر اجتماعية وبيئية بالأساس.",
            "The leading subject is " + ks[0] + " (" + c[ks[0]] + " datasets), then " + (ks[1] || "—") + " (" + (c[ks[1]] || 0) + "), so the available data on Egypt is mainly social and environmental.")
    };
  }});

ana({ sec: "eg",
  t: ["فجوة الميتاداتا: النص مقابل الفلتر", "The metadata gap: text versus filter"],
  s: ["مقارنة بين مجموعات يذكر نصها مصر ومجموعات تسمّي مصر في تغطيتها الجغرافية.", "A comparison between datasets whose text mentions Egypt and datasets naming Egypt in geographic coverage."],
  ex: { what: ["بيقارن رقمين: نتيجة البحث النصّي عن «Egypt»، ونتيجة فلتر الدولة. الفرق يقيس مجموعات تتكلم عن مصر ولا تسمّيها في حقل الدولة.", "It compares two figures: a text search for Egypt and the country filter. The gap measures datasets that discuss Egypt without naming it in the country field."],
        ana: ["زي كتب عن مصر مكتوب في عنوانها «الشرق الأوسط» بدل «مصر»: موجودة، لكن الفهرس ما يلاقيهاش.", "Like books about Egypt titled the Middle East instead of Egypt: they exist, but the index does not find them."],
        where: ["طلبان مختلفان لكل مستودع: q=Egypt و fq=country:Egypt.", "Two different requests per repository: q=Egypt and fq=country:Egypt."],
        why: ["عشان تعرف إن أي رقم من فلتر الدولة هو حد أدنى، والفجوة بتقيس جودة الفهرسة.", "So you know any country-filter figure is a minimum, and the gap measures how well the metadata is indexed."] },
  run: function () {
    var txt = INST.reduce(function (s, x) { return s + (x.text_egypt || 0); }, 0);
    var fac = EGY.facet_total;
    return {
      html: figs([[t("بحث نصّي", "Text search"), fmtN(txt), t("مجموعة", "datasets"), t("q=Egypt", "q=Egypt")],
                  [t("فلتر الدولة", "Country filter"), fmtN(fac), t("مجموعة", "datasets"), t("fq=country:Egypt", "fq=country:Egypt")],
                  [t("الفجوة", "The gap"), fmtN(txt - fac), t("مجموعة", "datasets"), pct((txt - fac) / Math.max(fac, 1) * 100) + t(" من الفلتر", " of the filter")]]),
      f: "text search total = " + fmtN(txt) + "\ncountry filter total = " + fmtN(fac) + "\ngap = " + fmtN(txt - fac) + " datasets (" + pct((txt - fac) / Math.max(fac, 1) * 100) + " more than the filter)",
      as: t("البحث النصّي يشمل أيضاً ذكر مصر عرضاً في نص لا يخصها؛ فالفجوة حد أعلى للفقد، مش حد أدنى.", "The text search also catches incidental mentions, so the gap is an upper bound on what the filter misses, not a lower bound."),
      cn: t("البحث النصّي يجد " + fmtN(txt) + " مجموعة مقابل " + fmtN(fac) + " بالفلتر، أي " + fmtN(txt - fac) +
            " مجموعة تتكلم عن مصر ولا تسمّيها في حقل الدولة. الفلتر أدق، والنص أوسع.",
            "The text search finds " + fmtN(txt) + " datasets against " + fmtN(fac) + " by the filter, so " + fmtN(txt - fac) +
            " discuss Egypt without naming it in the country field. The filter is precise; the text is wider.")
    };
  }});

ana({ sec: "eg",
  t: ["ترتيب مصر بين الدول المقارنة", "Egypt's rank among the comparison countries"],
  s: ["ترتيب السبع دول حسب عدد المجموعات التي تسمّي كل دولة.", "The seven countries ranked by datasets naming each."],
  ex: { what: ["بيرتب الدول السبع حسب عدد المجموعات التي تذكر كل دولة في تغطيتها.", "It ranks the seven countries by how many datasets name each in coverage."],
        ana: ["زي لوحة ترتيب: كل دولة بعددها، والترتيب بيوضح الفرق بسرعة.", "Like a scoreboard: each country with its count, and the order shows the gap quickly."],
        where: ["فلتر الدولة لكل دولة من السبع، في المستودعات التي ردّت.", "The country filter for each of the seven, across repositories that answered."],
        why: ["عشان تعرف موقع مصر بالنسبة لجيرانها في البيانات المتاحة عن المنطقة.", "So you know where Egypt stands against its neighbours in available data about the region."] },
  run: function () {
    var arr = PEERLIST.map(function (c) { return [c, peerTotal(c), peerHolders(c)]; }).sort(function (a, b) { return b[1] - a[1]; });
    var rank = 0;
    arr.forEach(function (r, i) { if (r[0] === "Egypt") rank = i + 1; });
    return {
      html: svgBars(arr.map(function (r) { return { label: t(cAr(r[0]), r[0]), v: r[1], note: r[2] + t(" مستودعاً", " repos"), color: r[0] === "Egypt" ? COLORS[2] : COLORS[1] }; }), { ml: 150 }) +
        figs([[t("ترتيب مصر", "Egypt's rank"), String(rank) + " / 7", "", ""],
              [t("مجموعات مصر", "Egypt's datasets"), fmtN(peerTotal("Egypt")), "", ""],
              [t("الأعلى", "Highest"), t(cAr(arr[0][0]), arr[0][0]), "", fmtN(arr[0][1]) + t(" مجموعة", " datasets")]]),
      f: "ranked by datasets naming each country\n" + arr.map(function (r, i) { return (i + 1) + ". " + r[0] + " " + r[1]; }).join("\n"),
      as: t("العدد يعتمد على تسمية الدولة في الميتاداتا، لا على حجم البحث العلمي فيها.", "The count depends on naming the country in metadata, not on the volume of research there."),
      cn: t("مصر في المرتبة " + rank + " من سبع بـ" + fmtN(peerTotal("Egypt")) + " مجموعة، مقابل " + fmtN(arr[0][1]) + " لـ" + t(cAr(arr[0][0]), arr[0][0]) + ".",
            "Egypt ranks " + rank + " of seven with " + fmtN(peerTotal("Egypt")) + " datasets, against " + fmtN(arr[0][1]) + " for " + t(cAr(arr[0][0]), arr[0][0]) + ".")
    };
  }});

ana({ sec: "eg",
  t: ["كثافة بيانات مصر داخل المستودعات", "The density of Egypt data inside repositories"],
  s: ["عدد المجموعات التي تذكر مصر لكل 10 آلاف مجموعة في المستودع الحامل لها.", "Datasets naming Egypt per 10,000 datasets in the repositories holding them."],
  ex: { what: ["لكل مستودع يحمل بيانات مصر، بيحسب نسبة هذه المجموعات من حجمه، عشان المقارنة تبقى عادلة.", "For each repository holding Egypt data it computes that share of its own size, so the comparison is fair."],
        ana: ["زي ما تقارن مكتبة كبيرة فيها عشرة كتب عن مصر بمكتبة صغيرة فيها عشرة: النسبة مختلفة تماماً.", "Like comparing a large library with ten books on Egypt to a small one with ten: the share is completely different."],
        where: ["عدد المجموعات التي تذكر مصر ÷ حجم المستودع المقاس × 10,000.", "Datasets naming Egypt divided by the repository's measured size, times 10,000."],
        why: ["عشان ما تخلطش بين الحجم المطلق والاهتمام النسبي.", "So you do not confuse absolute volume with relative attention."] },
  run: function () {
    var arr = INST.filter(function (x) { return x.by_country && x.by_country.Egypt && x.ds; })
      .map(function (x) { return [x.name, x.by_country.Egypt, x.ds, x.by_country.Egypt / x.ds * 10000]; })
      .sort(function (a, b) { return b[3] - a[3]; });
    return {
      html: svgBars(arr.map(function (r) { return { label: r[0].length > 30 ? r[0].slice(0, 29) + "…" : r[0], v: Math.round(r[3] * 10) / 10, note: fmtN(r[1]) + " / " + fmtN(r[2]), color: COLORS[3] }; }), { ml: 230 }) +
        figs([[t("أعلى كثافة", "Highest density"), arr[0][0], "", fmt(arr[0][3], 1) + t(" لكل 10 آلاف", " per 10,000")],
              [t("أدناها", "Lowest"), arr[arr.length - 1][0], "", fmt(arr[arr.length - 1][3], 2) + t(" لكل 10 آلاف", " per 10,000")]]),
      f: "density = Egypt datasets / repository datasets × 10,000\n" +
         arr.slice(0, 4).map(function (r) { return r[0] + ": " + fmtN(r[1]) + " / " + fmtN(r[2]) + " × 10,000 = " + fmt(r[3], 1); }).join("\n"),
      as: t("الكثافة تخص المستودعات الحاملة فقط، ومش مقياساً لاهتمام الدولة.", "The density covers only the repositories that hold such data and is not a measure of a country's attention."),
      cn: t("أعلى كثافة عند " + arr[0][0] + " (" + fmt(arr[0][3], 1) + " لكل 10 آلاف)، وأدناها عند " + arr[arr.length - 1][0] + " (" + fmt(arr[arr.length - 1][3], 2) + ").",
            "The highest density is at " + arr[0][0] + " (" + fmt(arr[0][3], 1) + " per 10,000) and the lowest at " + arr[arr.length - 1][0] + " (" + fmt(arr[arr.length - 1][3], 2) + ").")
    };
  }});

ana({ sec: "eg",
  t: ["حجم ملفات بيانات مصر وأكبر مجموعاتها", "The file volume of Egypt data and its largest datasets"],
  s: ["مجموع الملفات في المجموعات التي تذكر مصر، وأكبر خمس مجموعات.", "Total files in datasets naming Egypt, and the five largest."],
  ex: { what: ["بيجمع عدد الملفات في المجموعات المسحوبة، ويعرض أكبر خمس حسب عدد الملفات.", "It adds the file counts of the retrieved datasets and lists the five largest by file count."],
        ana: ["زي ما توزن مكتبة بعدد الكتب ولا عدد الأرفف: المجموعة الواحدة ممكن تكون مئات الملفات.", "Like weighing a library by books or by shelves: one dataset can be hundreds of files."],
        where: ["حقل fileCount في نتائج البحث لكل مجموعة.", "The fileCount field in each dataset's search result."],
        why: ["عشان تعرف إن عدد المجموعات مش مقياس كافٍ لحجم ما هو متاح.", "So you know dataset count alone is not enough to describe what is available."] },
  run: function () {
    var files = EROWS.reduce(function (s, r) { return s + (r.files || 0); }, 0);
    var top = EROWS.slice().sort(function (a, b) { return (b.files || 0) - (a.files || 0); }).slice(0, 5);
    return {
      html: figs([[t("مجموع الملفات", "Total files"), fmtN(files), t("ملفاً", "files"), t("في " + EROWS.length + " مجموعة", "in " + EROWS.length + " datasets")],
                  [t("المتوسط لكل مجموعة", "Average per dataset"), fmt(files / EROWS.length, 0), t("ملفاً", "files"), ""],
                  [t("أكبر مجموعة", "Largest dataset"), fmtN(top[0].files || 0), t("ملفاً", "files"), esc(top[0].name || "")]]) +
        tbl([t("المجموعة", "Dataset"), t("المستودع", "Repository"), t("ملفات", "Files"), t("دول", "Countries")],
            top.map(function (r) { return [esc((r.name || "").slice(0, 90)), esc(r.inst), r.files || 0, r.n_countries]; })),
      f: "total files = Σ fileCount = " + fmtN(files) + " over " + EROWS.length + " datasets\n" +
         "average = " + fmtN(files) + " / " + EROWS.length + " = " + fmt(files / EROWS.length, 0),
      as: t("عدد الملفات كما يعلنه المستودع، وقد يشمل ملفات توثيق وبيانات وصفية.", "File counts are as the repository states and can include documentation and metadata files."),
      cn: t("بيانات مصر المسحوبة تضم " + fmtN(files) + " ملفاً في " + EROWS.length + " مجموعة، بمتوسط " + fmt(files / EROWS.length, 0) + " ملفاً للمجموعة.",
            "The retrieved Egypt data holds " + fmtN(files) + " files across " + EROWS.length + " datasets, an average of " + fmt(files / EROWS.length, 0) + " files each.")
    };
  }});
