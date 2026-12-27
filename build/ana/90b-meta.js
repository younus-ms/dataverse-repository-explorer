/* ============================================================================
   Section 9 continued (100–106)
   ========================================================================== */
ana({ sec: "meta",
  t: ["خمسة أرقام تكفي لوصف الشبكة", "Five figures that describe the network"],
  s: ["الخمسة التي لو نسيت الباقي تبقى كافية.", "The five that would still be enough if the rest were forgotten."],
  ex: { what: ["بيختار خمسة أرقام محسوبة من اللقطة ويجمعها في مكان واحد.", "It picks five figures computed from the snapshot and puts them together."],
        ana: ["زي ما تلخص كتاباً في خمس جمل.", "Like summarising a book in five sentences."],
        where: ["كل الأرقام من اللقطة نفسها، بنفس تاريخ السحب.", "All figures from the same snapshot on the same retrieval date."],
        why: ["عشان يكون عندك ملخص تحمله بلا حاجة لقراءة 106 تحليلاً.", "So you have a summary to carry without reading 106 analyses."] },
  run: function () {
    var egOnlyN = EROWS.filter(egOnly).length;
    return {
      html: figs([
        [t("مستودعات", "Repositories"), fmtN(INST.length), "", t("في " + Object.keys(CN).length + " دولة", "in " + Object.keys(CN).length + " countries")],
        [t("مجموعات موثقة", "Documented datasets"), fmtN(TOT), "", t("حد أدنى", "a minimum")],
        [t("مقاسة مباشرة", "Measured directly"), fmtN(live().length), t("مستودعاً", "repositories"), pct(live().length / INST.length * 100)],
        [t("عن مصر", "About Egypt"), fmtN(EGY.facet_total), t("مجموعة", "datasets"), t("منها " + egOnlyN + " عن مصر وحدها", egOnlyN + " about Egypt alone")],
        [t("نمو السنة", "This year's growth"), pct((adjAt(NLAST[0]) / adjAt((NLAST[0].slice(0, 4) * 1 - 1) + "-12") - 1) * 100, 1), "", t("بعد استبعاد إعادة العدّ", "re-counts removed")]
      ]),
      f: "repositories = " + INST.length + ", documented = " + fmtN(TOT) + ", measured = " + live().length + ", Egypt = " + EGY.facet_total + ", growth = " + pct((adjAt(NLAST[0]) / adjAt((NLAST[0].slice(0, 4) * 1 - 1) + "-12") - 1) * 100, 1),
      as: t("الملخص لا يغني عن التحليل: كل رقم هنا له تحليل يشرحه.", "The summary does not replace the analyses: each figure here has one that explains it."),
      cn: t("شبكة من " + INST.length + " مستودعاً تحمل " + fmtN(TOT) + " مجموعة موثقة، " + pct(live().length / INST.length * 100) +
            " منها مقاس مباشرة، وفيها " + fmtN(EGY.facet_total) + " مجموعة عن مصر، وتنمو " + pct((adjAt(NLAST[0]) / adjAt((NLAST[0].slice(0, 4) * 1 - 1) + "-12") - 1) * 100, 1) + " في السنة.",
            "A network of " + INST.length + " repositories holds " + fmtN(TOT) + " documented datasets, " + pct(live().length / INST.length * 100) +
            " measured directly, with " + fmtN(EGY.facet_total) + " about Egypt, growing " + pct((adjAt(NLAST[0]) / adjAt((NLAST[0].slice(0, 4) * 1 - 1) + "-12") - 1) * 100, 1) + " a year.")
    };
  }});

