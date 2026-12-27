/* ============================================================================
   Section 6 continued (49–52)
   ========================================================================== */
ana({ sec: "lim",
  t: ["ما لا تقوله هذه البيانات", "What this data does not say"],
  s: ["ثلاثة أسئلة تبدو بديهية ولا يمكن الإجابة عنها من هذه الشبكة.", "Three obvious questions this network cannot answer."],
  ex: { what: ["بيعرض الأسئلة التي لا تغطيها البيانات: جودة البحث، والأصل الوطني للمؤلفين، والاستخدام الفعلي.", "It lists questions the data does not cover: research quality, authors' nationality, and actual use."],
        ana: ["زي فهرس مكتبة: يقول عندك كتاب، ولا يقول هل هو جيد ولا مين قرأه.", "Like a library catalogue: it says a book exists, not whether it is good or who read it."],
        where: ["بنية الميتاداتا في داتافيرس: العنوان والوصف والموضوع والتغطية والملفات.", "The Dataverse metadata structure: title, description, subject, coverage and files."],
        why: ["عشان ماتستنتجش من عدد المجموعات حكماً على البحث أو على الدولة.", "So you do not infer a judgement on research or on a country from a dataset count."] },
  run: function () {
    return {
      html: '<ul class="plain">' +
        "<li>" + t("جودة البحث: لا يوجد حقل يقول إن كانت المجموعة مراجعة أو منشورة في دورية محكّمة، ولا عدد الاستشهادات لكل مجموعة إلا في هارفارد.", "Research quality: no field says whether a dataset was peer reviewed or published in a journal, and per-dataset citation counts exist only for Harvard.") + "</li>" +
        "<li>" + t("الأصل الوطني: المجموعة تُنسب إلى دولة بحسب التغطية الجغرافية، لا بحسب جنسية الباحثين. فلا يمكن القول «كم بحثاً مصرياً» بل «كم مجموعة عن مصر».", "National origin: a dataset is attributed to a country by geographic coverage, not by the researchers' nationality. So one cannot say how much Egyptian research, only how many datasets about Egypt.") + "</li>" +
        "<li>" + t("الاستخدام: التنزيلات تراكمية وغير معدّلة، ولا تقول من نزّل ولا لأي غرض.", "Use: downloads are cumulative and unadjusted, and say neither who downloaded nor for what.") + "</li>" +
        "</ul>",
      f: "fields available: title, description, subject, keyword, geographicCoverage, publication date, file count, licence, authors\nfields absent: peer-review status, author nationality, per-dataset citations (except Harvard), download purpose",
      as: t("الغياب هنا موثّق من بنية الميتاداتا نفسها، لا من تقدير.", "The absence is documented from the metadata structure itself, not assumed."),
      cn: t("هذه الشبكة تقيس حفظ البيانات وفهرستها، ولا تقيس جودتها ولا أصلها الوطني ولا أثرها.",
            "This network measures the keeping and indexing of data, not its quality, its national origin, or its impact.")
    };
  }});

