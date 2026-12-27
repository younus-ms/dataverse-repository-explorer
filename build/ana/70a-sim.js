/* ============================================================================
   Section 7 — simulations and scenarios (53–61)
   ========================================================================== */
sec("sim", "محاكاة وسيناريوهات", "Simulations and scenarios");

function simRateNow() { var B = simBase(); return B.rate; }
function projAt(v0, r, y0, y1) { return v0 * Math.pow(1 + r, y1 - y0); }

ana({ sec: "sim",
  t: ["ثلاثة سيناريوهات حتى 2030", "Three scenarios to 2030"],
  s: ["المجموع في 2030 بثلاثة معدلات: المقاس، ونصفه، وضعفه.", "The 2030 total at three rates: the measured one, half of it, and double."],
  ex: { what: ["بيطبق ثلاثة معدلات على نفس نقطة البداية ويقارن النواتج.", "It applies three rates to the same starting point and compares the outcomes."],
        ana: ["زي ما تحسب وصولك بثلاث سرعات: نفس الطريق، ثلاثة مواعيد.", "Like computing arrival at three speeds: same road, three times."],
        where: ["نقطة البداية من السلسلة المعدّلة في يوم السحب، والباقي حساب.", "The starting point from the adjusted series on the retrieval day, the rest arithmetic."],
        why: ["عشان تشوف إن اتجاه النمو لا يتغير بتغير المعدل في المدى القصير.", "So you see the direction does not change with the rate over a short horizon."] },
  run: function () {
    var B = simBase(), r = B.rate, y0 = B.y0, y1 = 2030;
    var a = projAt(B.v, r, y0, y1), b = projAt(B.v, r / 2, y0, y1), c = projAt(B.v, r * 2, y0, y1);
    return {
      html: figs([[t("المعدل المقاس", "Measured rate"), pct(r * 100, 2), "", fmtN(a) + t(" في 2030", " in 2030")],
                  [t("نصف المعدل", "Half the rate"), pct(r * 50, 2), "", fmtN(b)],
                  [t("ضعف المعدل", "Double the rate"), pct(r * 200, 2), "", fmtN(c)],
                  [t("المدى بين السيناريوهين", "Range"), fmtN(c - b), t("مجموعة", "datasets"), ""]]),
      f: "V(2030) = " + fmtN(B.v) + " × (1 + r)^" + (y1 - y0) + "\n" +
         "r = " + (r * 100).toFixed(2) + "% → " + fmtN(a) + "\n" +
         "r = " + (r * 50).toFixed(2) + "% → " + fmtN(b) + "\n" +
         "r = " + (r * 200).toFixed(2) + "% → " + fmtN(c),
      as: t("كل السيناريوهات تفترض استمرار المعدل بلا تغيير، وده افتراض قوي.", "All scenarios assume the rate holds unchanged, which is a strong assumption."),
      cn: t("في كل السيناريوهات الثلاثة يبقى المجموع فوق " + fmtN(b) + " في 2030، أي أن عدم اليقين في المعدل لا يغيّر الاتجاه: الشبكة تنمو في كل الحالات.",
            "In all three scenarios the total stays above " + fmtN(b) + " in 2030, so uncertainty about the rate does not change the direction: the network grows in every case.")
    };
  }});

