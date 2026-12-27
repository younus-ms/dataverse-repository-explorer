/* ============================================================================
   Section 3 continued (22–26)
   ========================================================================== */
ana({ sec: "time",
  t: ["معدل النمو السنوي المركب", "The compound annual growth rate"],
  s: ["معدل النمو السنوي المركب من 2016 إلى آخر شهر، بالسلسلة المعدّلة.", "Compound annual growth from 2016 to the last month, on the adjusted series."],
  ex: { what: ["بيحسب المعدل الثابت الذي يوصل رقم 2016 إلى رقم اليوم في نفس عدد السنين.", "It computes the steady rate that takes the 2016 figure to today's figure over the same number of years."],
        ana: ["زي فايدة مركبة على حساب توفير: نفس المعدل كل سنة، والرصيد بيكبر أسرع مع الوقت.", "Like compound interest on a savings account: the same rate each year, and the balance grows faster over time."],
        where: ["السلسلة المعدّلة، من نهاية 2016 إلى آخر شهر متاح.", "The adjusted series, from the end of 2016 to the last available month."],
        why: ["عشان يبقى عندك رقم واحد يوصف سرعة النمو، ويقدر يتقارن بأي شبكة تانية.", "So you have one number describing the speed of growth that can be compared with any other network."] },
  run: function () {
    var a = adjAt("2016-12"), b = adjAt(NLAST[0]);
    var n = NLAST[0].slice(0, 4) * 1 - 2016;
    var cagr = Math.pow(b / a, 1 / n) - 1;
    return {
      html: figs([[t("2016", "2016"), fmtN(a), t("مجموعة", "datasets"), ""],
                  [t(NLAST[0].slice(0, 4), NLAST[0].slice(0, 4)), fmtN(b), t("مجموعة", "datasets"), ""],
                  [t("عدد السنين", "Years"), String(n), "", ""],
                  [t("المعدل المركب", "CAGR"), pct(cagr * 100, 2), t("في السنة", "per year"), ""]]),
      f: "CAGR = (V_end / V_start)^(1/n) − 1\n" +
         "     = (" + fmtN(b) + " / " + fmtN(a) + ")^(1/" + n + ") − 1 = " + (cagr * 100).toFixed(2) + "% per year",
      as: t("المعدل يفترض نمواً ثابتاً، والواقع فيه سنوات أقوى وأضعف.", "The rate assumes steady growth, while reality has stronger and weaker years."),
      cn: t("الشبكة نمت بمعدل مركب " + (cagr * 100).toFixed(2) + "% في السنة بين 2016 و" + NLAST[0].slice(0, 4) + " (بالسلسلة المعدّلة).",
            "The network grew at " + (cagr * 100).toFixed(2) + "% a year between 2016 and " + NLAST[0].slice(0, 4) + " on the adjusted series.")
    };
  }});

ana({ sec: "time",
  t: ["مدة التضاعف", "Doubling time"],
  s: ["كم سنة يحتاج المجموع ليتضاعف بالمعدل المركب الحالي.", "How many years the total needs to double at the current compound rate."],
  ex: { what: ["بيحوّل معدل النمو السنوي إلى عدد سنين يتضاعف فيها الرقم.", "It turns the annual growth rate into the number of years the figure needs to double."],
        ana: ["زي ما تسأل: لو حسابي بيكبر 5% في السنة، امتى يبقى الضعف؟", "Like asking when a 5%-a-year account will be double."],
        where: ["المعدل المركب المحسوب في التحليل السابق.", "The compound rate computed in the previous analysis."],
        why: ["عشان تحس بمعنى المعدل: 5% في السنة تعني تضاعفاً في 14 سنة.", "So you feel what the rate means: 5% a year means doubling in 14 years."] },
  run: function () {
    var a = adjAt("2016-12"), b = adjAt(NLAST[0]);
    var n = NLAST[0].slice(0, 4) * 1 - 2016, r = Math.pow(b / a, 1 / n) - 1;
    var d = Math.log(2) / Math.log(1 + r);
    return {
      html: figs([[t("المعدل", "Rate"), pct(r * 100, 2), t("في السنة", "per year"), ""],
                  [t("مدة التضاعف", "Doubling time"), fmt(d, 1), t("سنة", "years"), ""],
                  [t("في " + Math.round(NLAST[0].slice(0, 4) * 1 + d), "By " + Math.round(NLAST[0].slice(0, 4) * 1 + d)),
                   fmtN(b * 2), t("مجموعة (إسقاط)", "datasets (projection)"), t("إسقاط", "projection")]]),
      f: "doubling = ln(2) / ln(1 + r)\n         = ln(2) / ln(" + (1 + r).toFixed(4) + ") = " + fmt(d, 1) + " years",
      as: t("الحساب يفترض ثبات المعدل، وده مش مضمون.", "The calculation assumes the rate holds, which is not guaranteed."),
      cn: t("بالمعدل الحالي يتضاعف المجموع كل " + fmt(d, 1) + " سنة تقريباً؛ أي حوالي " + fmtN(b * 2) + " مجموعة في " + Math.round(NLAST[0].slice(0, 4) * 1 + d) + ".",
            "At the current rate the total doubles about every " + fmt(d, 1) + " years, reaching roughly " + fmtN(b * 2) + " datasets by " + Math.round(NLAST[0].slice(0, 4) * 1 + d) + ".")
    };
  }});

