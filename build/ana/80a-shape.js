/* ============================================================================
   Section 8 — size, ratios and activity (62–72)
   ========================================================================== */
sec("shape", "الحجم والنشاط", "Size and activity");

function atMonth(ms, ym) { var v = null; ms.forEach(function (p) { if (p[0] <= ym) v = p[1]; }); return v; }
function deposits12(x) {
  if (!x.monthly || !x.monthly.length) return null;
  var last = x.monthly[x.monthly.length - 1][0];
  var prev = (Number(last.slice(0, 4)) - 1) + "-" + last.slice(5, 7);
  var a = atMonth(x.monthly, last), b = atMonth(x.monthly, prev);
  return (a === null || b === null) ? null : a - b;
}

ana({ sec: "shape",
  t: ["الملفات لكل مجموعة: أعلى وأدنى مستودع", "Files per dataset: the highest and lowest repositories"],
  s: ["خمسة مستودعات بأعلى كثافة ملفات وخمسة بأدناها.", "Five repositories with the highest file density and five with the lowest."],
  ex: { what: ["بيقسم عدد الملفات على عدد المجموعات في كل مستودع ويرتب النتيجة.", "It divides each repository's files by its datasets and ranks the result."],
        ana: ["زي ما تقيس عدد الصفحات لكل كتاب في مكتبة: فيه مجلدات ضخمة وفيه أوراق مفردة.", "Like pages per book in a library: some are huge volumes, some single sheets."],
        where: ["نقطتا metrics/files و metrics/datasets في كل مستودع.", "The metrics/files and metrics/datasets endpoints on each repository."],
        why: ["عشان تعرف إن كلمة «مجموعة» تغطي أحجاماً مختلفة جداً.", "So you see the word dataset covers very different sizes."] },
  run: function () {
    var m = measured().filter(function (x) { return x.files !== null && x.ds > 0; })
      .map(function (x) { return [x.name, x.ds, x.files, x.files / x.ds]; });
    var hi = m.slice().sort(function (a, b) { return b[3] - a[3]; }).slice(0, 5);
    var lo = m.slice().sort(function (a, b) { return a[3] - b[3]; }).slice(0, 5);
    return {
      html: figs([[t("أعلى كثافة", "Highest density"), fmt(hi[0][3], 0), t("ملفاً لكل مجموعة", "files per dataset"), esc(hi[0][0])],
                  [t("أدنى كثافة", "Lowest density"), fmt(lo[0][3], 1), "", esc(lo[0][0])],
                  [t("متوسط الشبكة", "Network average"), fmt(sumFiles() / sumDs(), 1), "", ""]]) +
        tbl([t("المستودع", "Repository"), t("مجموعات", "Datasets"), t("ملفات", "Files"), t("لكل مجموعة", "Per dataset")],
            hi.concat(lo).map(function (r) { return [esc(r[0]), fmtN(r[1]), fmtN(r[2]), fmt(r[3], 1)]; })),
      f: "files per dataset = files / datasets\n" +
         hi.slice(0, 3).map(function (r) { return r[0] + ": " + fmtN(r[2]) + " / " + fmtN(r[1]) + " = " + fmt(r[3], 1); }).join("\n"),
      as: t("الملفات تشمل ملفات التوثيق والبيانات الوصفية.", "Files include documentation and metadata files."),
      cn: t("الفارق بين أعلى كثافة (" + fmt(hi[0][3], 0) + " ملفاً لكل مجموعة) وأدناها (" + fmt(lo[0][3], 1) +
            ") يعني أن مقارنة المستودعات بعدد المجموعات وحدها مضللة.",
            "The gap between the highest density (" + fmt(hi[0][3], 0) + " files per dataset) and the lowest (" + fmt(lo[0][3], 1) +
            ") means comparing repositories by dataset count alone misleads.")
    };
  }});