ana({ sec: "sim",
  t: ["متى يصل المجموع إلى مليون", "When the total reaches one million"],
  s: ["السنة التي يبلغ فيها المجموع مليون مجموعة بالمعدل المقاس.", "The year the total reaches one million datasets at the measured rate."],
  ex: { what: ["بيحل المعادلة لعكس الاتجاه: أي سنة يصبح الرقم مليون.", "It solves the equation backwards: in which year the figure becomes one million."],
        ana: ["زي ما تسأل: لو حسابي بيكبر بنفس النسبة، امتى يوصل رقم معين؟", "Like asking when an account growing at a fixed rate reaches a given amount."],
        where: ["المعدل المقاس من الإيداعات، ونقطة البداية المنشورة.", "The rate measured from deposits and the published starting point."],
        why: ["عشان يبقى عندك موعد تقديري بدل «قريباً».", "So you have an estimated date instead of soon."] },
  run: function () {
    var B = simBase(), r = B.rate;
    var yrs = Math.log(1000000 / B.v) / Math.log(1 + r);
    var yr = B.y0 + yrs;
    return {
      html: figs([[t("نقطة البداية", "Starting point"), fmtN(B.v), "", String(B.y0)],
                  [t("الهدف", "Target"), "1,000,000", t("مجموعة", "datasets"), ""],
                  [t("السنين المطلوبة", "Years needed"), fmt(yrs, 1), t("سنة", "years"), ""],
                  [t("السنة", "Year"), fmt(yr, 0), "", t("إسقاط", "projection")]]),
      f: "t = ln(1,000,000 / " + fmtN(B.v) + ") / ln(1 + " + r.toFixed(4) + ") = " + fmt(yrs, 1) + " years → " + fmt(yr, 0),
      as: t("الحساب يفترض ثبات المعدل وعدم إعادة عدّ جديدة.", "The calculation assumes a steady rate and no new re-counts."),
      cn: t("بالمعدل الحالي يصل المجموع إلى مليون مجموعة حول " + fmt(yr, 0) + "؛ أي أن أي حديث عن مليون قبل ذلك يفترض تسارعاً لا تدعمه البيانات الحالية.",
            "At the current rate the total reaches one million around " + fmt(yr, 0) + ", so any talk of a million before then assumes an acceleration the present data does not support.")
    };
  }});

ana({ sec: "sim",
  t: ["حساسية المعدل: نقطتان مئويتان", "Rate sensitivity: two percentage points"],
  s: ["أثر رفع أو خفض المعدل نقطتين مئويتين على رقم 2030.", "The effect of raising or lowering the rate by two points on the 2030 figure."],
  ex: { what: ["بيعيد الحساب بمعدل أعلى وأقل نقطتين ويقارن الفرق.", "It recomputes with the rate two points higher and lower and compares the difference."],
        ana: ["زي ما تسأل: لو السرعة زادت شوية، الوصول يتقدم كام؟", "Like asking how much earlier arrival comes if the speed rises a little."],
        where: ["نفس نقطة البداية والمدة، والمعدل وحده يتغير.", "Same starting point and horizon, only the rate changes."],
        why: ["عشان تعرف أي مقدار من التغيير في المعدل يغيّر الرقم بدرجة معتبرة.", "So you know how much a change in the rate matters to the figure."] },
  run: function () {
    var B = simBase(), r = B.rate, base = projAt(B.v, r, B.y0, 2030);
    var up = projAt(B.v, r + 0.02, B.y0, 2030), dn = projAt(B.v, Math.max(r - 0.02, 0.001), B.y0, 2030);
    return {
      html: figs([[t("المعدل", "Rate"), pct(r * 100, 2), "", fmtN(base)],
                  [t("+2 نقطة", "+2 points"), pct((r + 0.02) * 100, 2), "", fmtN(up)],
                  [t("−2 نقطة", "−2 points"), pct(Math.max(r - 0.02, 0.001) * 100, 2), "", fmtN(dn)],
                  [t("أثر النقطتين", "Effect of two points"), fmtN(up - base), t("مجموعة", "datasets"), ""]]),
      f: "Δ = V(r ± 0.02) − V(r)\n  +2 points: " + fmtN(up - base) + "\n  −2 points: " + fmtN(dn - base),
      as: t("التأثير غير متماثل لأن الحساب مركّب.", "The effect is asymmetric because the arithmetic compounds."),
      cn: t("نقطتان مئويتان تغيّران رقم 2030 بحوالي " + fmtN(Math.abs(up - base)) + " مجموعة، أي أن دقة تقدير المعدل أهم من دقة نقطة البداية.",
            "Two percentage points move the 2030 figure by about " + fmtN(Math.abs(up - base)) + " datasets, so the rate's accuracy matters more than the starting point's.")
    };
  }});

