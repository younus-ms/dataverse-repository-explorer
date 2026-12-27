/* ============================================================================
   Section 3 — time: growth, jumps, backdating (18–21)
   ========================================================================== */
sec("time", "الزمن: النمو والقفزات", "Time: growth and jumps");
var NLAST = lastMonth();

ana({ sec: "time",
  t: ["النمو كما نُشر، من 2016 إلى 2026", "Growth as published, 2016 to 2026"],
  s: ["قيمة السلسلة في نهاية كل سنة، والنمو السنوي كما ظهر في البيانات المنشورة.", "The series value at the end of each year and the yearly growth as it appears in the published data."],
  ex: { what: ["بياخد قيمة السلسلة في ديسمبر كل سنة ويحسب الفرق عن السنة اللي قبلها.", "It takes the series value each December and computes the difference from the year before."],
        ana: ["زي ما تقرا عداد الكهرباء آخر كل شهر وتشوف الفرق.", "Like reading the electricity meter at the end of each month and taking the difference."],
        where: ["السلسلة الشهرية من واجهات المستودعات، مجموعة.", "The monthly series from the repositories' APIs, summed."],
        why: ["عشان تعرف الشكل العام للنمو قبل أي تعديل أو تفسير.", "So you know the overall shape of growth before any adjustment or interpretation."] },
  run: function () {
    var rows = [];
    for (var y = 2016; y <= NLAST[0].slice(0, 4) * 1; y++) {
      var v = rawAt(y + "-12"); if (v === null) continue;
      var p = rawAt((y - 1) + "-12");
      rows.push([String(y), fmtN(v), p === null ? "—" : sgn(v - p, 0), p ? pct((v / p - 1) * 100) : "—"]);
    }
    var a = rawAt("2016-12"), b = rawAt(NLAST[0]);
    return {
      html: tbl([t("السنة", "Year"), t("المجموع", "Total"), t("الزيادة", "Increase"), t("النمو", "Growth")], rows) +
        figs([[t("2016", "2016"), fmtN(a), "", ""], [t(NLAST[0].slice(0, 4), NLAST[0].slice(0, 4)), fmtN(b), "", t("كما نُشر", "as published")],
              [t("الزيادة الكلية", "Total increase"), fmtN(b - a), t("مجموعة", "datasets"), pct((b / a - 1) * 100)]]),
      f: "growth(y) = total(y-12) / total((y-1)-12) - 1\n" +
         "2016-12 = " + fmtN(a) + "    " + NLAST[0] + " = " + fmtN(b) + "\n" +
         "overall = " + fmtN(b - a) + " datasets = " + pct((b / a - 1) * 100),
      as: t("الأرقام كما نشرتها المستودعات، بما فيها أي إعادة عدّ. التحليل التالي يفصل الإيداعات عن إعادة العدّ.", "The figures are as the repositories published them, including any re-count. The next analysis separates deposits from re-counts."),
      cn: t("المجموع المنشور زاد " + fmtN(b - a) + " مجموعة بين 2016 و" + NLAST[0].slice(0, 4) + " (" + pct((b / a - 1) * 100) + ")، لكن جزءاً كبيراً من زيادة السنة الأخيرة جاء من إعادة عدّ لا من إيداع.",
            "The published total rose by " + fmtN(b - a) + " datasets between 2016 and " + NLAST[0].slice(0, 4) + " (" + pct((b / a - 1) * 100) + "), but a large part of the last year's rise came from re-counting, not depositing.")
    };
  }});