ana({ sec: "shape",
  t: ["الإنتاجية: مجموعات لكل سنة من عمر المستودع", "Productivity: datasets per year of age"],
  s: ["أعلى وأدنى مستودع في عدد المجموعات مقسوماً على عمره.", "The highest and lowest repositories by datasets divided by age."],
  ex: { what: ["بيقسم حجم كل مستودع على عدد سنينه منذ التأسيس.", "It divides each repository's size by its years since launch."],
        ana: ["زي ما تقيس إنتاج مصنع بالسنة، مش بالإجمالي.", "Like measuring a factory's output per year rather than in total."],
        where: ["سنة التأسيس من القائمة، والحجم من الواجهة.", "Launch year from the list, size from the API."],
        why: ["عشان تفرّق بين مستودع كبير لأنه قديم ومستودع كبير لأنه نشط.", "So you tell apart a repository that is large because it is old from one that is large because it is active."] },
  run: function () {
    var m = measured().filter(function (x) { return x.since < 2026; })
      .map(function (x) { return [x.name, x.ds, 2026 - x.since, x.ds / (2026 - x.since)]; });
    var hi = m.slice().sort(function (a, b) { return b[3] - a[3]; }).slice(0, 5);
    var med = median(m.map(function (r) { return r[3]; }));
    return {
      html: figs([[t("الوسيط", "Median"), fmt(med, 0), t("مجموعة في السنة", "datasets per year"), ""],
                  [t("الأعلى", "Highest"), fmt(hi[0][3], 0), "", esc(hi[0][0])],
                  [t("مستودعات فوق الوسيط", "Above the median"), fmtN(m.filter(function (r) { return r[3] > med; }).length), t("مستودعاً", "repositories"), ""]]) +
        tbl([t("المستودع", "Repository"), t("مجموعات", "Datasets"), t("عمر", "Age"), t("في السنة", "Per year")],
            hi.map(function (r) { return [esc(r[0]), fmtN(r[1]), r[2], fmt(r[3], 0)]; })),
      f: "productivity = datasets / (2026 − launch year)\n" +
         hi.slice(0, 3).map(function (r) { return r[0] + ": " + fmtN(r[1]) + " / " + r[2] + " = " + fmt(r[3], 0); }).join("\n"),
      as: t("القسمة تفترض إيداعاً متساوياً عبر السنين، وهو تبسيط.", "The division assumes even depositing over the years, which is a simplification."),
      cn: t("وسيط الإنتاجية " + fmt(med, 0) + " مجموعة في السنة، وأعلى مستودع " + fmt(hi[0][3], 0) +
            "؛ فالحجم الكبير يأتي من النشاط لا من العمر وحده.",
            "Median productivity is " + fmt(med, 0) + " datasets a year and the top repository " + fmt(hi[0][3], 0) +
            ", so size comes from activity, not age alone.")
    };
  }});