ana({ sec: "lim",
  t: ["ما الذي يمكن أن يغيّر الأرقام غداً", "What could change the numbers tomorrow"],
  s: ["العوامل التي تجعل رقم اليوم غير صالح للغد.", "The factors that make today's figure invalid tomorrow."],
  ex: { what: ["بيعرض الأسباب التي تجعل إعادة القياس تعطي رقماً مختلفاً.", "It lists the reasons a repeat measurement would give a different figure."],
        ana: ["زي ما تقيس طول ظل: نفس الشيء، لكن الرقم بيتغير مع الشمس.", "Like measuring a shadow: the same object, but the number moves with the sun."],
        where: ["طبيعة نقاط القياس: عدّادات تراكمية، وحمايات آلية، وسلاسل تُعاد." , "The nature of the measurement points: cumulative counters, automated protection, and series that get re-counted."],
        why: ["عشان تعرف إن الرقم لقطة بتاريخ، مش حقيقة ثابتة.", "So you know the figure is a dated snapshot, not a fixed truth."] },
  run: function () {
    var shiftN = Object.keys(SHIFTS).length;
    return {
      html: '<ul class="plain">' +
        "<li>" + t("إعادة عدّ: " + shiftN + " قفزة مفردة في السلسلة، مجموعها " + fmtN(shiftTotal()) + " مجموعة، وكلها تغيّر الرقم دون أي إيداع جديد.", "Re-counting: " + shiftN + " single jumps in the series totalling " + fmtN(shiftTotal()) + " datasets, each moving the number without a new deposit.") + "</li>" +
        "<li>" + t("فتح واجهة مرفوضة: " + (INST.length - live().length) + " مستودعاً لم تُقَس اليوم، وأي واحد منها قد يفتح غداً ويغيّر المجموع.", "An API opening: " + (INST.length - live().length) + " repositories were not measured today, and any of them opening tomorrow changes the total.") + "</li>" +
        "<li>" + t("تحديث الأرشفة: مستودع واحد كبير يعيد ترقيم مجموعاته فيتحرك الرقم بمئات الآلاف.", "Re-archiving: one large repository renumbering its collections moves the figure by hundreds of thousands.") + "</li>" +
        "<li>" + t("تغيّر سياسة الإيداع: مستودع يفتح أو يغلق الباب للمودعين يغيّر معدل النمو في السنة التالية.", "A deposit policy change: a repository opening or closing its door to depositors changes next year's growth rate.") + "</li>" +
        "</ul>",
      f: "single jumps detected = " + shiftN + " totalling " + fmtN(shiftTotal()) + " datasets\nrepositories not measured = " + (INST.length - live().length),
      as: t("كل بند هنا مقاس من البيانات نفسها، ومكتوب بلا تنبؤ.", "Each item is measured from the data itself and stated without prediction."),
      cn: t("الرقم يخص " + META.retrieved_utc.slice(0, 10) + " فقط؛ إعادة العدّ وفتح الواجهات وتغيّر السياسات كافية لتغييره في أي أسبوع.",
            "The figure belongs to " + META.retrieved_utc.slice(0, 10) + " only; re-counts, APIs opening and policy changes are enough to move it within a week.")
    };
  }});

ana({ sec: "lim",
  t: ["كيف تقرأ هذه الشبكة", "How to read this network"],
  s: ["أربع قواعد عملية لاستخدام الأرقام بلا مبالغة.", "Four practical rules for using the numbers without exaggeration."],
  ex: { what: ["بيجمع خلاصة الحدود في قواعد قصيرة قابلة للتطبيق.", "It turns the limits into short rules you can apply."],
        ana: ["زي تعليمات استخدام جهاز: قصيرة، وتمنع الأخطاء الشائعة.", "Like a device's instructions: short, and they prevent the usual mistakes."],
        where: ["من كل التحليلات السابقة.", "From every analysis above."],
        why: ["عشان الرقم يبقى مفيداً من غير ما يضلّل.", "So the number stays useful without misleading."] },
  run: function () {
    var l = live().length;
    return {
      html: '<ul class="plain">' +
        "<li>" + t("اقرا الرقم مع مصدره: " + l + " مستودعاً مقاسة اليوم، و" + INST.length + " في القائمة، والفرق ليس خطأ بل حد.", "Read the figure with its source: " + l + " repositories measured today out of " + INST.length + " listed, and the gap is a limit, not an error.") + "</li>" +
        "<li>" + t("لا تجمع أرقام الدول: مجموعة واحدة قد تسمّي خمسين دولة وتُحسب في الخمسين.", "Do not add country figures: one dataset can name fifty countries and be counted in all fifty.") + "</li>" +
        "<li>" + t("فرّق بين «عن مصر» و«من مصر»: الشبكة تعرف الأول ولا تعرف الثاني.", "Keep about Egypt apart from from Egypt: the network knows the first and not the second.") + "</li>" +
        "<li>" + t("افصل الإيداعات عن إعادة العدّ: نمو هذه السنة " + pct((adjAt(NLAST[0]) / adjAt((NLAST[0].slice(0, 4) * 1 - 1) + '-12') - 1) * 100) + " بالسلسلة المعدّلة.", "Separate deposits from re-counts: this year's growth is " + pct((adjAt(NLAST[0]) / adjAt((NLAST[0].slice(0, 4) * 1 - 1) + '-12') - 1) * 100) + " on the adjusted series.") + "</li>" +
        "</ul>",
      f: "rules derived from: measurement coverage, country facets, metadata semantics, re-count detection",
      as: t("القواعد ملخص، وكل واحدة منها مسنودة بتحليل مرقّم في هذه الصفحة.", "The rules are a summary, and each is backed by a numbered analysis on this page."),
      cn: t("أربع قواعد تكفي لقراءة أرقام الشبكة بلا مبالغة: المصدر، وعدم جمع الدول، والفرق بين عن مصر ومن مصر، وفصل إعادة العدّ.",
            "Four rules are enough to read the network's numbers without exaggeration: the source, no adding of countries, about Egypt versus from Egypt, and re-counts kept apart.")
    };
  }});

