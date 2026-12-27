/* ============================================================================
   Section 1 — the network: size and distribution (1–4)
   ========================================================================== */
sec("net", "الشبكة: الحجم والتوزيع", "The network: size and distribution");
var TOT = dsTotal(measured());

ana({ sec: "net",
  t: ["حجم الشبكة كرقم واحد", "The size of the network in one number"],
  s: ["عدد المستودعات والدول ومجموع مجموعات البيانات الموثقة، بمصدر كل جزء.", "Repositories, countries, and the documented dataset total, with the source of each part."],
  ex: { what: ["بيجمع كل مجموعات البيانات اللي عندنا لها رقم، ويفصل كل جزء بمصدره.", "It adds every dataset count we have a figure for and keeps each part with its source."],
        ana: ["زي ما تجمع مبيعات فروع محل: بعضها من الكاشير، وبعضها من تقرير، وبعضها ناقص.", "Like adding a shop's branch sales: some from the till, some from a report, some missing."],
        where: ["واجهات المستودعات، وصفحة المشروع، وقائمة المستودعات، في يوم واحد.", "The repositories' APIs, the project page, and the repository list, on one day."],
        why: ["عشان تعرف الحد الأدنى المؤكد لحجم الشبكة، من غير تقديرات.", "So you know the confirmed minimum size, without estimates."] },
  run: function () {
    var l = live(), r = INST.filter(function (x) { return x.ds_src === "registry"; }), n = INST.filter(function (x) { return x.ds === null; });
    return {
      html: figs([
        [t("مستودعات", "Repositories"), fmtN(INST.length), "", t("القائمة الرسمية", "official list")],
        [t("دول", "Countries"), fmtN(Object.keys(CN).length), "", t("القائمة الرسمية", "official list")],
        [t("مجموعات موثقة", "Documented datasets"), fmtN(TOT), "", t("مقاس + منشور + مكتوب", "measured + published + stated")],
        [t("منها مقاسة", "Measured"), fmtN(dsTotal(l)), "", l.length + t(" مستودعاً", " repositories")],
        [t("منها هارفارد", "Harvard"), fmtN(META.harvard.datasets), "", t("صفحة المشروع", "project page")],
        [t("بدون رقم", "No figure"), fmtN(n.length), "", t("مستودعات", "repositories")]
      ]),
      f: "documented = measured(" + l.length + " repos) + Harvard + list figures(" + r.length + " repos)\n" +
         "           = " + fmtN(dsTotal(l)) + " + " + fmtN(META.harvard.datasets) + " + " + fmtN(dsTotal(r)) + " = " + fmtN(TOT) + "\n" +
         "not measurable = " + n.length + " repositories",
      as: t("الرقم حد أدنى: أي مستودع بدون رقم غير محسوب وغير مقدّر.", "The figure is a minimum: any repository without a figure is neither counted nor estimated."),
      cn: t("الشبكة " + INST.length + " مستودعاً في " + Object.keys(CN).length + " دولة، ومجموعها الموثق " + fmtN(TOT) + " مجموعة، منها " +
            fmtN(META.harvard.datasets) + " في هارفارد وحدها.", "The network is " + INST.length + " repositories in " + Object.keys(CN).length +
            " countries, with " + fmtN(TOT) + " documented datasets, of which " + fmtN(META.harvard.datasets) + " sit in Harvard alone.")
    };
  }});