ana({ sec: "shape",
  t: ["التنزيلات لكل ملف", "Downloads per file"],
  s: ["متوسط التنزيلات لكل ملف في المستودعات التي أعلنت الرقمين.", "Average downloads per file in repositories that reported both figures."],
  ex: { what: ["بيقسم التنزيلات على الملفات في كل مستودع، ثم يجمع.", "It divides downloads by files in each repository, then aggregates."],
        ana: ["زي ما تقيس كم مرة اتستعار كل كتاب في مكتبة.", "Like measuring how often each book was borrowed."],
        where: ["نقطتا metrics/downloads و metrics/files.", "The metrics/downloads and metrics/files endpoints."],
        why: ["عشان الاستخدام يبقى قابلاً للمقارنة بين مستودعات بأحجام مختلفة.", "So use becomes comparable across repositories of different size."] },
  run: function () {
    var m = measured().filter(function (x) { return x.files && x.downloads !== null; });
    var d = m.reduce(function (s, x) { return s + x.downloads; }, 0), f = m.reduce(function (s, x) { return s + x.files; }, 0);
    var best = m.map(function (x) { return [x.name, x.downloads / x.files]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
    return {
      html: figs([[t("تنزيلات لكل ملف", "Downloads per file"), fmt(d / f, 2), "", fmtN(d) + " / " + fmtN(f)],
                  [t("الأعلى", "Highest"), fmt(best[1], 1), "", esc(best[0])],
                  [t("مستودعات في الحساب", "Repositories counted"), fmtN(m.length), "", ""]]),
      f: "downloads per file = " + fmtN(d) + " / " + fmtN(f) + " = " + fmt(d / f, 2),
      as: t("التنزيلات تراكمية، والمستودعات القديمة تميل لرقم أعلى.", "Downloads are cumulative, and older repositories tend toward a higher figure."),
      cn: t("كل ملف يُنزَّل " + fmt(d / f, 2) + " مرة في المتوسط، وأعلى مستودع " + fmt(best[1], 1) +
            "؛ فالاستخدام يتركز في ملفات قليلة أكثر من توزعه بالتساوي.",
            "Each file is downloaded " + fmt(d / f, 2) + " times on average and the highest repository reaches " + fmt(best[1], 1) +
            ", so use concentrates on few files more than it spreads evenly.")
    };
  }});

ana({ sec: "shape",
  t: ["هل الحجم الأكبر يعني استخداماً أكبر؟", "Does bigger mean more used?"],
  s: ["ارتباط بين عدد المجموعات وعدد التنزيلات في المستودعات المقاسة.", "The correlation between dataset count and downloads across measured repositories."],
  ex: { what: ["بيحسب معامل ارتباط بين الحجم والتنزيلات.", "It computes a correlation between size and downloads."],
        ana: ["زي ما تسأل: المكتبة الأكبر هي الأكثر استعارة؟", "Like asking whether the largest library is the most borrowed from."],
        where: ["أرقام المستودعات المقاسة.", "The measured repository figures."],
        why: ["عشان ماتفترضش إن النمو في الحجم يتبعه نمو في الاستخدام.", "So you do not assume growth in size brings growth in use."] },
  run: function () {
    var m = measured().filter(function (x) { return x.downloads !== null; });
    var r = pearson(m.map(function (x) { return [x.ds, x.downloads]; }));
    return {
      html: figs([[t("معامل الارتباط", "Correlation"), r === null ? "—" : fmt(r, 3), "", m.length + t(" مستودعاً", " repositories")],
                  [t("أكبر مستودع", "Largest"), fmtN(m.slice().sort(function (a, b) { return b.ds - a.ds; })[0].ds), t("مجموعة", "datasets"), esc(m.slice().sort(function (a, b) { return b.ds - a.ds; })[0].name)],
                  [t("أكثر تنزيلاً", "Most downloaded"), fmtN(m.slice().sort(function (a, b) { return b.downloads - a.downloads; })[0].downloads), t("تنزيلاً", "downloads"), esc(m.slice().sort(function (a, b) { return b.downloads - a.downloads; })[0].name)]]),
      f: "r = " + (r === null ? "—" : fmt(r, 3)) + " over " + m.length + " repositories",
      as: t("الارتباط يقيس التزامن لا السبب، والتنزيلات تراكمية.", "The correlation measures co-movement, not cause, and downloads are cumulative."),
      cn: t("الارتباط " + (r === null ? "غير محسوب" : fmt(r, 3)) + "، وأكبر مستودع ليس أكثرها تنزيلاً؛ فالحجم والاستخدام ليسا نفس المقياس.",
            "The correlation is " + (r === null ? "not computable" : fmt(r, 3)) + " and the largest repository is not the most downloaded, so size and use are different measures.")
    };
  }});

ana({ sec: "shape",
  t: ["توزيع الأحجام في خمس فئات", "The size distribution in five bands"],
  s: ["عدد المستودعات في كل فئة حجم، ونصيب كل فئة من الحجم.", "How many repositories sit in each size band and each band's share of volume."],
  ex: { what: ["بيقسم المستودعات إلى خمس فئات بحسب عدد المجموعات ويجمع نصيب كل فئة.", "It splits repositories into five bands by dataset count and totals each band's share."],
        ana: ["زي ما تصنّف المحلات صغيرة ومتوسطة وكبيرة وتشوف مين بيحمل السوق.", "Like sorting shops into small, medium and large and seeing who carries the market."],
        where: ["أرقام المستودعات المقاسة.", "The measured repository figures."],
        why: ["عشان تعرف شكل الشبكة كتوزيع، لا كرقم واحد.", "So you know the network's shape as a distribution, not a single number."] },
  run: function () {
    var bands = [[0, 99, "0–99"], [100, 999, "100–999"], [1000, 9999, "1,000–9,999"], [10000, 99999, "10,000–99,999"], [100000, 1e12, "100,000+"]];
    var m = measured();
    var rows = bands.map(function (b) {
      var list = m.filter(function (x) { return x.ds >= b[0] && x.ds <= b[1]; });
      return [b[2], list.length, dsTotal(list), pct(dsTotal(list) / TOT * 100)];
    });
    return {
      html: tbl([t("الفئة", "Band"), t("مستودعات", "Repositories"), t("مجموعات", "Datasets"), t("النصيب", "Share")], rows),
      f: "bands on dataset count; share = band total / " + fmtN(TOT),
      as: t("الفئات اختيارية للتوضيح.", "The bands are illustrative."),
      cn: t("الفئة الأعلى (100 ألف وأكثر) فيها " + rows[4][1] + " مستودعاً وتحمل " + rows[4][3] + " من الحجم، والفئة الأصغر فيها " +
            rows[0][1] + " مستودعاً وتحمل " + rows[0][3] + "؛ فالتوزيع شديد الميل.",
            "The top band holds " + rows[4][1] + " repositories and " + rows[4][3] + " of volume while the smallest holds " +
            rows[0][1] + " repositories and " + rows[0][3] + ", so the distribution is heavily skewed.")
    };
  }});

ana({ sec: "shape",
  t: ["مستودعات بمجموعة واحدة", "Repositories with a single dataset"],
  s: ["المستودعات التي تحمل مجموعة واحدة فقط، وأسماؤها.", "Repositories holding exactly one dataset, by name."],
  ex: { what: ["بيعرض المستودعات التي عدد مجموعاتها واحد.", "It lists repositories whose dataset count is one."],
        ana: ["زي محل فتح بعرضة واحدة: موجود في السوق، لكنه ليس فاعلاً.", "Like a shop open with one item: present in the market, but not active."],
        where: ["أرقام المستودعات المقاسة.", "The measured repository figures."],
        why: ["عشان تعرف أن عدد المستودعات يشمل حالات رمزية.", "So you know the repository count includes token cases."] },
  run: function () {
    var one = measured().filter(function (x) { return x.ds === 1; });
    return {
      html: figs([[t("بمجموعة واحدة", "With one dataset"), fmtN(one.length), t("مستودعاً", "repositories"), t("من " + measured().length, "of " + measured().length)],
                  [t("بأقل من عشرة", "With fewer than ten"), fmtN(measured().filter(function (x) { return x.ds < 10; }).length), "", ""]]) +
        (one.length ? tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("منذ", "Since")],
          one.map(function (x) { return [esc(x.name), t(cAr(x.country), x.country), String(x.since)]; })) : ""),
      f: "repositories with datasets = 1: " + one.length + " of " + measured().length,
      as: t("العدد من المستودعات التي ردّت فقط.", "The count covers only repositories that answered."),
      cn: t(one.length + " مستودعاً فيها مجموعة واحدة بالضبط، أي " + pct(one.length / measured().length * 100) +
            " من المقاس؛ فعدد المستودعات مقياس وجود لا حجم.",
            one.length + " repositories hold exactly one dataset, " + pct(one.length / measured().length * 100) +
            " of those measured, so repository count measures presence, not volume.")
    };
  }});

