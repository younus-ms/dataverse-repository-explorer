/* ============================================================================
   Section 9 — coverage, versions, institutions (93–99)
   ========================================================================== */
sec("meta", "التغطية والمؤسسات والوصف", "Coverage, institutions and description");

ana({ sec: "meta",
  t: ["نسبة القياس في كل قارة", "The measured share in each continent"],
  s: ["كم مستودعاً في كل قارة أمكن قياسه من إجماليها.", "How many repositories in each continent could be measured out of the total."],
  ex: { what: ["لكل قارة، بيقسم المستودعات التي ردّت على إجمالي مستودعاتها.", "For each continent it divides repositories that answered by their total."],
        ana: ["زي ما تسأل في كل حي: كام باب فتح من كام باب؟", "Like asking in each district how many doors opened out of how many."],
        where: ["حالة القياس لكل مستودع مع قارته.", "Each repository's measurement status with its continent."],
        why: ["عشان تعرف إن التغطية نفسها غير متساوية، وده يؤثر على المقارنات.", "So you see coverage itself is uneven, which affects comparisons."] },
  run: function () {
    var rows = Object.keys(CK).map(function (k) {
      var list = INST.filter(function (x) { return x.continent === k; });
      var ok = list.filter(function (x) { return x.ds_src === "api"; }).length;
      return [t(contAr(k), k), list.length, ok, pct(ok / list.length * 100)];
    }).sort(function (a, b) { return b[1] - a[1]; });
    return {
      html: tbl([t("القارة", "Continent"), t("مستودعات", "Repositories"), t("مقاسة", "Measured"), t("النسبة", "Share")], rows),
      f: "measured share = repositories answering / repositories listed, per continent",
      as: t("القياس يعني أن المستودع ردّ على طلب واحد يوم السحب.", "Measured means the repository answered one request on the retrieval day."),
      cn: t("أعلى نسبة قياس في " + rows.slice().sort(function (a, b) { return parseFloat(b[3]) - parseFloat(a[3]); })[0][0] +
            "، وأدناها في " + rows.slice().sort(function (a, b) { return parseFloat(a[3]) - parseFloat(b[3]); })[0][0] +
            "؛ فالمقارنات بين القارات تحمل تفاوتاً في التغطية لا في الحجم فقط.",
            "The highest measured share is in " + rows.slice().sort(function (a, b) { return parseFloat(b[3]) - parseFloat(a[3]); })[0][0] +
            " and the lowest in " + rows.slice().sort(function (a, b) { return parseFloat(a[3]) - parseFloat(b[3]); })[0][0] +
            ", so comparisons between continents carry a coverage difference, not only a size difference.")
    };
  }});

ana({ sec: "meta",
  t: ["القارة الأقل تغطية في القياس", "The continent least covered by measurement"],
  s: ["القارة التي فيها أكبر عدد مستودعات غير مقاسة.", "The continent with the most unmeasured repositories."],
  ex: { what: ["بيحدد القارة التي فيها أكبر عدد من المستودعات التي لم تُقَس.", "It finds the continent with the largest number of unmeasured repositories."],
        ana: ["زي ما تعرف أي حي فيه أكبر عدد أبواب مقفولة.", "Like knowing which district has the most closed doors."],
        where: ["حالة القياس لكل مستودع.", "Each repository's measurement status."],
        why: ["عشان تعرف أين تنقص الصورة أكثر.", "So you know where the picture is most incomplete."] },
  run: function () {
    var rows = Object.keys(CK).map(function (k) {
      var list = INST.filter(function (x) { return x.continent === k; });
      return [t(contAr(k), k), list.filter(function (x) { return x.ds_src !== "api"; }).length, list.length];
    }).sort(function (a, b) { return b[1] - a[1]; });
    return {
      html: figs([[t("أكثر قارة غير مقاسة", "Most unmeasured"), rows[0][0], "", rows[0][1] + t(" من " + rows[0][2], " of " + rows[0][2])],
                  [t("إجمالي غير المقاس", "Total unmeasured"), fmtN(INST.length - live().length), t("مستودعاً", "repositories"), pct((INST.length - live().length) / INST.length * 100)]]),
      f: "unmeasured by continent:\n" + rows.map(function (r) { return r[0] + ": " + r[1] + " of " + r[2]; }).join("\n"),
      as: t("عدم القياس قد يكون رفضاً أو انقطاعاً، والسبب مسجل لكل مستودع.", "Not measured can be refusal or unreachability, with the reason recorded per repository."),
      cn: t(rows[0][0] + " فيها " + rows[0][1] + " مستودعاً غير مقاس من " + rows[0][2] + "، أي أن أكبر ثغرة في الصورة ليست في القارة الأصغر.",
            rows[0][0] + " has " + rows[0][1] + " unmeasured repositories of " + rows[0][2] + ", so the largest gap in the picture is not in the smallest continent.")
    };
  }});