ana({ sec: "sim",
  t: ["معدل مطلوب لهدف 800 ألف", "The rate a target of 800,000 needs"],
  s: ["المعدل السنوي اللازم للوصول إلى 800 ألف مجموعة في 2030.", "The annual rate needed to reach 800,000 datasets in 2030."],
  ex: { what: ["بيحسب المعدل المطلوب عكسياً من الهدف والمدة.", "It computes the required rate backwards from the target and the horizon."],
        ana: ["زي ما تسأل: عايز أوصل قبل كده، أسرع قد إيه؟", "Like asking how much faster you must go to arrive earlier."],
        where: ["نقطة البداية المقاسة، والهدف تختاره أنت.", "The measured starting point and the target you choose."],
        why: ["عشان تعرف إن الهدف ممكن بمعدل قريب من الحالي ولا يحتاج طفرة.", "So you know whether the target needs the current rate or a leap."] },
  run: function () {
    var B = simBase(), target = 800000, n = 2030 - B.y0;
    var need = Math.pow(target / B.v, 1 / n) - 1;
    return {
      html: figs([[t("المعدل المطلوب", "Required rate"), pct(need * 100, 2), t("في السنة", "per year"), ""],
                  [t("المعدل المقاس", "Measured rate"), pct(B.rate * 100, 2), "", ""],
                  [t("الفرق", "Difference"), sgn((need - B.rate) * 100, 2) + t(" نقطة", " points"), "", ""],
                  [t("الهدف", "Target"), fmtN(target), t("مجموعة", "datasets"), "2030"]]),
      f: "r = (800,000 / " + fmtN(B.v) + ")^(1/" + n + ") − 1 = " + (need * 100).toFixed(2) + "% per year\n" +
         "measured rate = " + (B.rate * 100).toFixed(2) + "%",
      as: t("الهدف اختياري للتوضيح، وليس توقعاً.", "The target is illustrative, not a forecast."),
      cn: t("الوصول إلى 800 ألف في 2030 يحتاج " + (need * 100).toFixed(2) + "% سنوياً، أي " +
            ((need - B.rate) > 0 ? "أعلى" : "أقل") + " من المعدل المقاس بـ" + fmt(Math.abs((need - B.rate) * 100), 2) + " نقطة.",
            "Reaching 800,000 by 2030 needs " + (need * 100).toFixed(2) + "% a year, " +
            ((need - B.rate) > 0 ? "above" : "below") + " the measured rate by " + fmt(Math.abs((need - B.rate) * 100), 2) + " points.")
    };
  }});

ana({ sec: "sim",
  t: ["المستودعات في 2035", "Repositories in 2035"],
  s: ["عدد المستودعات في 2035 بمتوسط الإضافات الأخير.", "The number of repositories in 2035 at the recent average of additions."],
  ex: { what: ["بيضيف متوسط الإضافات السنوية لعدد المستودعات الحالي.", "It adds the recent yearly average of additions to the current count."],
        ana: ["زي ما تتوقع فروع سلسلة بتفتح عدد ثابت كل سنة.", "Like expecting the branches of a chain that opens a fixed number each year."],
        where: ["سنوات التأسيس من القائمة الرسمية.", "Launch years from the official list."],
        why: ["عشان تفرّق بين نمو الأعداد ونمو البيانات في التخطيط.", "So you keep growth in numbers apart from growth in data when planning."] },
  run: function () {
    var L = launches(), last = L[L.length - 1], add = repoRate();
    var n = INST.length + add * (2035 - last[0]);
    return {
      html: figs([[t("اليوم", "Today"), fmtN(INST.length), "", String(last[0])],
                  [t("متوسط الإضافات", "Average additions"), fmt(add, 1), t("في السنة", "per year"), "2021–" + last[0]],
                  [t("في 2035", "In 2035"), fmtN(n), t("مستودعاً", "repositories"), t("إسقاط", "projection")]]),
      f: "N(2035) = " + INST.length + " + " + add.toFixed(3) + " × " + (2035 - last[0]) + " = " + fmtN(n),
      as: t("الجمع خطي، لأن المستودعات تُضاف بالعدد لا بالنسبة.", "The addition is linear, because repositories are added by count, not percentage."),
      cn: t("بمتوسط " + add.toFixed(1) + " مستودعاً في السنة تصبح القائمة " + fmtN(n) + " في 2035، أي أن نمو البنية التحتية أبطأ بكثير من نمو البيانات.",
            "At " + add.toFixed(1) + " repositories a year the list reaches " + fmtN(n) + " in 2035, so infrastructure grows far more slowly than data.")
    };
  }});

