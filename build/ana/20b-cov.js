/* ============================================================================
   Section 2 continued (14–17)
   ========================================================================== */
ana({ sec: "cov",
  t: ["المستودعات التي بلا رقم إطلاقاً", "Repositories with no figure at all"],
  s: ["كم مستودعاً ليس له رقم من أي مصدر، وما يعنيه ذلك للمجموع.", "How many repositories have no figure from any source, and what that means for the total."],
  ex: { what: ["بيعد المستودعات اللي ما لها رقم لا من الواجهة ولا من الصفحة ولا من القائمة.", "It counts repositories with no figure from the API, the page, or the list."],
        ana: ["زي قائمة ضيوف فيها أسماء بدون رقم هاتف: موجودين، لكن ما تقدرش تتواصل معاهم.", "Like a guest list with names but no phone numbers: they exist, but you cannot reach them."],
        where: ["مقارنة مصادر الرقم الثلاثة لكل مستودع.", "Comparing the three figure sources for each repository."],
        why: ["عشان المجموع يبقى حداً أدنى، وتعرف حجم الجزء الذي لا تعرفه.", "So the total stays a minimum and you know the size of what you do not know."] },
  run: function () {
    var n = INST.filter(function (x) { return x.ds === null; });
    var live0 = n.filter(function (x) { return x.probe === "ok"; });
    return {
      html: figs([
        [t("بدون رقم", "No figure"), fmtN(n.length), t("مستودعاً", "repositories"), pct(n.length / INST.length * 100)],
        [t("منها لم ترد", "Of which unanswered"), fmtN(n.length - live0.length), "", t("رفض أو انقطاع", "refused or unreachable")],
        [t("لها رقم لكن صفر", "Figure of zero"), fmtN(INST.filter(function (x) { return x.ds === 0; }).length), "", t("مستودعات فارغة", "empty repositories")]
      ]) + tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("منذ", "Since")],
               n.map(function (x) { return [esc(x.name), t(cAr(x.country), x.country), String(x.since)]; })),
      f: "no figure = " + n.length + " of " + INST.length + " = " + pct(n.length / INST.length * 100) + "\n" +
         "these are excluded from every sum in this app, not estimated",
      as: t("الاستبعاد مقصود: أي تقدير لهم كان سيكون رقماً مخترعاً.", "The exclusion is deliberate: any estimate for them would be an invented number."),
      cn: t(n.length + " مستودعاً بلا رقم (" + pct(n.length / INST.length * 100) + ")، ولا أحد منها مقدَّر في هذا التطبيق.",
            n.length + " repositories have no figure (" + pct(n.length / INST.length * 100) + "), and none of them is estimated anywhere in this app.")
    };
  }});