ana({ sec: "meta",
  t: ["ما لا تقوله الشبكة عن مصر", "What the network does not say about Egypt"],
  s: ["أربعة أرقام تحدد حدود المعرفة عن مصر في هذه الشبكة.", "Four figures that bound what this network can say about Egypt."],
  ex: { what: ["بيجمع الأرقام التي تحدد الحدود: صفر مستودعات، ومجموعات قطرية قليلة، وفجوة ميتاداتا.", "It gathers the bounding figures: zero repositories, few national datasets, and a metadata gap."],
        ana: ["زي ما تعرف إن صورتك عن مدينة مأخوذة من كاميرا واحدة.", "Like knowing your picture of a city comes from one camera."],
        where: ["القائمة الرسمية، وفلتر الدولة، والقياس النصّي.", "The official list, the country filter, and the text measure."],
        why: ["عشان تحدد ما يمكن أن تستنتجه وما لا يمكن.", "So you know what can and cannot be concluded."] },
  run: function () {
    var only = EROWS.filter(egOnly).length;
    return {
      html: figs([[t("مستودعات مصرية", "Egyptian repositories"), "0", "", t("غير موجودة", "none")],
                  [t("مجموعات قطرية", "National datasets"), fmtN(only), "", t("من " + EROWS.length, "of " + EROWS.length)],
                  [t("فجوة النص والفلتر", "Text minus filter"), fmtN(INSUM_TEXT() - EGY.facet_total), "", t("مجموعة", "datasets")],
                  [t("مستودعات عربية", "Arab repositories"), "2", "", t("في لبنان", "in Lebanon")]]),
      f: "Egyptian repositories = 0\nnational datasets = " + only + " of " + EROWS.length + "\ntext measure = " + INSUM_TEXT() + " vs filter = " + EGY.facet_total,
      as: t("القياس النصّي أوسع من الفلتر، والفارق حد أعلى لما يفوته الفلتر.", "The text measure is wider than the filter, and the gap is an upper bound on what the filter misses."),
      cn: t("لا يوجد مستودع مصري، والدراسات القطرية " + only + " فقط من " + EROWS.length + "، أي أن ما تعرفه الشبكة عن مصر هو بيانات عن مصر لا بيانات من مصر.",
            "There is no Egyptian repository and national studies are only " + only + " of " + EROWS.length + ", so what the network knows about Egypt is data about Egypt, not from Egypt.")
    };
  }});

function INSUM_TEXT() { return INST.reduce(function (s, x) { return s + (x.text_egypt || 0); }, 0); }

ana({ sec: "meta",
  t: ["الترتيب بدون هارفارد", "The ranking without Harvard"],
  s: ["أكبر المستودعات بعد استبعاد هارفارد من الحساب.", "The largest repositories once Harvard is left out."],
  ex: { what: ["بيعيد ترتيب المستودعات المقاسة بعد استبعاد هارفارد.", "It re-ranks measured repositories with Harvard excluded."],
        ana: ["زي ما تشيل المتصدر من الترتيب وتشوف من بعده.", "Like removing the leader from a ranking and seeing who follows."],
        where: ["أرقام المستودعات المقاسة.", "The measured repository figures."],
        why: ["عشان تعرف من يحمل الحجم بعد المستودع الأول.", "So you know who carries volume after the first repository."] },
  run: function () {
    var m = measured().filter(function (x) { return x.name !== "Harvard Dataverse"; }).sort(function (a, b) { return b.ds - a.ds; });
    return {
      html: tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("مجموعات", "Datasets"), t("نصيبه", "Share")],
                m.slice(0, 6).map(function (x) { return [esc(x.name), t(cAr(x.country), x.country), fmtN(x.ds), pct(x.ds / TOT * 100)]; })),
      f: "without Harvard, largest = " + m[0].name + " with " + fmtN(m[0].ds),
      as: t("هارفارد غير داخلة في هذا الترتيب لأن رقمها من صفحة المشروع.", "Harvard is outside this ranking because its figure comes from the project page."),
      cn: t("بعد هارفارد يأتي " + esc(m[0].name) + " بـ" + fmtN(m[0].ds) + " مجموعة، أي أن الشبكة ليست مستودعاً واحداً وباقيها صغير: الثاني والثالث كبيران أيضاً.",
            "After Harvard comes " + esc(m[0].name) + " with " + fmtN(m[0].ds) + ", so the network is not one repository with a small tail: the second and third are large as well.")
    };
  }});