ana({ sec: "sim",
  t: ["ماذا لو رفعت مصر مجموعاتها للضعف", "What if Egypt's datasets doubled"],
  s: ["عدد المجموعات الإضافية اللازمة لمضاعفة بيانات مصر، وأثرها على النصيب.", "How many extra datasets doubling Egypt's figure needs, and what it does to the share."],
  ex: { what: ["بيحسب الفرق بين الرقم الحالي وضِفته، ويقارنه بمعدل الإيداعات السنوي في الشبكة.", "It computes the difference between the current figure and double it, and compares it with the network's yearly deposits."],
        ana: ["زي ما تسأل: عايز ضعف عدد الكتب عن مصر، ده كام كتاب زيادة، وهل ده كتير على المكتبة؟", "Like asking how many extra books doubling the Egypt shelf means, and whether that is a lot for the library."],
        where: ["فلتر الدولة لمصر، والإيداعات السنوية من السلسلة المعدّلة.", "The Egypt country filter and yearly deposits from the adjusted series."],
        why: ["عشان يبقى الهدف قابلاً للقياس بعدد مجموعات، لا بشعارات.", "So the goal becomes measurable in datasets rather than in slogans."] },
  run: function () {
    var eg = peerTotal("Egypt"), need = eg;
    var dep = adjAt(NLAST[0]) - adjAt((NLAST[0].slice(0, 4) * 1 - 1) + "-12");
    return {
      html: figs([[t("اليوم", "Today"), fmtN(eg), t("مجموعة", "datasets"), ""],
                  [t("الضعف", "Double"), fmtN(eg * 2), "", ""],
                  [t("المطلوب إضافته", "Needed"), fmtN(need), t("مجموعة", "datasets"), ""],
                  [t("كنسبة من إيداعات سنة", "As a share of a year's deposits"), pct(need / dep * 100), "", fmtN(dep) + t(" إيداعاً", " deposits")]]),
      f: "extra needed = " + fmtN(eg) + " datasets\nnetwork deposits in the last year = " + fmtN(dep) + "\nshare = " + fmtN(need) + " / " + fmtN(dep) + " = " + pct(need / dep * 100),
      as: t("المقارنة تفترض أن كل الإضافات ستكون عن مصر، وهو افتراض توضيحي.", "The comparison assumes every addition would be about Egypt, which is illustrative."),
      cn: t("مضاعفة بيانات مصر تحتاج " + fmtN(need) + " مجموعة إضافية، أي " + pct(need / dep * 100) +
            " من إيداعات سنة كاملة في الشبكة كلها؛ فالهدف ممكن لكنه يحتاج جهداً منسوباً لمصر وحدها.",
            "Doubling Egypt's data needs " + fmtN(need) + " extra datasets, " + pct(need / dep * 100) +
            " of a full year's deposits across the whole network, so the goal is possible but needs effort attributed to Egypt alone.")
    };
  }});