ana({ sec: "cov",
  t: ["هارفارد: الرقم الذي لا يُقاس", "Harvard: the figure that cannot be measured"],
  s: ["رقم هارفارد من صفحة المشروع، ونصيبه من الشبكة، وأرقامه الأخرى.", "Harvard's figure from the project page, its share of the network, and its other published numbers."],
  ex: { what: ["هارفارد أكبر مستودع، وواجهتها ترفض الطلبات الآلية، فبياخد رقمها من صفحة المشروع المنشورة.", "Harvard is the largest repository, its API refuses automated requests, so its figure is taken from the published project page."],
        ana: ["زي ما تاخد رقم مبيعات أكبر محل من لوحة معلقة على بابه، لأن الكاشير مش بيرد على التليفون.", "Like taking the biggest shop's sales from the sign on its door because the till does not answer the phone."],
        where: ["صفحة Explore the Dataverse: 121,613 مجموعة منشورة، و2,935,397 استشهاداً، و16,923,047 مشاهدة.", "The Explore the Dataverse page: 121,613 published datasets, 2,935,397 citations, 16,923,047 views."],
        why: ["عشان الرقم يبقى موثقاً بمصدره، ومكتوب إنه غير مقاس في هذا اليوم.", "So the figure stays documented with its source, and marked as not measured on this day."] },
  run: function () {
    var hv = META.harvard.datasets;
    return {
      html: figs([
        [t("مجموعات هارفارد", "Harvard datasets"), fmtN(hv), "", t("صفحة المشروع", "project page")],
        [t("نصيبها من الموثق", "Share of documented"), pct(hv / TOT * 100), "", ""],
        [t("استشهادات مرتبطة", "Linked citations"), fmtN(META.harvard.citations), "", t("صفحة المشروع", "project page")],
        [t("مشاهدات فريدة", "Unique views"), fmtN(META.harvard.views), "", t("منذ 2020", "since 2020")]
      ]),
      f: "Harvard share = " + fmtN(hv) + " / " + fmtN(TOT) + " = " + pct(hv / TOT * 100) + "\n" +
         "citations per dataset = " + fmtN(META.harvard.citations) + " / " + fmtN(hv) + " = " + fmt(META.harvard.citations / hv, 1),
      as: t("الرقم منشور على صفحة المشروع بتاريخ السحب، ومش مقاساً من الواجهة لأنها ترفض الوصول الآلي (403).", "The figure is published on the project page at the retrieval date and is not measured from the API, which refuses automated access (403)."),
      cn: t("هارفارد وحدها " + pct(hv / TOT * 100) + " من كل ما وثّقناه، ولكل مجموعة فيها " + fmt(META.harvard.citations / hv, 1) + " استشهاد مرتبط في المتوسط.",
            "Harvard alone is " + pct(hv / TOT * 100) + " of everything documented, and each of its datasets carries " + fmt(META.harvard.citations / hv, 1) + " linked citations on average.")
    };
  }});

ana({ sec: "cov",
  t: ["نسخ البرنامج في الشبكة", "Software versions across the network"],
  s: ["توزيع إصدارات داتافيرس في المستودعات التي أعلنت إصدارها.", "The spread of Dataverse versions among repositories that reported one."],
  ex: { what: ["بيقرا رقم الإصدار من نقطة /api/info/version في كل مستودع ويجمّعها.", "It reads the version string from each repository's /api/info/version endpoint and groups them."],
        ana: ["زي ما تعرف إصدار نظام التشغيل على أجهزة شركة: النسخ القديمة بتاخد تحديثات أقل.", "Like knowing the operating-system version on a company's machines: older releases get fewer updates."],
        where: ["نقطة الإصدار في كل مستودع يوم السحب.", "The version endpoint on each repository on the retrieval day."],
        why: ["عشان تعرف إن الشبكة مش كلها على نفس النسخة، وده بيأثر على الميزات والتوافق.", "So you see the network is not all on one version, which affects features and compatibility."] },
  run: function () {
    var vs = {}, n = 0, ok = 0;
    INST.forEach(function (x) {
      if (!x.version) return;
      ok++;
      var major = String(x.version).replace(/[^0-9.]/g, "").split(".").slice(0, 2).join(".");
      vs[major] = (vs[major] || 0) + 1;
    });
    var keys = Object.keys(vs).sort(function (a, b) { return vs[b] - vs[a]; });
    var six = keys.filter(function (k) { return k.indexOf("6.") === 0; }).reduce(function (s, k) { return s + vs[k]; }, 0);
    return {
      html: svgBars(keys.slice(0, 8).map(function (k) { return { label: k, v: vs[k], color: COLORS[3] }; }), { ml: 80 }) + figs([
        [t("أعلنت إصدارها", "Reported a version"), fmtN(ok), t("مستودعاً", "repositories"), t("من " + INST.length, "of " + INST.length)],
        [t("على 6.x", "On 6.x"), fmtN(six), t("مستودعاً", "repositories"), pct(six / (ok || 1) * 100) + t(" من المعلنة", " of those reporting")],
        [t("أكثر إصدار شيوعاً", "Most common"), keys[0] || "—", "", (vs[keys[0]] || 0) + t(" مستودعاً", " repositories")]
      ]),
      f: "version grouped by major.minor from /api/info/version\nrepositories reporting = " + ok + " of " + INST.length,
      as: t("رقم الإصدار كما يعلنه المستودع، وبعض المستودعات ما أعلنتش إصدارها.", "The version is as the repository reports it, and some repositories reported none."),
      cn: t(fmtN(ok) + " مستودعاً أعلنت إصدارها، و" + pct(six / (ok || 1) * 100) + " منها على 6.x، وأكثر إصدار شيوعاً " + (keys[0] || "—") + ".",
            fmtN(ok) + " repositories reported a version, " + pct(six / (ok || 1) * 100) + " of them on 6.x, and the most common is " + (keys[0] || "—") + ".")
    };
  }});