ana({ sec: "shape",
  t: ["أقدم المستودعات: هل كبرت مع الوقت؟", "The oldest repositories: did they grow with time?"],
  s: ["المستودعات التي تأسست قبل 2016 وأحجامها اليوم.", "Repositories launched before 2016 and their size today."],
  ex: { what: ["بيستخرج المستودعات القديمة ويعرض أحجامها الحالية.", "It takes the older repositories and shows their present size."],
        ana: ["زي ما تنظر لمحلات افتتحت من عشر سنين: بعضها كبر وبعضها وقف.", "Like looking at shops opened ten years ago: some grew, some stalled."],
        where: ["سنة التأسيس من القائمة، والحجم من الواجهة.", "Launch year from the list, size from the API."],
        why: ["عشان تعرف إن الزمن شرط للكبر لكنه مش سببه.", "So you see time is a condition for size, not its cause."] },
  run: function () {
    var old = measured().filter(function (x) { return x.since <= 2016; }).sort(function (a, b) { return b.ds - a.ds; });
    return {
      html: figs([[t("مستودعات قديمة", "Older repositories"), fmtN(old.length), "", "≤2016"],
                  [t("وسيط حجمها", "Median size"), fmtN(median(old.map(function (x) { return x.ds; }))), t("مجموعة", "datasets"), ""],
                  [t("وسيط الحديثة", "Median of newer"), fmtN(median(measured().filter(function (x) { return x.since > 2016; }).map(function (x) { return x.ds; }))), "", ">2016"]]) +
        tbl([t("المستودع", "Repository"), t("منذ", "Since"), t("مجموعات", "Datasets")],
            old.slice(0, 8).map(function (x) { return [esc(x.name), String(x.since), fmtN(x.ds)]; })),
      f: "older = launched 2016 or earlier\nmedian older = " + fmtN(median(old.map(function (x) { return x.ds; }))) + "\n" +
         "median newer = " + fmtN(median(measured().filter(function (x) { return x.since > 2016; }).map(function (x) { return x.ds; }))),
      as: t("الوسيط يقارن مجموعتين مختلفتي العدد.", "The median compares two groups of different size."),
      cn: t("وسيط المستودعات القديمة " + fmtN(median(old.map(function (x) { return x.ds; }))) + " مقابل " +
            fmtN(median(measured().filter(function (x) { return x.since > 2016; }).map(function (x) { return x.ds; }))) +
            " للحديثة؛ فالقدم لا يضمن الكبر، والحديث قد يتجاوز.",
            "The median of older repositories is " + fmtN(median(old.map(function (x) { return x.ds; }))) + " against " +
            fmtN(median(measured().filter(function (x) { return x.since > 2016; }).map(function (x) { return x.ds; }))) +
            " for newer ones, so age does not guarantee size and newer repositories can overtake.")
    };
  }});