ana({ sec: "time",
  t: ["التأريخ الرجعي: سلاسل تبدأ قبل 2006", "Backdating: series that begin before 2006"],
  s: ["مستودعات تبدأ سلاسلها الشهرية قبل تأسيس المشروع نفسه.", "Repositories whose monthly series begin before the project itself was founded."],
  ex: { what: ["بيحدد المستودعات التي يبدأ سجلها الشهري قبل 2006، ويكشف أن التاريخ المستخدم هو تاريخ المادة لا تاريخ الإيداع.", "It finds repositories whose monthly record starts before 2006, showing that the date used is the material's date, not the deposit date."],
        ana: ["زي مكتبة تسجّل الكتاب بتاريخ تأليفه مش بتاريخ شرائه: الفهرس يبدو قديماً جداً.", "Like a library recording a book by its writing date rather than its purchase: the catalogue looks ancient."],
        where: ["السلسلة الشهرية لكل مستودع، وأول شهر فيها.", "Each repository's monthly series and its first month."],
        why: ["عشان ماتقراش أول السلسلة كأنه تاريخ إنشاء الشبكة.", "So you do not read the start of the series as the network's own history."] },
  run: function () {
    var early = INST.filter(function (x) { return x.monthly && x.monthly.length && x.monthly[0][0] < "2006-01"; });
    var rows = early.sort(function (a, b) { return a.monthly[0][0] < b.monthly[0][0] ? -1 : 1; })
      .map(function (x) { return [esc(x.name), t(cAr(x.country), x.country), x.monthly[0][0], fmtN(x.monthly[0][1]), fmtN(x.ds)]; });
    return {
      html: figs([[t("مستودعات تبدأ قبل 2006", "Repositories starting before 2006"), fmtN(early.length), t("مستودعاً", "repositories"), t("من " + INST.filter(function (x) { return x.monthly; }).length + " لها سلسلة", "of " + INST.filter(function (x) { return x.monthly; }).length + " with a series")],
                  [t("أقدم شهر", "Oldest month"), early.length ? early.sort(function (a, b) { return a.monthly[0][0] < b.monthly[0][0] ? -1 : 1; })[0].monthly[0][0] : "—", "", early.length ? esc(early.sort(function (a, b) { return a.monthly[0][0] < b.monthly[0][0] ? -1 : 1; })[0].name) : ""],
                  [t("قيمة 2006-01", "Value at 2006-01"), fmtN(rawAt("2006-01")), t("مجموعة", "datasets"), t("معظمها مؤرَّخ رجعياً", "mostly backdated")]]) +
        tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("أول شهر", "First month"), t("قيمته", "Its value"), t("اليوم", "Today")], rows),
      f: "series start < 2006-01: " + early.length + " repositories\n" +
         "value at 2006-01 = " + fmtN(rawAt("2006-01")) + " datasets, of which the backdated part cannot be separated",
      as: t("التاريخ هو شهر النشر في الميتاداتا، وقد يكون تاريخ المادة الأصلية لا تاريخ إيداعها.", "The date is the publication month in the metadata, which may be the original material's date rather than its deposit date."),
      cn: t(early.length + " مستودعات تبدأ سلاسلها قبل 2006، وأقدمها " + (early.length ? early[0].monthly[0][0] : "—") +
            "، فبداية السلسلة لا تعني بداية الشبكة.",
            early.length + " repositories begin their series before 2006, the oldest at " + (early.length ? early[0].monthly[0][0] : "—") +
            ", so the start of the series is not the start of the network.")
    };
  }});