ana({ sec: "net",
  t: ["توزيع المستودعات على الدول", "How repositories spread across countries"],
  s: ["أعلى خمس دول، وعدد الدول التي تملك مستودعاً واحداً فقط.", "The top five countries, and how many countries have only one repository."],
  ex: { what: ["بيحسب نصيب أعلى خمس دول من عدد المستودعات، وعدد الدول اللي عندها مستودع واحد.", "It computes the top five countries' share of repositories and how many countries have just one."],
        ana: ["زي ما تعد الفروع في كل مدينة: مدينة فيها عشرين فرع، وعشر مدن فيها فرع واحد لكل واحدة.", "Like counting branches per city: one city with twenty, ten cities with one each."],
        where: ["عمود الدولة في القائمة الرسمية.", "The country column of the official list."],
        why: ["عشان تعرف إذا كانت الشبكة موزعة فعلاً ولا مركزة في شوية دول.", "So you see whether the network is genuinely spread out or concentrated in a few countries."] },
  run: function () {
    var arr = Object.keys(CN).map(function (k) { return [k, CN[k].n]; }).sort(function (a, b) { return b[1] - a[1]; });
    var top5 = arr.slice(0, 5).reduce(function (s, r) { return s + r[1]; }, 0);
    var ones = arr.filter(function (r) { return r[1] === 1; }).length;
    return {
      html: figs([
        [t("أعلى خمس دول", "Top five countries"), fmtN(top5), t("مستودعاً", "repositories"), arr.slice(0, 5).map(function (r) { return t(cAr(r[0]), r[0]); }).join(" · ")],
        [t("نصيبها", "Their share"), pct(top5 / INST.length * 100), "", t("من " + INST.length, "of " + INST.length)],
        [t("دول بمستودع واحد", "Countries with one repository"), fmtN(ones), t("دولة", "countries"), t("من " + arr.length, "of " + arr.length)],
        [t("المتوسط لكل دولة", "Average per country"), fmt(INST.length / arr.length, 2), t("مستودعاً", "repositories"), ""]
      ]),
      f: "top5 = " + arr.slice(0, 5).map(function (r) { return r[0] + " " + r[1]; }).join(" + ") + " = " + top5 + "\n" +
         "share = " + top5 + " / " + INST.length + " = " + pct(top5 / INST.length * 100) + "\n" +
         "one-repository countries = " + ones + " of " + arr.length,
      as: t("العدد بيمثل المستودعات المسجلة، مش حجم البيانات.", "The count is registered repositories, not data volume."),
      cn: t("الشبكة موزعة على " + arr.length + " دولة، لكن " + ones + " دولة منها عندها مستودع واحد فقط، وأعلى خمس دول تحمل " +
            pct(top5 / INST.length * 100) + " من المستودعات.", "The network spans " + arr.length + " countries, but " + ones +
            " of them have a single repository, and the top five countries hold " + pct(top5 / INST.length * 100) + " of the repositories.")
    };
  }});

ana({ sec: "net",
  t: ["أكبر عشرة مستودعات ونصيبها", "The ten largest repositories and their share"],
  s: ["نصيب أكبر عشرة مستودعات من مجموع الأرقام الموثقة.", "The share of the ten largest repositories in the documented total."],
  ex: { what: ["بيجمع أكبر عشرة مستودعات ويقارن مجموعها بالمجموع الكلي.", "It adds the ten largest repositories and compares them with the total."],
        ana: ["زي ما تلاقي عشرة محلات بيمثلوا معظم السوق، والباقي محلات صغيرة.", "Like finding ten shops that make up most of a market while the rest are small."],
        where: ["أرقام المستودعات الموثقة في اللقطة.", "The documented repository figures in the snapshot."],
        why: ["عشان تعرف إن الحديث عن الشبكة في معظمه حديث عن شوية مستودعات.", "So you know that talk about the network is mostly talk about a handful of repositories."] },
  run: function () {
    var arr = measured().slice().sort(function (a, b) { return b.ds - a.ds; });
    var top = arr.slice(0, 10), s = dsTotal(top);
    return {
      html: figs([
        [t("أكبر عشرة", "Top ten"), fmtN(s), t("مجموعة", "datasets"), t("من " + fmtN(TOT), "of " + fmtN(TOT))],
        [t("نصيبها", "Their share"), pct(s / TOT * 100), "", ""],
        [t("الأكبر", "Largest"), fmtN(arr[0].ds), t("مجموعة", "datasets"), esc(arr[0].name)],
        [t("رقم عشرة", "Tenth"), fmtN(arr[9].ds), t("مجموعة", "datasets"), esc(arr[9].name)]
      ]),
      f: "share = sum(top 10) / documented total\n      = " + fmtN(s) + " / " + fmtN(TOT) + " = " + pct(s / TOT * 100),
      as: t("المجموع يشمل هارفارد برقم صفحة المشروع، وهو أكبر مستودع.", "The total includes Harvard at its project-page figure, and it is the largest repository."),
      cn: t("أكبر عشرة مستودعات تحمل " + pct(s / TOT * 100) + " من كل مجموعات البيانات الموثقة، وأكبرها " + esc(arr[0].name) + " وحدها " +
            pct(arr[0].ds / TOT * 100) + ".", "The ten largest repositories hold " + pct(s / TOT * 100) + " of all documented datasets, and the largest, " +
            esc(arr[0].name) + ", alone holds " + pct(arr[0].ds / TOT * 100) + ".")
    };
  }});