ana({ sec: "shape",
  t: ["مستودعات لم تُضف شيئاً في آخر سنة", "Repositories that added nothing in the last year"],
  s: ["المستودعات التي لم يتغير عددها في آخر 12 شهراً.", "Repositories whose count did not change in the last twelve months."],
  ex: { what: ["لكل مستودع ذي سلسلة شهرية، بيقارن آخر شهر بنفس الشهر قبل سنة.", "For each repository with a monthly series it compares the last month with the same month a year earlier."],
        ana: ["زي ما تشوف محلات ما بعتش حاجة السنة دي.", "Like noticing shops that sold nothing this year."],
        where: ["السلسلة الشهرية لكل مستودع.", "Each repository's monthly series."],
        why: ["عشان تعرف أن الشبكة ليست كلها في حركة، وفيه جزء ثابت.", "So you see not all of the network is moving; part of it is still."] },
  run: function () {
    var withS = INST.filter(function (x) { return x.monthly && x.monthly.length; });
    var flat = withS.filter(function (x) { var d = deposits12(x); return d === null || d <= 0; });
    return {
      html: figs([[t("بسلسلة شهرية", "With a monthly series"), fmtN(withS.length), "", ""],
                  [t("بلا زيادة", "No increase"), fmtN(flat.length), t("مستودعاً", "repositories"), pct(flat.length / withS.length * 100)],
                  [t("بزيادة", "Increasing"), fmtN(withS.length - flat.length), "", ""]]),
      f: "deposits(12m) = value(last month) − value(same month a year earlier)\nflat = deposits ≤ 0",
      as: t("المستودعات بلا سلسلة شهرية غير داخلة في الحساب.", "Repositories without a monthly series are outside the calculation."),
      cn: t(pct(flat.length / withS.length * 100) + " من المستودعات التي تنشر سلسلة شهرية لم تزد شيئاً في آخر سنة، أي أن النمو كله تقريباً يأتي من الباقي.",
            pct(flat.length / withS.length * 100) + " of repositories publishing a monthly series added nothing in the last year, so almost all growth comes from the rest.")
    };
  }});