ana({ sec: "meta",
  t: ["الإصدار والحجم", "Version and size"],
  s: ["وسيط حجم المستودعات على الإصدارات المختلفة.", "Median repository size across software versions."],
  ex: { what: ["بيقسم المستودعات حسب الإصدار ويحسب وسيط حجم كل مجموعة.", "It groups repositories by version and computes the median size in each group."],
        ana: ["زي ما تقارن أحجام المحلات حسب نظام الكاشير المستخدم.", "Like comparing shop sizes by the till system they use."],
        where: ["إصدار البرنامج وحجم المستودع.", "Software version and repository size."],
        why: ["عشان تعرف إن الإصدار ليس مؤشراً على الحجم.", "So you see version is not an indicator of size."] },
  run: function () {
    var g = {};
    INST.forEach(function (x) {
      if (!x.version) return;
      var k = String(x.version).replace(/[^0-9.]/g, "").split(".").slice(0, 2).join(".");
      (g[k] = g[k] || []).push(x.ds || 0);
    });
    var rows = Object.keys(g).filter(function (k) { return g[k].length >= 3; })
      .map(function (k) { return [k, g[k].length, fmtN(median(g[k])), fmtN(mean(g[k]))]; })
      .sort(function (a, b) { return b[1] - a[1]; });
    return {
      html: tbl([t("الإصدار", "Version"), t("مستودعات", "Repositories"), t("وسيط الحجم", "Median size"), t("المتوسط", "Mean")], rows),
      f: "groups with at least 3 repositories; median and mean of dataset counts",
      as: t("الوسيط أفضل من المتوسط هنا لأن التوزيع شديد الميل.", "The median is better than the mean here because the distribution is heavily skewed."),
      cn: t("وسيط الحجم لا يزيد مع الإصدار: المستودعات على الإصدارات الأحدث ليست أكبر بالضرورة، فالإصدار يخص التشغيل لا الحجم.",
            "Median size does not rise with version: repositories on newer versions are not necessarily larger, so version concerns operation, not size.")
    };
  }});

ana({ sec: "meta",
  t: ["طول الوصف وحجم المستودع", "Description length and repository size"],
  s: ["ارتباط بين طول وصف المستودع في القائمة وحجمه.", "The correlation between a repository's description length in the list and its size."],
  ex: { what: ["بيحسب ارتباط بين عدد حروف الوصف وعدد مجموعات البيانات.", "It correlates description length in characters with dataset count."],
        ana: ["زي ما تسأل: المحلات اللي بتكتب عن نفسها كتير هي الأكبر؟", "Like asking whether shops that write more about themselves are the biggest."],
        where: ["حقل الوصف في القائمة الرسمية، والحجم من الواجهة.", "The description field in the official list and size from the API."],
        why: ["عشان تعرف إن التسويق الوصفي لا يعكس الحجم.", "So you see descriptive marketing does not reflect size."] },
  run: function () {
    var m = measured().filter(function (x) { return x.desc; });
    var r = pearson(m.map(function (x) { return [x.desc.length, x.ds]; }));
    var long = m.filter(function (x) { return x.desc.length > 300; }), short = m.filter(function (x) { return x.desc.length <= 100; });
    return {
      html: figs([[t("معامل الارتباط", "Correlation"), r === null ? "—" : fmt(r, 3), "", ""],
                  [t("وصف طويل: وسيط الحجم", "Long description: median"), fmtN(median(long.map(function (x) { return x.ds; }))), "", long.length + t(" مستودعاً", " repositories")],
                  [t("وصف قصير: وسيط الحجم", "Short description: median"), fmtN(median(short.map(function (x) { return x.ds; }))), "", short.length + t(" مستودعاً", " repositories")]]),
      f: "r = " + (r === null ? "—" : fmt(r, 3)) + " between description length and dataset count over " + m.length + " repositories",
      as: t("الوصف مكتوب بواسطة المؤسسة نفسها، وطوله يعكس أسلوب الكتابة لا الحجم.", "The description is written by the institution itself and its length reflects style, not size."),
      cn: t("الارتباط " + (r === null ? "غير محسوب" : fmt(r, 3)) + "، ووسيط المستودعات ذات الوصف الطويل " + fmtN(median(long.map(function (x) { return x.ds; }))) +
            " مقابل " + fmtN(median(short.map(function (x) { return x.ds; }))) + " للقصيرة؛ فلا علاقة بين الوصف والحجم.",
            "The correlation is " + (r === null ? "not computable" : fmt(r, 3)) + ", and repositories with long descriptions have a median of " + fmtN(median(long.map(function (x) { return x.ds; }))) +
            " against " + fmtN(median(short.map(function (x) { return x.ds; }))) + " for short ones, so description and size are unrelated.")
    };
  }});