ana({ sec: "net",
  t: ["الوسيط والمتوسط: مستودع نموذجي ولا مستودع عملاق", "Median and mean: a typical repository or a giant one"],
  s: ["الوسيط والمتوسط لعدد مجموعات البيانات لكل مستودع، والفرق بينهما.", "The median and the mean dataset count per repository, and the gap between them."],
  ex: { what: ["بيحسب الرقم اللي في نص الترتيب (الوسيط) والمتوسط الحسابي، ويقارن.", "It computes the middle value (median) and the arithmetic mean, then compares them."],
        ana: ["زي متوسط دخل حي فيه ملياردير: المتوسط بيطلع عالي، والوسيط بيوصف الناس الفعلية.", "Like the average income of a neighbourhood with one billionaire: the mean looks high, the median describes the actual residents."],
        where: ["أرقام المستودعات المقاسة من واجهاتها.", "Repository figures measured from their APIs."],
        why: ["عشان تعرف إن «متوسط المستودع» كلمة مضللة لو المتوسط بعيد عن الوسيط.", "So you see that the average repository is a misleading phrase when the mean sits far from the median."] },
  run: function () {
    var m = measured(), ds = m.map(function (x) { return x.ds; });
    var med = median(ds), mn = mean(ds);
    return {
      html: figs([
        [t("الوسيط", "Median"), fmtN(med), t("مجموعة", "datasets"), t("نص المستودعات أقل من كده", "half the repositories are below")],
        [t("المتوسط", "Mean"), fmtN(mn), t("مجموعة", "datasets"), t("متأثر بالمستودعات العملاقة", "pulled up by the giants")],
        [t("النسبة بينهم", "Ratio"), fmt(mn / med, 1) + "×", "", ""],
        [t("مستودعات مقاسة", "Repositories measured"), fmtN(m.length), "", ""]
      ]),
      f: "median = middle value of " + m.length + " repositories = " + fmtN(med) + "\n" +
         "mean = sum / n = " + fmtN(dsTotal(m)) + " / " + m.length + " = " + fmtN(mn) + "\n" +
         "mean / median = " + fmt(mn / med, 1),
      as: t("المستودعات اللي بدون رقم مستبعدة، وده يرجّح المتوسط لتحت قليلاً.", "Repositories without a figure are excluded, which nudges the mean down slightly."),
      cn: t("المستودع النموذجي فيه حوالي " + fmtN(med) + " مجموعة، بينما المتوسط " + fmtN(mn) +
            "، أي " + fmt(mn / med, 1) + " أضعاف الوسيط: الشبكة فيها قليل من العملاقة وكثير من الصغيرة.",
            "The typical repository holds about " + fmtN(med) + " datasets while the mean is " + fmtN(mn) + ", " + fmt(mn / med, 1) +
            " times the median: the network has a few giants and many small repositories.")
    };
  }});
