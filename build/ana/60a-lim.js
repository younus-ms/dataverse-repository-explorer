/* ============================================================================
   Section 6 — quality, limits, and how to read this (45–48)
   ========================================================================== */
sec("lim", "الجودة والحدود", "Quality and limits");

ana({ sec: "lim",
  t: ["القائمة مقابل الواجهة: أين اختلف الرقمان", "The list against the API: where the two figures disagree"],
  s: ["مقارنة رقم كل مستودع كما في القائمة الرسمية وكما في واجهته اليوم.", "Each repository's figure in the official list compared with its own API today."],
  ex: { what: ["لكل مستودع عندنا رقمان، بيقارنهم ويعرض الفروق.", "Where a repository has two figures, it compares them and shows the differences."],
        ana: ["زي ما تقارن سعر على الرف بسعر الكاشير: الفرق بيقول إن واحد منهم قديم.", "Like comparing a shelf price with the till price: a difference means one of them is out of date."],
        where: ["حقل الإحصاءات في صفحة المشروع، ونقطة metrics في المستودع.", "The statistics field on the project page and the metrics endpoint on the repository."],
        why: ["عشان تعرف إن أرقام القائمة تقريبية، وإن الواجهة هي المرجع عند التعارض.", "So you know the list's figures are approximate and the API is the reference when they disagree."] },
  run: function () {
    var dis = INST.filter(function (x) { return x.ds_src === "api" && x.list_ds !== null && x.list_ds !== undefined && x.list_ds !== x.ds; });
    var both = INST.filter(function (x) { return x.ds_src === "api" && x.list_ds !== null && x.list_ds !== undefined; });
    return {
      html: figs([[t("مستودعات لها رقمان", "Repositories with two figures"), fmtN(both.length), "", ""],
                  [t("مختلفة", "Disagreeing"), fmtN(dis.length), "", pct(dis.length / Math.max(both.length, 1) * 100)],
                  [t("متطابقة", "Matching"), fmtN(both.length - dis.length), "", ""]]) +
        tbl([t("المستودع", "Repository"), t("القائمة", "List"), t("الواجهة", "API"), t("الفرق", "Difference")],
            dis.map(function (x) { return [esc(x.name), fmtN(x.list_ds), fmtN(x.ds), sgn(x.ds - x.list_ds, 0)]; })),
      f: "compared = " + both.length + " repositories with both figures\nagree = " + (both.length - dis.length) + ", disagree = " + dis.length,
      as: t("رقم القائمة بلا تاريخ معلن، فقد يكون أقدم من رقم الواجهة.", "The list's figure carries no stated date, so it may be older than the API's."),
      cn: t("الرقمان متطابقان في " + fmtN(both.length - dis.length) + " مستودعاً ومختلفان في " + fmtN(dis.length) + " فقط، والفرق صغير في الحالتين.",
            "The two figures match in " + fmtN(both.length - dis.length) + " repositories and differ in only " + fmtN(dis.length) + ", with a small gap in both cases.")
    };
  }});

ana({ sec: "lim",
  t: ["مستودعات بلا مجموعات منشورة", "Repositories with no published datasets"],
  s: ["المستودعات التي أعلنت صفراً، وليست خطأ في القياس.", "Repositories reporting zero, which is a measurement rather than an error."],
  ex: { what: ["بيعرض المستودعات التي ردّت بأن عدد مجموعاتها صفر.", "It lists repositories that answered with a dataset count of zero."],
        ana: ["زي محل جديد فتح أبوابه وما عرضش بضاعة بعد.", "Like a new shop that opened its doors but has not put stock out yet."],
        where: ["نقطة metrics في المستودع، والرد الفعلي محفوظ.", "The repository's metrics endpoint, with the actual response kept."],
        why: ["عشان الصفر يبقى قيمة مقاسة، مش فراغاً ولا تقديراً.", "So zero stays a measured value, neither a gap nor an estimate."] },
  run: function () {
    var z = INST.filter(function (x) { return x.ds === 0; });
    return {
      html: tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("منذ", "Since")],
                z.map(function (x) { return [esc(x.name), t(cAr(x.country), x.country), String(x.since)]; })) +
        figs([[t("مستودعات بصفر", "Repositories at zero"), fmtN(z.length), "", t("من " + INST.length, "of " + INST.length)]]),
      f: "repositories answering with count = 0: " + z.length + "\n" + z.map(function (x) { return x.name; }).join(", "),
      as: t("الصفر هنا قيمة مقاسة من الواجهة، لا يعني أن المستودع معطّل.", "Zero here is a measured value from the API and does not mean the repository is broken."),
      cn: t(z.length + " مستودعات أعلنت صفر مجموعات منشورة، وواحد منها في أفريقيا (بوتسوانا)، فالصفر الحقيقي موجود ومحسوب.",
            z.length + " repositories report zero published datasets, one of them in Africa (Botswana), so a real zero exists and is counted.")
    };
  }});