ana({ sec: "meta",
  t: ["المستودعات الوطنية", "National repositories"],
  s: ["المستودعات التي يذكر وصفها أنها وطنية أو حكومية.", "Repositories whose description calls them national or governmental."],
  ex: { what: ["بيبحث في الأوصاف عن كلمات تدل على الصفة الوطنية أو الحكومية ويجمع أحجامها.", "It searches descriptions for words indicating national or governmental status and totals their sizes."],
        ana: ["زي ما تفرّق بين مكتبة وطنية ومكتبة جامعة.", "Like telling a national library apart from a university one."],
        where: ["حقل الوصف في القائمة الرسمية.", "The description field of the official list."],
        why: ["عشان تعرف نصيب البنية الوطنية من الشبكة.", "So you know the national infrastructure's share of the network."] },
  run: function () {
    var nat = measured().filter(function (x) { return /national|government|ministry|minist[eè]re|state/i.test(x.desc || ""); });
    return {
      html: figs([[t("مستودعات وطنية/حكومية", "National/governmental"), fmtN(nat.length), t("مستودعاً", "repositories"), pct(nat.length / measured().length * 100)],
                  [t("نصيبها من الحجم", "Share of volume"), pct(dsTotal(nat) / TOT * 100), "", fmtN(dsTotal(nat)) + t(" مجموعة", " datasets")],
                  [t("وسيط حجمها", "Median size"), fmtN(median(nat.map(function (x) { return x.ds; }))), "", ""]]) +
        tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("مجموعات", "Datasets")],
            nat.sort(function (a, b) { return b.ds - a.ds; }).slice(0, 6).map(function (x) { return [esc(x.name), t(cAr(x.country), x.country), fmtN(x.ds)]; })),
      f: "matched on description keywords: national, government, ministry, state\nfound = " + nat.length + " of " + measured().length,
      as: t("التصنيف من نص الوصف، وقد تكون هناك مستودعات وطنية لم تصف نفسها كذلك.", "Classification comes from description text, and some national repositories may not describe themselves so."),
      cn: t("المستودعات الوطنية والحكومية " + pct(nat.length / measured().length * 100) + " من المقاس وتحمل " + pct(dsTotal(nat) / TOT * 100) +
            " من الحجم، أي أن معظم الحجم في مستودعات مؤسسية لا وطنية.",
            "National and governmental repositories are " + pct(nat.length / measured().length * 100) + " of those measured and hold " + pct(dsTotal(nat) / TOT * 100) +
            " of volume, so most volume sits in institutional rather than national repositories.")
    };
  }});