ana({ sec: "cov",
  t: ["الملفات والتنزيلات لكل مجموعة", "Files and downloads per dataset"],
  s: ["متوسط عدد الملفات والتنزيلات لكل مجموعة بيانات في المستودعات المقاسة.", "Average files and downloads per dataset across measured repositories."],
  ex: { what: ["بيقسم مجموع الملفات ومجموع التنزيلات على مجموع المجموعات في المستودعات التي أعلنت الأرقام.", "It divides total files and downloads by total datasets in the repositories that reported the figures."],
        ana: ["زي ما تقول: كل كتاب في المكتبة فيه كام صفحة، واتستعار كام مرة.", "Like saying how many pages each book has and how many times it was borrowed."],
        where: ["نقطتا /api/info/metrics/files و/downloads في كل مستودع.", "The /api/info/metrics/files and /downloads endpoints on each repository."],
        why: ["عشان تعرف إن المجموعة مش وحدة متساوية: فيه مجموعات بملف واحد وأخرى بآلاف الملفات.", "So you see a dataset is not a uniform unit: some hold one file, others thousands."] },
  run: function () {
    var m = measured().filter(function (x) { return x.files !== null; });
    var f = m.reduce(function (s, x) { return s + x.files; }, 0), d = m.reduce(function (s, x) { return s + (x.downloads || 0); }, 0);
    var t2 = m.reduce(function (s, x) { return s + x.ds; }, 0);
    var best = m.slice().sort(function (a, b) { return (b.downloads || 0) / b.ds - (a.downloads || 0) / a.ds; }).slice(0, 3);
    return {
      html: figs([
        [t("ملفات لكل مجموعة", "Files per dataset"), fmt(f / t2, 1), "", fmtN(f) + t(" ملفاً", " files")],
        [t("تنزيلات لكل مجموعة", "Downloads per dataset"), fmt(d / t2, 0), "", fmtN(d) + t(" تنزيلاً", " downloads")],
        [t("أعلى مستودع", "Highest repository"), fmt((best[0].downloads || 0) / best[0].ds, 0), t("تنزيلاً لكل مجموعة", "downloads per dataset"), esc(best[0].name)]
      ]),
      f: "files per dataset = " + fmtN(f) + " / " + fmtN(t2) + " = " + fmt(f / t2, 1) + "\n" +
         "downloads per dataset = " + fmtN(d) + " / " + fmtN(t2) + " = " + fmt(d / t2, 0),
      as: t("التنزيلات تراكمية منذ بداية كل مستودع، ومش معدّلة حسب عمره.", "Downloads are cumulative since each repository began and are not adjusted for its age."),
      cn: t("كل مجموعة فيها " + fmt(f / t2, 1) + " ملفاً في المتوسط، وبتتنزّل " + fmt(d / t2, 0) + " مرة؛ فالرقم «مجموعة» مش وحدة قياس واحدة.",
            "Each dataset holds " + fmt(f / t2, 1) + " files on average and is downloaded " + fmt(d / t2, 0) + " times, so the word dataset is not one unit of measure.")
    };
  }});