ana({ sec: "meta",
  t: ["الفارق بين الأول والثاني", "The gap between first and second"],
  s: ["الفرق بين أكبر مستودع والمستودع التالي له.", "The difference between the largest repository and the next one."],
  ex: { what: ["بيقارن حجم أكبر مستودع بالذي بعده مباشرة.", "It compares the largest repository with the one right after it."],
        ana: ["زي ما تقارن طول أطول برج بالبرج اللي بعده.", "Like comparing the tallest tower with the next one."],
        where: ["أرقام المستودعات المقاسة.", "The measured repository figures."],
        why: ["عشان تعرف إن الشبكة ليست أكثر من مستودع واحد مسيطر.", "So you see whether the network is dominated by one repository."] },
  run: function () {
    var m = measured().slice().sort(function (a, b) { return b.ds - a.ds; });
    return {
      html: figs([[t("الأول", "First"), esc(m[0].name), "", fmtN(m[0].ds)],
                  [t("الثاني", "Second"), esc(m[1].name), "", fmtN(m[1].ds)],
                  [t("الفارق", "Gap"), fmtN(m[0].ds - m[1].ds), t("مجموعة", "datasets"), fmt(m[0].ds / Math.max(m[1].ds, 1), 1) + "×"],
                  [t("نصيب الأول", "First's share"), pct(m[0].ds / TOT * 100), "", ""]]),
      f: "first = " + m[0].name + " " + fmtN(m[0].ds) + ", second = " + m[1].name + " " + fmtN(m[1].ds) + "\nratio = " + fmt(m[0].ds / Math.max(m[1].ds, 1), 1),
      as: t("هارفارد أكبر مستودع، ورقمها من صفحة المشروع.", "Harvard is the largest and its figure comes from the project page."),
      cn: t("الأول أكبر من الثاني " + fmt(m[0].ds / Math.max(m[1].ds, 1), 1) + " مرة، أي أن الترتيب له قمة واضحة لا تقارب.",
            "The first is " + fmt(m[0].ds / Math.max(m[1].ds, 1), 1) + " times the second, so the ranking has a clear peak rather than a close race.")
    };
  }});

ana({ sec: "meta",
  t: ["هدف: الوصول إلى وسيط الدول السبع", "A target: reaching the median of the seven countries"],
  s: ["كم مجموعة تحتاج مصر للوصول إلى وسيط مجموعات الدول السبع.", "How many datasets Egypt needs to reach the median of the seven countries."],
  ex: { what: ["بيحسب وسيط مجموعات الدول السبع والفرق بينه وبين رقم مصر.", "It computes the median of the seven countries' counts and the gap to Egypt's figure."],
        ana: ["زي ما تسأل: عايز أوصل لمستوى النص في المجموعة، كام خطوة باقية؟", "Like asking how far to the middle of the group."],
        where: ["فلتر الدولة للدول السبع.", "The country filter for the seven."],
        why: ["عشان يبقى الهدف واقعياً وقابلاً للقياس.", "So the target is realistic and measurable."] },
  run: function () {
    var vals = PEERLIST.map(function (c) { return peerTotal(c); });
    var med = median(vals), eg = peerTotal("Egypt");
    return {
      html: figs([[t("وسيط السبع", "Median of seven"), fmtN(med), t("مجموعة", "datasets"), ""],
                  [t("مصر", "Egypt"), fmtN(eg), "", ""],
                  [t("الفرق", "Gap"), fmtN(med - eg), t("مجموعة", "datasets"), med > eg ? t("للوصول للوسيط", "to reach the median") : t("فوق الوسيط", "above the median")]]),
      f: "median of " + vals.join(", ") + " = " + fmtN(med) + "\nEgypt = " + fmtN(eg) + ", gap = " + fmtN(med - eg),
      as: t("الوسيط هنا لسبع دول فقط، وليس لكل دول العالم.", "The median here covers seven countries only, not the whole world."),
      cn: t("مصر تحتاج " + fmtN(Math.max(med - eg, 0)) + " مجموعة للوصول إلى وسيط السبع؛ وهو هدف أصغر من مضاعفة الرقم.",
            "Egypt needs " + fmtN(Math.max(med - eg, 0)) + " datasets to reach the seven-country median, a smaller goal than doubling.")
    };
  }});

ana({ sec: "meta",
  t: ["مصر مقابل متوسط السبع", "Egypt against the seven-country average"],
  s: ["مقارنة رقم مصر بمتوسط مجموعات الدول السبع.", "Egypt's figure compared with the average of the seven."],
  ex: { what: ["بيقسم مجموع السبع على سبعة ويقارن بمصر.", "It divides the seven countries' total by seven and compares with Egypt."],
        ana: ["زي ما تقارن درجة طالب بمتوسط الفصل.", "Like comparing a student's mark with the class average."],
        where: ["فلتر الدولة للدول السبع.", "The country filter for the seven."],
        why: ["عشان تعرف موقع مصر بالمتوسط لا بالترتيب فقط.", "So you see Egypt's position by the average, not only by rank."] },
  run: function () {
    var vals = PEERLIST.map(function (c) { return peerTotal(c); });
    var avg = mean(vals), eg = peerTotal("Egypt");
    return {
      html: figs([[t("المتوسط", "Average"), fmtN(avg), t("مجموعة", "datasets"), ""],
                  [t("مصر", "Egypt"), fmtN(eg), "", ""],
                  [t("الفرق", "Difference"), sgn(eg - avg, 0), t("مجموعة", "datasets"), pct((eg / avg - 1) * 100)]]),
      f: "average = " + vals.join(" + ") + " / 7 = " + fmtN(avg) + "\nEgypt / average = " + fmtN(eg) + " / " + fmtN(avg) + " = " + pct(eg / avg * 100),
      as: t("المتوسط يتأثر بجنوب أفريقيا (951) وتركيا (369).", "The average is pulled by South Africa (951) and Turkey (369)."),
      cn: t("مصر عند " + pct(eg / avg * 100) + " من متوسط السبع، أي أنها أقل من المتوسط بفارق واضح، والفارق ناتج عن تركيز بيانات المنطقة في دولتين.",
            "Egypt sits at " + pct(eg / avg * 100) + " of the seven-country average, clearly below it, and the gap comes from the region's data concentrating in two countries.")
    };
  }});