ana({ sec: "meta",
  t: ["المستودعات الجامعية", "University repositories"],
  s: ["المستودعات التي يذكر وصفها جامعة أو معهداً.", "Repositories whose description names a university or institute."],
  ex: { what: ["بيقيس نصيب المستودعات الجامعية من العدد والحجم.", "It measures university repositories' share of count and volume."],
        ana: ["زي ما تعرف نسبة المكتبات الجامعية في شبكة المكتبات.", "Like knowing the share of university libraries in a library network."],
        where: ["حقل الوصف.", "The description field."],
        why: ["عشان تعرف من يشغّل الشبكة فعلاً.", "So you know who actually runs the network."] },
  run: function () {
    var uni = measured().filter(function (x) { return /universit|college|institute|school|hochschule|universidad|université/i.test(x.desc || ""); });
    return {
      html: figs([[t("جامعية", "University"), fmtN(uni.length), t("مستودعاً", "repositories"), pct(uni.length / measured().length * 100)],
                  [t("نصيبها من الحجم", "Share of volume"), pct(dsTotal(uni) / TOT * 100), "", ""],
                  [t("وسيط حجمها", "Median size"), fmtN(median(uni.map(function (x) { return x.ds; }))), "", t("مقابل " + fmtN(median(measured().filter(function (x) { return !/universit|college|institute|school/i.test(x.desc || ""); }).map(function (x) { return x.ds; }))) + " لغيرها", "against " + fmtN(median(measured().filter(function (x) { return !/universit|college|institute|school/i.test(x.desc || ""); }).map(function (x) { return x.ds; }))) + " for others")]]),
      f: "matched on description keywords: university, college, institute, school\nfound = " + uni.length + " of " + measured().length,
      as: t("التصنيف من نص الوصف فقط.", "Classification comes from description text only."),
      cn: t("المستودعات الجامعية " + pct(uni.length / measured().length * 100) + " من العدد و" + pct(dsTotal(uni) / TOT * 100) +
            " من الحجم؛ فهي أساس الشبكة عدداً، والحجم الأكبر يأتي من غيرها.",
            "University repositories are " + pct(uni.length / measured().length * 100) + " of the count and " + pct(dsTotal(uni) / TOT * 100) +
            " of volume, so they are the network's base in number while the larger volume comes from elsewhere.")
    };
  }});

ana({ sec: "meta",
  t: ["مستودعات تعلن صفر ملفات", "Repositories reporting zero files"],
  s: ["المستودعات التي عدد ملفاتها المعلن صفر مع وجود مجموعات.", "Repositories reporting zero files while holding datasets."],
  ex: { what: ["بيقارن عدد الملفات بعدد المجموعات ويكشف التعارض.", "It compares file count with dataset count and finds contradictions."],
        ana: ["زي مكتبة تقول عندها كتب وصفر أوراق.", "Like a library saying it holds books and zero pages."],
        where: ["نقطتا metrics/files و metrics/datasets.", "The metrics/files and metrics/datasets endpoints."],
        why: ["عشان تعرف إن بعض الأرقام المعلنة غير متسقة داخلياً.", "So you see some published figures are internally inconsistent."] },
  run: function () {
    var bad = measured().filter(function (x) { return x.files === 0 && x.ds > 0; });
    return {
      html: figs([[t("صفر ملفات مع مجموعات", "Zero files with datasets"), fmtN(bad.length), t("مستودعاً", "repositories"), ""],
                  [t("مستودعات مقاسة", "Measured repositories"), fmtN(measured().length), "", ""]]) +
        (bad.length ? tbl([t("المستودع", "Repository"), t("مجموعات", "Datasets"), t("ملفات", "Files")],
          bad.map(function (x) { return [esc(x.name), fmtN(x.ds), "0"]; })) : ""),
      f: "files = 0 and datasets > 0: " + bad.length + " repositories",
      as: t("قد يكون عدّاد الملفات معطلاً في تلك المستودعات، وهذا احتمال لا حقيقة.", "The file counter may be broken in those repositories, which is a possibility, not a fact."),
      cn: t(bad.length + " مستودعاً تعلن صفر ملفات مع وجود مجموعات منشورة، أي أن أحد العدّادين لا يعمل؛ فلا تُبنى نسب الملفات عليها.",
            bad.length + " repositories report zero files while holding published datasets, so one of the two counters is not working and file ratios should not rest on them.")
    };
  }});