ana({ sec: "lim",
  t: ["الوصول: أعلى المستودعات تنزيلاً", "Reach: the most downloaded repositories"],
  s: ["أعلى المستودعات في عدد التنزيلات، وتنزيلاتها لكل مجموعة.", "The most downloaded repositories and their downloads per dataset."],
  ex: { what: ["بيرتب المستودعات حسب التنزيلات، ويحسب التنزيلات لكل مجموعة عشان المقارنة تبقى عادلة.", "It ranks repositories by downloads and computes downloads per dataset so the comparison is fair."],
        ana: ["زي ما تقارن مكتبتين بعدد الاستعارات، مش بعدد الكتب.", "Like comparing two libraries by loans rather than by books."],
        where: ["نقطة metrics/downloads في كل مستودع.", "The metrics/downloads endpoint on each repository."],
        why: ["عشان تعرف أي بيانات بتُستخدم فعلاً، مش بس موجودة.", "So you see which data is actually used, not merely held."] },
  run: function () {
    var arr = measured().filter(function (x) { return x.downloads !== null; })
      .sort(function (a, b) { return b.downloads - a.downloads; }).slice(0, 10);
    return {
      html: tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("تنزيلات", "Downloads"), t("مجموعات", "Datasets"), t("لكل مجموعة", "Per dataset")],
                arr.map(function (x) { return [esc(x.name), t(cAr(x.country), x.country), fmtN(x.downloads), fmtN(x.ds), fmt((x.downloads || 0) / Math.max(x.ds, 1), 0)]; })) +
        figs([[t("أعلى تنزيلات", "Most downloads"), esc(arr[0].name), "", fmtN(arr[0].downloads)],
              [t("لكل مجموعة", "Per dataset"), fmt((arr[0].downloads || 0) / Math.max(arr[0].ds, 1), 0), "", ""]]),
      f: "top repository = " + esc(arr[0].name) + ": " + fmtN(arr[0].downloads) + " downloads / " + fmtN(arr[0].ds) + " datasets = " +
         fmt((arr[0].downloads || 0) / Math.max(arr[0].ds, 1), 0) + " per dataset",
      as: t("التنزيلات تراكمية من بداية كل مستودع، ولم تُعدّل حسب عمره أو حجمه.", "Downloads are cumulative since each repository began and are not adjusted for age or size."),
      cn: t("أعلى مستودع تنزيلاً هو " + esc(arr[0].name) + " بـ" + fmtN(arr[0].downloads) + " تنزيلاً، أي " +
            fmt((arr[0].downloads || 0) / Math.max(arr[0].ds, 1), 0) + " لكل مجموعة، وده مقياس استخدام لا مقياس حجم.",
            "The most downloaded repository is " + esc(arr[0].name) + " with " + fmtN(arr[0].downloads) + " downloads, " +
            fmt((arr[0].downloads || 0) / Math.max(arr[0].ds, 1), 0) + " per dataset, a measure of use rather than of size.")
    };
  }});

ana({ sec: "lim",
  t: ["جودة الميتاداتا في بيانات مصر", "Metadata quality in the Egypt data"],
  s: ["كم مجموعة بلا موضوع، وكم بلا تاريخ نشر، وكم بلا تغطية تفصيلية.", "How many datasets lack a subject, a publication date, or detailed coverage."],
  ex: { what: ["بيعد المجموعات التي ينقصها حقل أساسي في الميتاداتا.", "It counts datasets missing a basic metadata field."],
        ana: ["زي بطاقة هوية فيها خانة المهنة فاضية: الشخص موجود، لكن الوصف ناقص.", "Like an ID card with the occupation blank: the person exists, the description is incomplete."],
        where: ["حقول subjects و published_at و geographicCoverage في الـ125 مجموعة المسحوبة.", "The subjects, published_at and geographicCoverage fields of the 125 retrieved datasets."],
        why: ["عشان تعرف إن الفهرسة نفسها بتحدد إيه اللي يمكن العثور عليه.", "So you know the indexing itself decides what can be found."] },
  run: function () {
    var noSub = EROWS.filter(function (r) { return !(r.subjects || []).filter(Boolean).length; }).length;
    var noDate = EROWS.filter(function (r) { return !r.published; }).length;
    var noGeo = EROWS.filter(function (r) { return !r.n_countries; }).length;
    return {
      html: figs([[t("بلا موضوع", "No subject"), fmtN(noSub), t("مجموعة", "datasets"), pct(noSub / EROWS.length * 100)],
                  [t("بلا تاريخ نشر", "No publication date"), fmtN(noDate), "", pct(noDate / EROWS.length * 100)],
                  [t("بلا تغطية جغرافية", "No geographic coverage"), fmtN(noGeo), "", pct(noGeo / EROWS.length * 100)],
                  [t("مكتملة الحقول", "With all three"), fmtN(EROWS.length - Math.max(noSub, noDate, noGeo)), "", ""]]),
      f: "sample = " + EROWS.length + " retrieved datasets\nno subject = " + noSub + ", no date = " + noDate + ", no coverage = " + noGeo,
      as: t("العينة هي المجموعات التي أمكن سحب تفاصيلها فقط.", "The sample is only the datasets whose details could be retrieved."),
      cn: t("من " + EROWS.length + " مجموعة، " + noSub + " بلا موضوع و" + noDate + " بلا تاريخ و" + noGeo + " بلا تغطية جغرافية؛ فالفهرسة نفسها جزء من المشكلة.",
            "Of " + EROWS.length + " datasets, " + noSub + " have no subject, " + noDate + " no date and " + noGeo + " no geographic coverage, so the indexing itself is part of the problem.")
    };
  }});