ana({ sec: "meta",
  t: ["كيف تستخدم هذه الشبكة عملياً", "How to use this network in practice"],
  s: ["ثلاث خطوات مبنية على الأرقام، لا على الرأي.", "Three steps built on the figures, not on opinion."],
  ex: { what: ["بيحوّل الأرقام إلى خطوات: أين تبحث، ماذا تتوقع، وماذا تتحقق.", "It turns the figures into steps: where to search, what to expect, and what to check."],
        ana: ["زي خريطة طريق مختصرة بعد قياس المسافات.", "Like a short route map after measuring the distances."],
        where: ["كل الأرقام من التحليلات السابقة.", "All figures come from the analyses above."],
        why: ["عشان التطبيق يبقى أداة لا تقريراً.", "So the app becomes a tool, not a report."] },
  run: function () {
    var top = INST.filter(function (x) { return x.by_country && x.by_country.Egypt; }).sort(function (a, b) { return b.by_country.Egypt - a.by_country.Egypt; })[0];
    return {
      html: '<ul class="plain">' +
        "<li>" + t("ابدأ من " + esc(top.name) + " (" + esc(top.country) + ") لأنه يحمل " + top.by_country.Egypt + " مجموعة عن مصر، ثم MELDATA في لبنان (19).",
                    "Start with " + esc(top.name) + " (" + esc(top.country) + ") because it holds " + top.by_country.Egypt + " datasets on Egypt, then MELDATA in Lebanon (19).") + "</li>" +
        "<li>" + t("توقّع أن " + pct(EROWS.filter(egGlobal).length / EROWS.length * 100) + " مما تجده تجميعات عالمية، وأن " + EROWS.filter(egOnly).length + " فقط عن مصر وحدها؛ فتحقق من التغطية قبل الاستخدام.",
                    "Expect " + pct(EROWS.filter(egGlobal).length / EROWS.length * 100) + " of what you find to be global compilations and only " + EROWS.filter(egOnly).length + " about Egypt alone, so check coverage before use.") + "</li>" +
        "<li>" + t("تحقق من السنة في كل مجموعة: " + pct(EROWS.filter(function (r) { return (r.published || "") >= "2025"; }).length / EROWS.length * 100) + " نُشرت في 2025–2026، والباقي أقدم، وفيه سنوات بلا إيداع.",
                    "Check the year in each dataset: " + pct(EROWS.filter(function (r) { return (r.published || "") >= "2025"; }).length / EROWS.length * 100) + " were published in 2025–2026, the rest are older, and some years have none.") + "</li>" +
        "</ul>",
      f: "largest Egypt holder = " + top.name + " (" + top.by_country.Egypt + ")\nglobal share of Egypt datasets = " + pct(EROWS.filter(egGlobal).length / EROWS.length * 100) + "\nrecent share = " + pct(EROWS.filter(function (r) { return (r.published || "") >= "2025"; }).length / EROWS.length * 100),
      as: t("الخطوات مبنية على أرقام هذه اللقطة، وقد تتغير بعد سحب جديد.", "The steps rest on this snapshot's figures and may change after a new retrieval."),
      cn: t("الطريق العملي هو: ابدأ من أكبر حامل، تحقق من التغطية، ثم من السنة؛ وبذلك تتجنب الخطأين الشائعين: اعتبار التجميع العالمي دراسة قطرية، واستخدام رقم قديم كأنه حديث.",
            "The practical route is: start from the largest holder, check the coverage, then the year, which avoids the two usual mistakes: taking a global compilation for a national study and using an old figure as a current one.")
    };
  }});