ana({ sec: "shape",
  t: ["من يضيف فعلاً: أعلى عشرة في آخر سنة", "Who actually adds: the top ten in the last year"],
  s: ["المستودعات التي أضافت أكبر عدد من المجموعات في آخر 12 شهراً.", "The repositories that added the most datasets in the last twelve months."],
  ex: { what: ["بيرتب المستودعات حسب صافي الإضافة في آخر 12 شهراً.", "It ranks repositories by net additions in the last twelve months."],
        ana: ["زي ما تعرف مين بيحرّك السوق فعلاً هذه السنة.", "Like knowing who actually moves the market this year."],
        where: ["السلسلة الشهرية لكل مستودع.", "Each repository's monthly series."],
        why: ["عشان تعرف إن النمو مركز في عدد صغير من المستودعات.", "So you see growth is concentrated in a small number of repositories."] },
  run: function () {
    var arr = INST.filter(function (x) { return x.monthly && x.monthly.length; })
      .map(function (x) { return [x.name, deposits12(x) || 0, x.ds]; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10);
    var sum = arr.reduce(function (s, r) { return s + r[1]; }, 0);
    var all = adjAt(NLAST[0]) - adjAt((NLAST[0].slice(0, 4) * 1 - 1) + "-12");
    return {
      html: tbl([t("المستودع", "Repository"), t("إضافة 12 شهراً", "12-month addition"), t("حجمه اليوم", "Size today"), t("نصيبه من النمو", "Share of growth")],
                arr.map(function (r) { return [esc(r[0]), fmtN(r[1]), fmtN(r[2]), pct(r[1] / Math.max(all, 1) * 100)]; })) +
        figs([[t("إضافات العشرة", "Top ten additions"), fmtN(sum), t("مجموعة", "datasets"), ""],
              [t("إجمالي الإيداعات", "Total deposits"), fmtN(all), "", pct(sum / Math.max(all, 1) * 100)]]),
      f: "top ten = " + fmtN(sum) + " of " + fmtN(all) + " total deposits = " + pct(sum / Math.max(all, 1) * 100),
      as: t("الإضافات صافية وقد تشمل إعادة عدّ لم تُستبعد هنا.", "Additions are net and may include a re-count not removed here."),
      cn: t("أعلى عشرة مستودعات تضيف " + pct(sum / Math.max(all, 1) * 100) + " من كل الإيداعات، وأكبرها " + esc(arr[0][0]) +
            "؛ فمتابعة النمو تعني متابعة عشرة مستودعات لا مئة وخمسين.",
            "The top ten repositories add " + pct(sum / Math.max(all, 1) * 100) + " of all deposits, led by " + esc(arr[0][0]) +
            ", so tracking growth means tracking ten repositories, not a hundred and fifty.")
    };
  }});

ana({ sec: "shape",
  t: ["أكبر قفزة في مستودع واحد", "The largest jump inside one repository"],
  s: ["أكبر زيادة شهرية في مستودع واحد، ونصيبها من حجمه.", "The largest single-month increase in one repository and its share of that repository's size."],
  ex: { what: ["بيعرض أكبر قفزة شهرية في أي مستودع كنسبة من حجمه قبل القفزة.", "It shows the largest monthly jump in any repository as a share of its size before the jump."],
        ana: ["زي ما تلاقي مخزون محل زاد عشرين ضعفاً في شهر: ده مش بيع، ده جرد جديد.", "Like a shop's stock rising twentyfold in a month: that is not sales, it is a new inventory."],
        where: ["السلسلة الشهرية لكل مستودع.", "Each repository's monthly series."],
        why: ["عشان تعرف إن الرقم قد يتغير دون أي نشاط حقيقي.", "So you see the figure can change without real activity."] },
  run: function () {
    var best = null;
    INST.forEach(function (x) {
      if (!x.monthly) return;
      for (var i = 1; i < x.monthly.length; i++) {
        var inc = x.monthly[i][1] - x.monthly[i - 1][1];
        var ratio = x.monthly[i - 1][1] ? inc / x.monthly[i - 1][1] : 0;
        if (inc > 200 && (!best || ratio > best[3])) best = [x.name, x.monthly[i][0], inc, ratio, x.monthly[i - 1][1]];
      }
    });
    return {
      html: figs([[t("المستودع", "Repository"), esc(best[0]), "", best[1]],
                  [t("الزيادة", "Increase"), fmtN(best[2]), t("مجموعة", "datasets"), ""],
                  [t("الحجم قبلها", "Size before"), fmtN(best[4]), "", ""],
                  [t("المضاعف", "Multiple"), fmt(best[3] + 1, 0) + "×", "", ""]]),
      f: "largest relative jump = " + fmtN(best[2]) + " on a base of " + fmtN(best[4]) + " = " + fmt(best[3] * 100, 0) + "% in one month",
      as: t("القفزة النسبية تُحسب على أساس صغير، فقد تكون مستودعاً صغيراً بدأ الترحيل.", "The relative jump is measured on a small base and may be a small repository starting a migration."),
      cn: t("أكبر قفزة نسبية في " + esc(best[0]) + " بلغت " + fmt(best[3] * 100, 0) + "% في شهر واحد؛ وأي قراءة لهذا المستودع قبل القفزة لا تقارن بما بعدها.",
            "The largest relative jump is at " + esc(best[0]) + " at " + fmt(best[3] * 100, 0) + "% in one month, so readings before that jump are not comparable with readings after it.")
    };
  }});

ana({ sec: "shape",
  t: ["المستودعات التي تراجعت", "Repositories that went backwards"],
  s: ["مستودعات قلّ عددها المنشور في آخر 12 شهراً.", "Repositories whose published count fell in the last twelve months."],
  ex: { what: ["بيعد المستودعات التي صار عددها أقل من السنة الماضية.", "It counts repositories whose count is lower than a year ago."],
        ana: ["زي ما تشوف مخزون محل نقص: سحب أو حذف أو إعادة تصنيف.", "Like seeing a shop's stock shrink: withdrawal, deletion, or reclassification."],
        where: ["السلسلة الشهرية لكل مستودع.", "Each repository's monthly series."],
        why: ["عشان تعرف أن الشبكة ليست زيادة فقط، وأن الحذف جزء من الحقيقة.", "So you see the network is not growth only, and deletion is part of the picture."] },
  run: function () {
    var withS = INST.filter(function (x) { return x.monthly && x.monthly.length; });
    var down = withS.map(function (x) { return [x.name, deposits12(x) || 0, x.ds]; }).filter(function (r) { return r[1] < 0; })
      .sort(function (a, b) { return a[1] - b[1]; });
    return {
      html: figs([[t("مستودعات متراجعة", "Falling repositories"), fmtN(down.length), t("مستودعاً", "repositories"), t("من " + withS.length, "of " + withS.length)],
                  [t("أكبر تراجع", "Largest fall"), down.length ? fmtN(down[0][1]) : "—", t("مجموعة", "datasets"), down.length ? esc(down[0][0]) : ""]]) +
        (down.length ? tbl([t("المستودع", "Repository"), t("التغير", "Change"), t("الحجم", "Size")],
          down.slice(0, 6).map(function (r) { return [esc(r[0]), sgn(r[1], 0), fmtN(r[2])]; })) : ""),
      f: "falling = repositories where value(last month) < value(same month a year earlier) = " + down.length,
      as: t("التراجع قد يكون حذفاً أو إلغاء نشر أو إعادة تصنيف.", "A fall can be deletion, de-publication, or reclassification."),
      cn: t(down.length + " مستودعات قلّ عددها المنشور في آخر سنة، أكبر تراجع " + (down.length ? fmtN(down[0][1]) : "—") +
            "؛ فالرقم الإجمالي نتيجة جمع زيادات ونقصان، لا زيادات فقط.",
            down.length + " repositories saw their published count fall in the last year, the largest by " + (down.length ? fmtN(down[0][1]) : "—") +
            ", so the total is a sum of rises and falls, not rises only.")
    };
  }});