ana({ sec: "sim",
  t: ["الشبكة بدون هارفارد", "The network without Harvard"],
  s: ["كيف تتغير الأنصبة لو استُبعد أكبر مستودع.", "How the shares change if the largest repository is left out."],
  ex: { what: ["بيعيد حساب المجموع والنصيب بعد استبعاد هارفارد.", "It recomputes the total and shares with Harvard excluded."],
        ana: ["زي ما تشيل أكبر محل من حساب السوق وتشوف الشكل الباقي.", "Like removing the biggest shop from a market count and seeing what remains."],
        where: ["رقم هارفارد من صفحة المشروع، والباقي من الواجهات.", "Harvard's figure from the project page, the rest from the APIs."],
        why: ["عشان تعرف إذا كانت الصورة كلها متوقفة على مستودع واحد.", "So you see whether the whole picture depends on one repository."] },
  run: function () {
    var hv = META.harvard.datasets, rest = TOT - hv;
    var eg = peerTotal("Egypt");
    return {
      html: figs([[t("مع هارفارد", "With Harvard"), fmtN(TOT), "", pct(100)],
                  [t("بدونها", "Without it"), fmtN(rest), "", pct(100)],
                  [t("نصيب هارفارد", "Harvard share"), pct(hv / TOT * 100), "", ""],
                  [t("نصيب مصر مع/بدون", "Egypt share with/without"), pct(eg / TOT * 100, 3) + " / " + pct(eg / rest * 100, 3), "", ""]]),
      f: "without Harvard = " + fmtN(TOT) + " − " + fmtN(hv) + " = " + fmtN(rest) + "\n" +
         "Egypt share: " + fmtN(eg) + " / " + fmtN(TOT) + " = " + pct(eg / TOT * 100, 3) + " → " + fmtN(eg) + " / " + fmtN(rest) + " = " + pct(eg / rest * 100, 3),
      as: t("استبعاد هارفارد لا يغيّر الحقيقة، لكنه يوضح أثر مستودع واحد على المتوسطات.", "Excluding Harvard does not change the facts but shows one repository's effect on averages."),
      cn: t("هارفارد " + pct(hv / TOT * 100) + " من الحجم الموثق؛ وبدونها يرتفع نصيب مصر من " + pct(eg / TOT * 100, 3) +
            " إلى " + pct(eg / rest * 100, 3) + "، أي أن رقم هارفارد يخفض كل الأنصبة الأخرى.",
            "Harvard is " + pct(hv / TOT * 100) + " of the documented volume; without it Egypt's share rises from " + pct(eg / TOT * 100, 3) +
            " to " + pct(eg / rest * 100, 3) + ", so Harvard's figure lowers every other share.")
    };
  }});

ana({ sec: "sim",
  t: ["متى يعود المستوى المعدّل للرقم المنشور", "When the adjusted level catches the published figure"],
  s: ["السنين اللازمة ليعود المجموع المعدّل إلى مستوى اليوم المنشور.", "How many years the adjusted total needs to return to today's published level."],
  ex: { what: ["بيحسب المدة التي تحتاجها الإيداعات لتغطية الفجوة بين المعدّل والمنشور.", "It computes the time deposits need to close the gap between the adjusted and published levels."],
        ana: ["زي ما تسأل: لو الرصيد الحقيقي أقل من المعلن، امتى يتساوى معاه بالإيداع فقط؟", "Like asking when a real balance below the stated one catches up through deposits alone."],
        where: ["الفجوة = إجمالي إعادة العدّ، والمعدل من الإيداعات.", "The gap is the total of re-counts, and the rate comes from deposits."],
        why: ["عشان توضّح أن الفرق بين الرقمين لا يختفي بل يُستوعب مع الوقت.", "So you see the gap between the two figures is absorbed over time rather than vanishing."] },
  run: function () {
    var adj = adjAt(NLAST[0]), pub = NLAST[1], r = simBase().rate;
    var yrs = Math.log(pub / adj) / Math.log(1 + r);
    return {
      html: figs([[t("المعدّل", "Adjusted"), fmtN(adj), "", ""],
                  [t("المنشور", "Published"), fmtN(pub), "", ""],
                  [t("الفجوة", "Gap"), fmtN(pub - adj), t("مجموعة", "datasets"), pct((pub - adj) / pub * 100)],
                  [t("السنين للالتحاق", "Years to catch up"), fmt(yrs, 1), t("سنة", "years"), ""]]),
      f: "gap = " + fmtN(pub) + " − " + fmtN(adj) + " = " + fmtN(pub - adj) + "\n" +
         "years = ln(" + fmtN(pub) + " / " + fmtN(adj) + ") / ln(1 + " + r.toFixed(4) + ") = " + fmt(yrs, 1),
      as: t("الحساب يفترض أن إعادة العدّ لن تتكرر، وده مش مضمون.", "The calculation assumes re-counts do not recur, which is not guaranteed."),
      cn: t("الفجوة " + pct((pub - adj) / pub * 100) + " من الرقم المنشور، وتحتاج " + fmt(yrs, 1) +
            " سنة من الإيداعات لتُستوعب؛ فالفارق ليس خطأ عابراً بل أثر يستمر سنوات.",
            "The gap is " + pct((pub - adj) / pub * 100) + " of the published figure and takes " + fmt(yrs, 1) +
            " years of deposits to absorb, so it is not a passing error but an effect that lasts years.")
    };
  }});