ana({ sec: "time",
  t: ["هل نمو المستودعات يجلب نمو البيانات؟", "Do more repositories bring more data?"],
  s: ["علاقة بين عدد المستودعات الجديدة كل سنة وحجم الإيداعات في نفس السنة.", "A relation between new repositories each year and deposits in the same year."],
  ex: { what: ["بيحسب ارتباط بين عدد المستودعات التي انضمت في سنة وصافي الإيداعات فيها.", "It correlates the repositories that joined in a year with net deposits that year."],
        ana: ["زي ما تقارن عدد الفروع الجديدة بمبيعات السنة: مش بالضرورة كل فرع جديد بيجيب مبيعات فوراً.", "Like comparing new branches with yearly sales: a new branch does not always bring sales at once."],
        where: ["سنوات التأسيس من القائمة، والإيداعات من السلسلة المعدّلة.", "Launch years from the list, deposits from the adjusted series."],
        why: ["عشان تعرف إن التوسع الجغرافي مش نفس النمو في المحتوى.", "So you know geographic expansion is not the same as growth in content."] },
  run: function () {
    var L = launches(), byY = {};
    L.forEach(function (r) { byY[r[0]] = r[1]; });
    var pairs = [], prev = null;
    for (var y = 2012; y <= NLAST[0].slice(0, 4) * 1; y++) {
      var v = adjAt(y + "-12"); if (v === null) continue;
      if (prev !== null && byY[y] !== undefined) pairs.push([byY[y], v - prev]);
      prev = v;
    }
    var r = pearson(pairs);
    return {
      html: figs([[t("سنوات داخلة في الحساب", "Years in the calculation"), fmtN(pairs.length), "", ""],
                  [t("معامل الارتباط", "Correlation"), r === null ? "—" : fmt(r, 3), "", ""],
                  [t("إضافات المستودعات 2012–" + NLAST[0].slice(0, 4), "Repository additions 2012–" + NLAST[0].slice(0, 4)),
                   fmtN(L.filter(function (x) { return x[0] >= 2012; }).reduce(function (s, x) { return s + x[1]; }, 0)), t("مستودعاً", "repositories"), ""]]),
      f: "r = Pearson(new repositories, net deposits) over " + pairs.length + " years = " + (r === null ? "—" : fmt(r, 3)),
      as: t("عدد السنوات صغير، فالارتباط حساس لسنة واحدة شاذة.", "The number of years is small, so the correlation is sensitive to one unusual year."),
      cn: t("الارتباط " + (r === null ? "غير محسوب" : fmt(r, 3)) + "؛ لا يظهر أن انضمام مستودعات جديدة يفسّر حجم الإيداعات في نفس السنة.",
            "The correlation is " + (r === null ? "not computable" : fmt(r, 3)) + "; new repositories joining do not appear to explain the same year's deposits.")
    };
  }});

ana({ sec: "time",
  t: ["آخر 12 شهراً", "The last twelve months"],
  s: ["الإيداعات في آخر 12 شهراً، ومقارنتها بالـ12 السابقة.", "Deposits in the last twelve months compared with the twelve before."],
  ex: { what: ["بيحسب فرق المستوى المعدّل بين آخر شهر ونفس الشهر من السنة السابقة.", "It takes the adjusted level difference between the last month and the same month a year earlier."],
        ana: ["زي ما تقارن مبيعات آخر سنة بمبيعات السنة اللي قبلها في نفس الشهر.", "Like comparing the last year's sales with the year before at the same month."],
        where: ["السلسلة المعدّلة، آخر شهر متاح.", "The adjusted series at the latest available month."],
        why: ["عشان ده الرقم اللي يوصف الوضع الحالي، وبيتغذّى منه الإسقاط في شاشة المحاكاة.", "So this is the figure describing the present, and it feeds the simulation screen."] },
  run: function () {
    var a = adjAt(NLAST[0]), p = prevYearMonth(NLAST[0]), b = p ? adjAt(p[0]) : null;
    return {
      html: figs([[t("آخر شهر", "Last month"), NLAST[0], "", fmtN(a) + t(" مجموعة معدّلة", " adjusted datasets")],
                  [t("قبله بسنة", "A year earlier"), p ? p[0] : "—", "", b === null ? "—" : fmtN(b)],
                  [t("الإيداعات", "Deposits"), fmtN(a - b), t("مجموعة", "datasets"), ""],
                  [t("النمو", "Growth"), pct((a / b - 1) * 100), "", ""]]),
      f: "deposits(12m) = adjusted(" + NLAST[0] + ") − adjusted(" + (p ? p[0] : "—") + ")\n" +
         "              = " + fmtN(a) + " − " + fmtN(b) + " = " + fmtN(a - b) + "\n" +
         "growth = " + pct((a / b - 1) * 100),
      as: t("الشهر الأخير قد يكون غير مكتمل، لأن السحب جرى في " + META.retrieved_utc.slice(0, 10) + ".", "The last month may be incomplete, because the snapshot was taken on " + META.retrieved_utc.slice(0, 10) + "."),
      cn: t("في آخر 12 شهراً أُضيف " + fmtN(a - b) + " مجموعة (" + pct((a / b - 1) * 100) + ") بالسلسلة المعدّلة، وده المعدل المستخدم افتراضياً في المحاكاة.",
            "In the last twelve months " + fmtN(a - b) + " datasets were added (" + pct((a / b - 1) * 100) + ") on the adjusted series, and that is the default rate in the simulation.")
    };
  }});
