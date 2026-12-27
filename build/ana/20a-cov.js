/* ============================================================================
   Section 2 — coverage: what could be measured (11–13)
   ========================================================================== */
sec("cov", "التغطية: ما أمكن قياسه وما لم يُقَس", "Coverage: what could be measured");

ana({ sec: "cov",
  t: ["كم مستودعاً ردّ على الطلب", "How many repositories answered the request"],
  s: ["عدد المستودعات التي أجابت واجهتها، ونصيبها من القائمة.", "How many repositories answered their API, and their share of the list."],
  ex: { what: ["بيعد المستودعات اللي ردّت على طلب واحد بسيط لعدد مجموعات البيانات، ويقارنها بالقائمة كلها.", "It counts the repositories that answered one simple request for their dataset count, and compares them with the whole list."],
        ana: ["زي ما تدق باب مية محل وتسأل: عندك كام منتج؟ اللي ردّ تعرف رقمه، واللي ما ردّش تعرف إنه ما ردّش.", "Like knocking on a hundred shop doors and asking how many products they hold: the ones that answer give a number, the rest only tell you they did not answer."],
        where: ["طلب واحد لكل مستودع: /api/info/metrics/datasets في يوم السحب.", "One request per repository: /api/info/metrics/datasets on the retrieval day."],
        why: ["عشان تعرف نسبة الشبكة اللي الرقم الإجمالي بيغطيها فعلاً.", "So you know what share of the network the total really covers."] },
  run: function () {
    var l = live().length, n = INST.length;
    return {
      html: figs([
        [t("ردّت", "Answered"), fmtN(l), t("مستودعاً", "repositories"), pct(l / n * 100)],
        [t("لم ترد", "Did not answer"), fmtN(n - l), t("مستودعاً", "repositories"), pct((n - l) / n * 100)],
        [t("الطلب", "Request"), "/api/info/metrics/datasets", "", t("لكل مستودع مرة واحدة", "once per repository")]
      ]),
      f: "answered / total = " + l + " / " + n + " = " + pct(l / n * 100),
      as: t("الرفض مش خطأ في البيانات: هو نتيجة موثّقة، ومكتوب سببها لكل مستودع.", "A refusal is not a data error: it is a recorded result, with its reason kept for each repository."),
      cn: t(l + " مستودعاً من " + n + " ردّت على الطلب (" + pct(l / n * 100) + ")، والباقي مسجّل باسمه وسببه.",
            l + " of " + n + " repositories answered (" + pct(l / n * 100) + "), and the rest are recorded by name and reason.")
    };
  }});

ana({ sec: "cov",
  t: ["أسباب عدم الرد", "Why repositories did not answer"],
  s: ["توزيع المستودعات التي لم تُقَس حسب سبب الرفض المسجّل.", "The repositories that could not be measured, grouped by the recorded reason."],
  ex: { what: ["بيجمع أسباب الرفض في فئات: حماية آلية، حائط ضد الروبوتات، خطأ خادم، نطاق لا يستجيب، شهادة غير صالحة.", "It groups refusals into categories: automated blocking, bot walls, server errors, hosts that do not answer, invalid certificates."],
        ana: ["زي ما تسجل أسباب عدم دخول بيوت في شارع: باب مقفول، جرس مش شغال، عنوان غلط.", "Like recording why you could not enter houses on a street: door locked, bell broken, wrong address."],
        where: ["سجل الطلبات نفسه، لكل مستودع سبب واحد.", "The request log itself, one reason per repository."],
        why: ["عشان تعرف إن الغياب مش كله بسبب واحد، وكل سبب له دلالة مختلفة.", "So you know the absence is not all one cause, and each cause means something different."] },
  run: function () {
    var g = failGroups(), keys = Object.keys(g).sort(function (a, b) { return g[b].length - g[a].length; });
    return {
      html: svgBars(keys.map(function (k) { return { label: k, v: g[k].length, color: COLORS[5] }; }), { ml: 230 }) +
        tbl([t("السبب", "Reason"), t("عدد", "Count"), t("أمثلة", "Examples")],
            keys.map(function (k) { return [esc(k), g[k].length, esc(g[k].slice(0, 3).join(" · "))]; })),
      f: "reasons counted over " + INST.filter(function (x) { return x.ds_src !== "api"; }).length + " repositories without a measured figure",
      as: t("الفئة مبنية على نص الخطأ المسجّل، ومش على تشخيص من عندنا.", "The category comes from the recorded error text, not from our own diagnosis."),
      cn: t("أكبر سبب هو " + keys[0] + " (" + g[keys[0]].length + " مستودعاً)، وبعده " + keys[1] + " (" + g[keys[1]].length + ").",
            "The largest reason is " + keys[0] + " (" + g[keys[0]].length + " repositories), followed by " + keys[1] + " (" + g[keys[1]].length + ").")
    };
  }});

ana({ sec: "cov",
  t: ["نصيب المقاس من المجموع الموثق", "The measured share of the documented total"],
  s: ["كم في المية من مجموع الأرقام جاء من واجهة المستودع مباشرة.", "What percentage of the total came straight from a repository's API."],
  ex: { what: ["بيقسم مجموع الأرقام المقاسة على المجموع الموثق كله.", "It divides the measured total by the whole documented total."],
        ana: ["زي ما تسأل: كام في المية من أرقام الميزانية شفتها بنفسك، وكام سمعتها؟", "Like asking what share of a budget's figures you saw yourself and what share you were told."],
        where: ["أرقام اللقطة: مقاسة، وهارفارد من الصفحة، وأرقام من القائمة.", "The snapshot's figures: measured, Harvard from the page, and figures from the list."],
        why: ["عشان تعرف وزن الجزء اللي تعتمد عليه بثقة أعلى.", "So you know the weight of the part you can rely on with more confidence."] },
  run: function () {
    var l = dsTotal(live()), r = dsTotal(INST.filter(function (x) { return x.ds_src === "registry"; })), hv = META.harvard.datasets;
    return {
      html: figs([
        [t("مقاس من الواجهات", "Measured from APIs"), pct(l / TOT * 100), "", fmtN(l) + t(" مجموعة", " datasets")],
        [t("هارفارد (صفحة المشروع)", "Harvard (project page)"), pct(hv / TOT * 100), "", fmtN(hv)],
        [t("من القائمة", "From the list"), pct(r / TOT * 100), "", fmtN(r)],
        [t("المجموع", "Total"), pct(100), "", fmtN(TOT)]
      ]),
      f: "measured share = " + fmtN(l) + " / " + fmtN(TOT) + " = " + pct(l / TOT * 100),
      as: t("أرقام القائمة تاريخها غير معلن، فهي موثقة لكن غير مقاسة اليوم.", "The list's figures carry no stated date, so they are documented but not measured today."),
      cn: t(pct(l / TOT * 100) + " من الحجم الموثق مقاس مباشرة، و" + pct(hv / TOT * 100) + " من رقم صفحة المشروع، والباقي من القائمة.",
            pct(l / TOT * 100) + " of the documented volume was measured directly, " + pct(hv / TOT * 100) + " comes from the project page, and the rest from the list.")
    };
  }});