ana({ sec: "time",
  t: ["النمو بعد استبعاد إعادة العدّ", "Growth with re-counts removed"],
  s: ["نفس السلسلة بعد استبعاد القفزات الشهرية التي لا يمكن أن تكون إيداعات.", "The same series after removing monthly jumps that cannot be deposits."],
  ex: { what: ["بيستبعد أي زيادة شهرية أكبر من 30% وأكبر من 200 مجموعة، ويعتبرها إعادة عدّ، ويحسب النمو من الباقي.", "It removes any monthly rise above 30% and above 200 datasets, treats it as a re-count, and computes growth from what remains."],
        ana: ["زي ما تلاقي حسابك زاد فجأة ألف جنيه مرة واحدة: مش راتب، غالباً تحويل. تحسبه في الرصيد، لكن مش في دخلك الشهري.", "Like seeing your account jump by a thousand in one month: not salary, probably a transfer. It counts in the balance, not in monthly income."],
        where: ["السلسلة الشهرية لكل مستودع على حدة، ثم مجموعها.", "Each repository's monthly series separately, then summed."],
        why: ["عشان معدل النمو يوصف الإيداعات الفعلية، مش عمليات نقل داخلية.", "So the growth rate describes actual deposits, not internal migrations."] },
  run: function () {
    var adj = adjAt(NLAST[0]), prev = adjAt((NLAST[0].slice(0, 4) * 1 - 1) + "-12");
    var rawG = rawAt(NLAST[0]) - rawAt((NLAST[0].slice(0, 4) * 1 - 1) + "-12");
    return {
      html: figs([
        [t("المستوى المعدّل", "Adjusted level"), fmtN(adj), t("مجموعة", "datasets"), NLAST[0]],
        [t("المنشور", "Published"), fmtN(NLAST[1]), t("مجموعة", "datasets"), NLAST[0]],
        [t("فرق إعادة العدّ", "Re-count difference"), fmtN(NLAST[1] - adj), t("مجموعة", "datasets"), pct((NLAST[1] - adj) / NLAST[1] * 100)],
        [t("نمو السنة (منشور)", "Year growth (published)"), pct(rawG / (NLAST[1] - rawG) * 100), "", ""],
        [t("نمو السنة (معدّل)", "Year growth (adjusted)"), pct((adj / prev - 1) * 100), "", ""]
      ]),
      f: "adjusted(ym) = published(ym) − Σ re-count jumps up to ym\n" +
         "           = " + fmtN(NLAST[1]) + " − " + fmtN(shiftTotal()) + " = " + fmtN(adj) + "\n" +
         "growth = " + fmtN(adj) + " / " + fmtN(prev) + " − 1 = " + pct((adj / prev - 1) * 100) + "\n" +
         "(published growth for the same year = " + pct(rawG / (NLAST[1] - rawG) * 100) + ")",
      as: t("الحد (30% و200 مجموعة) اختياري، ويستبعد قفزات شهرية مفردة؛ قد يستبعد إيداعاً كبيراً حقيقياً، وده مذكور كحد.", "The threshold (30% and 200 datasets) is a choice and removes single-month jumps; it could remove one genuinely large deposit, which is a stated limit."),
      cn: t("بعد استبعاد " + fmtN(shiftTotal()) + " مجموعة جاءت من إعادة عدّ، نمو السنة " + pct((adj / prev - 1) * 100) +
            " بدل " + pct(rawG / (NLAST[1] - rawG) * 100) + " في الأرقام المنشورة.",
            "After removing " + fmtN(shiftTotal()) + " datasets that came from re-counting, the year's growth is " + pct((adj / prev - 1) * 100) +
            " instead of " + pct(rawG / (NLAST[1] - rawG) * 100) + " in the published figures.")
    };
  }});

ana({ sec: "time",
  t: ["القفزات المفردة: أين ومتى", "The single jumps: where and when"],
  s: ["أكبر القفزات الشهرية التي استُبعدت، والمستودع المسؤول عن كل واحدة.", "The largest excluded monthly jumps and the repository behind each."],
  ex: { what: ["بيعرض أكبر خمس قفزات شهرية في السلسلة، ويعيّن المستودع الذي أحدثها.", "It shows the five largest monthly jumps in the series and identifies the repository that caused each."],
        ana: ["زي ما تدور على سبب ارتفاع مفاجئ في فاتورة: جهاز واحد سحب كهرباء ضخمة.", "Like hunting the cause of a sudden bill rise: one appliance drew a huge amount."],
        where: ["السلسلة الشهرية لكل مستودع، ومقارنتها بالشهر السابق.", "Each repository's monthly series compared with the month before."],
        why: ["عشان الرقم الكبير ما يفضلش بلا تفسير، وتعرف أي مستودع يحتاج توضيحاً.", "So a big number does not stay unexplained, and you know which repository needs a word."] },
  run: function () {
    var rows = [], i, x, s, prev;
    for (i = 0; i < INST.length; i++) {
      x = INST[i];
      if (!x.monthly) continue;
      prev = null;
      for (var j = 0; j < x.monthly.length; j++) {
        s = x.monthly[j];
        if (prev && s[1] - prev[1] > Math.max(200, 0.3 * prev[1])) rows.push([s[1] - prev[1], s[0], x.name, prev[1], s[1]]);
        prev = s;
      }
    }
    rows.sort(function (a, b) { return b[0] - a[0]; });
    var top = rows.slice(0, 5);
    return {
      html: figs([[t("قفزات مكتشفة", "Jumps detected"), fmtN(rows.length), "", t("في " + INST.filter(function (y) { return y.monthly; }).length + " مستودعاً", "across " + INST.filter(function (y) { return y.monthly; }).length + " repositories")],
                  [t("مجموعها", "Their total"), fmtN(rows.reduce(function (a, r) { return a + r[0]; }, 0)), t("مجموعة", "datasets"), ""],
                  [t("أكبرها", "Largest"), fmtN(top[0][0]), t("مجموعة", "datasets"), esc(top[0][2]) + " · " + top[0][1]]]) +
        tbl([t("المستودع", "Repository"), t("الشهر", "Month"), t("قبل", "Before"), t("بعد", "After"), t("الزيادة", "Increase")],
            top.map(function (r) { return [esc(r[2]), r[1], fmtN(r[3]), fmtN(r[4]), fmtN(r[0])]; })),
      f: "jump detected when increase > max(200, 30% of previous month)\n" +
         "largest: " + esc(top[0][2]) + " " + top[0][1] + ": " + fmtN(top[0][3]) + " → " + fmtN(top[0][4]) + " (+" + fmtN(top[0][0]) + ")",
      as: t("القفزة قد تكون ترحيلاً أو استيراداً كبيراً، والبيانات لا تقول أي السببين.", "A jump can be a migration or a large import, and the data does not say which."),
      cn: t("أكبر قفزة " + fmtN(top[0][0]) + " مجموعة في شهر واحد في " + esc(top[0][2]) + " (" + top[0][1] +
            ")، وهي أكبر من حجم المستودع قبلها بأضعاف، فلا يمكن أن تكون إيداعات شهر.",
            "The largest jump is " + fmtN(top[0][0]) + " datasets in one month at " + esc(top[0][2]) + " (" + top[0][1] +
            "), many times the repository's own size before it, so it cannot be a month of deposits.")
    };
  }});