ana({ sec: "lim",
  t: ["ما نعرفه وما لا نعرفه: الحدان", "What we know and do not: the two bounds"],
  s: ["الحد الأدنى الموثق، وحجم الجزء الذي لا يمكن تقديره.", "The documented minimum and the size of the part that cannot be estimated."],
  ex: { what: ["بيحدد الحد الأدنى المؤكد وحجم المستودعات التي بلا رقم، من غير أي تقدير.", "It states the confirmed minimum and the number of repositories without a figure, with no estimate."],
        ana: ["زي ما تقول: عندي ألف كتاب على الأقل، وفيه رفوف مش عارف عددها، ومش هخمّن.", "Like saying: I have at least a thousand books, some shelves I cannot count, and I will not guess."],
        where: ["مقارنة عدد المستودعات المقاسة بكل القائمة.", "Comparing the measured repositories with the whole list."],
        why: ["عشان تعرف بالظبط إيه المؤكد وإيه المجهول، وتفرّق بينهم.", "So you know exactly what is confirmed and what is unknown, and keep them apart."] },
  run: function () {
    var un = INST.filter(function (x) { return x.ds === null; });
    return {
      html: figs([[t("الحد الأدنى", "Lower bound"), fmtN(TOT), t("مجموعة", "datasets"), t("كل رقم له مصدر", "every figure has a source")],
                  [t("مستودعات بلا رقم", "Repositories without a figure"), fmtN(un.length), t("مستودعاً", "repositories"), pct(un.length / INST.length * 100) + t(" من القائمة", " of the list")],
                  [t("الحد الأعلى", "Upper bound"), t("غير معروف", "unknown"), "", t("ولا نقدّره", "and we do not estimate it")],
                  [t("سبب عدم التقدير", "Why no estimate"), t("توزيع الأحجام غير متماثل", "sizes are not symmetric"), "",
                   t("وسيط " + fmtN(median(measured().map(function (x) { return x.ds; }))) + " ومتوسط " + fmtN(mean(measured().map(function (x) { return x.ds; }))),
                     "median " + fmtN(median(measured().map(function (x) { return x.ds; }))) + " against mean " + fmtN(mean(measured().map(function (x) { return x.ds; }))))] ]),
      f: "documented minimum = " + fmtN(TOT) + " datasets\nrepositories without a figure = " + un.length + " of " + INST.length + " (" + pct(un.length / INST.length * 100) + ")\nupper bound = unknown: the size distribution is skewed, so no honest estimate exists from the data at hand",
      as: t("لا نستخدم متوسط المستودعات المقاسة لتقدير غير المقاسة، لأن التوزيع غير متماثل.", "We do not use the measured average to estimate the unmeasured, because the distribution is skewed."),
      cn: t("المؤكد " + fmtN(TOT) + " مجموعة، و" + un.length + " مستودعاً بلا رقم، والحد الأعلى غير معروف ولا يُقدَّر هنا.",
            "What is confirmed is " + fmtN(TOT) + " datasets, " + un.length + " repositories have no figure, and the upper bound is unknown and not estimated here.")
    };
  }});