ana({ sec: "time",
  t: ["أقوى سنة إيداعات", "The strongest year of deposits"],
  s: ["السنة التي أضافت أكبر عدد من المجموعات بعد استبعاد إعادة العدّ.", "The year that added the most datasets after removing re-counts."],
  ex: { what: ["بيحسب صافي الإيداعات في كل سنة من السلسلة المعدّلة، ويحدد أعلاها.", "It computes net deposits each year in the adjusted series and finds the highest."],
        ana: ["زي ما تحدد أنشط سنة في محل: السنة اللي زاد فيها المخزون أكتر.", "Like identifying a shop's busiest year: the one where stock grew most."],
        where: ["السلسلة المعدّلة المحسوبة من الواجهات.", "The adjusted series computed from the APIs."],
        why: ["عشان تعرف إن النمو مش ثابت، وإن فيه سنوات أقوى وأضعف.", "So you see growth is not steady and some years are stronger."] },
  run: function () {
    var ys = [], prev = null;
    for (var y = 2012; y <= NLAST[0].slice(0, 4) * 1; y++) {
      var v = adjAt(y + "-12"); if (v === null) continue;
      if (prev !== null) ys.push([y, v - prev]);
      prev = v;
    }
    ys.sort(function (a, b) { return b[1] - a[1]; });
    return {
      html: figs([[t("أقوى سنة", "Strongest year"), String(ys[0][0]), "", fmtN(ys[0][1]) + t(" مجموعة", " datasets")],
                  [t("أضعف سنة", "Weakest year"), String(ys[ys.length - 1][0]), "", fmtN(ys[ys.length - 1][1]) + t(" مجموعة", " datasets")],
                  [t("متوسط الإيداعات السنوية", "Average yearly deposits"), fmtN(mean(ys.map(function (r) { return r[1]; }))), t("مجموعة", "datasets"), ""]]) +
        svgBars(ys.slice().sort(function (a, b) { return a[0] - b[0]; }).map(function (r) { return { label: String(r[0]), v: r[1], color: COLORS[0] }; }), { ml: 70, rowH: 22 }),
      f: "deposits(y) = adjusted(y-12) − adjusted((y-1)-12)\n" +
         "max = " + ys[0][0] + " with " + fmtN(ys[0][1]) + "\nmin = " + ys[ys.length - 1][0] + " with " + fmtN(ys[ys.length - 1][1]),
      as: t("السلسلة المعدّلة تستبعد القفزات المفردة، وقد تستبعد إيداعاً حقيقياً كبيراً.", "The adjusted series removes single jumps and may remove one genuinely large deposit."),
      cn: t("أقوى سنة إيداعات كانت " + ys[0][0] + " (" + fmtN(ys[0][1]) + " مجموعة)، وأضعف سنة " + ys[ys.length - 1][0] + " (" + fmtN(ys[ys.length - 1][1]) + ").",
            "The strongest deposit year was " + ys[0][0] + " (" + fmtN(ys[0][1]) + " datasets) and the weakest " + ys[ys.length - 1][0] + " (" + fmtN(ys[ys.length - 1][1]) + ").")
    };
  }});
