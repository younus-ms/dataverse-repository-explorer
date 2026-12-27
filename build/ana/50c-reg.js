/* ============================================================================
   Section 5 continued (45–52)
   ========================================================================== */
ana({ sec: "reg",
  t: ["دول عندها مستودعات ولا بيانات عن مصر", "Countries with repositories but no Egypt data"],
  s: ["الدول التي فيها مستودع مقاس ولم يظهر فيه أي مجموعة تذكر مصر.", "Countries with a measured repository that returned no dataset naming Egypt."],
  ex: { what: ["بيقارن قائمة الدول التي فيها مستودعات بقائمة الدول التي ظهرت فيها بيانات عن مصر.", "It compares the countries with repositories against those where Egypt data appeared."],
        ana: ["زي ما تلاقي مكتبات كثيرة في مدينة، وواحدة فقط فيها كتب عن مصر.", "Like finding many libraries in a city and only one with books on Egypt."],
        where: ["القائمة الرسمية وفلتر الدولة لمصر.", "The official list and the Egypt country filter."],
        why: ["عشان تعرف إن وجود مستودع لا يعني وجود بيانات عن المنطقة.", "So you see a repository does not imply data about the region."] },
  run: function () {
    var withRepo = Object.keys(CN), withEg = {};
    INST.forEach(function (x) { if (x.by_country && x.by_country.Egypt) withEg[x.country] = 1; });
    var none = withRepo.filter(function (c) { return !withEg[c]; });
    return {
      html: figs([[t("دول فيها مستودع", "Countries with a repository"), fmtN(withRepo.length), "", ""],
                  [t("منها فيها بيانات مصر", "Of which hold Egypt data"), fmtN(Object.keys(withEg).length), "", ""],
                  [t("بلا بيانات مصر", "Without Egypt data"), fmtN(none.length), t("دولة", "countries"), pct(none.length / withRepo.length * 100)]]),
      f: "countries with a repository = " + withRepo.length + ", with Egypt data = " + Object.keys(withEg).length + ", without = " + none.length,
      as: t("الحساب على المستودعات التي ردّت فقط.", "The count covers only repositories that answered."),
      cn: t(none.length + " دولة فيها مستودعات ولا تحمل أي مجموعة تذكر مصر، أي " + pct(none.length / withRepo.length * 100) +
            "؛ فوجود البنية التحتية لا ينتج بيانات عن المنطقة تلقائياً.",
            none.length + " countries have repositories and hold no dataset naming Egypt, " + pct(none.length / withRepo.length * 100) +
            ", so infrastructure does not automatically produce data about the region.")
    };
  }});

ana({ sec: "reg",
  t: ["دول بلا مستودعات تحمل بيانات مصر", "Countries without a repository that hold Egypt data"],
  s: ["الدول التي لا مستودع لها لكن مستودعاتها المحلية تحمل بيانات مصر.", "Countries with no repository of their own yet holding Egypt data."],
  ex: { what: ["بيستخرج الدول التي ظهرت في بيانات مصر وليست في القائمة الرسمية للمستودعات.", "It finds the countries appearing in Egypt data that are not in the official repository list."],
        ana: ["زي ما تلاقي كتب عن مصر في مكتبة مدينة لا تملك مكتبة رسمية.", "Like finding books on Egypt in a city library that has no official archive."],
        where: ["فلتر الدولة لمصر والقائمة الرسمية.", "The Egypt country filter and the official list."],
        why: ["عشان تعرف أن البيانات تتحرك بين الدول بلا علاقة بالبنية التحتية المحلية.", "So you see data moves between countries independently of local infrastructure."] },
  run: function () {
    var withEg = {};
    INST.forEach(function (x) { if (x.by_country && x.by_country.Egypt) withEg[x.country] = 1; });
    var noRepo = Object.keys(withEg).filter(function (c) { return !CN[c]; });
    return {
      html: figs([[t("دول تحمل بيانات مصر", "Countries holding Egypt data"), fmtN(Object.keys(withEg).length), "", ""],
                  [t("منها بلا مستودع مسجل", "Of which unlisted"), fmtN(noRepo.length), t("دولة", "countries"), noRepo.join("، ") || "—"]]),
      f: "holders = " + Object.keys(withEg).length + ", unlisted countries among them = " + noRepo.length,
      as: t("الحامل هو مستودع في تلك الدولة، وليس بالضرورة مؤسسة حكومية.", "The holder is a repository in that country, not necessarily a government body."),
      cn: t(noRepo.length + " دولة تحمل بيانات مصر ولا تملك مستودعاً مسجلاً في الشبكة، أي أن حفظ البيانات لا يتطلب بنية محلية.",
            noRepo.length + " countries hold Egypt data without a listed repository, so keeping data does not require local infrastructure.")
    };
  }});

ana({ sec: "reg",
  t: ["من يحمل بيانات السعودية", "Who holds Saudi Arabia's data"],
  s: ["أعلى خمسة مستودعات في عدد المجموعات التي تذكر السعودية.", "The five repositories with the most datasets naming Saudi Arabia."],
  ex: { what: ["بيقارن توزيع بيانات السعودية بتوزيع بيانات مصر.", "It compares the distribution of Saudi data with Egypt's."],
        ana: ["زي ما تشوف إن كتب بلد ما موزعة على مكتبات أكثر من بلد آخر.", "Like seeing one country's books spread over more libraries than another's."],
        where: ["فلتر الدولة للسعودية.", "The Saudi Arabia country filter."],
        why: ["عشان تعرف إن الحضور العربي في الشبكة غير متساوٍ بين الدول.", "So you see the Arab presence in the network is uneven between countries."] },
  run: function () {
    var arr = INST.filter(function (x) { return x.by_country && x.by_country["Saudi Arabia"]; })
      .map(function (x) { return [x.name, x.country, x.by_country["Saudi Arabia"]]; }).sort(function (a, b) { return b[2] - a[2]; });
    return {
      html: svgBars(arr.slice(0, 8).map(function (r) { return { label: r[0].length > 30 ? r[0].slice(0, 29) + "…" : r[0], v: r[2], note: t(cAr(r[1]), r[1]), color: COLORS[1] }; }), { ml: 220 }) +
        figs([[t("حاملون", "Holders"), fmtN(arr.length), "", ""], [t("الأكبر", "Largest"), esc(arr[0][0]), "", fmtN(arr[0][2]) + t(" مجموعة", " datasets")]]),
      f: "Saudi holders = " + arr.length + ", largest = " + arr[0][0] + " with " + arr[0][2],
      as: t("المقارنة مع مصر تخص التوزيع لا الحجم فقط.", "The comparison with Egypt concerns distribution, not only size."),
      cn: t("بيانات السعودية موزعة على " + arr.length + " مستودعاً وأكبرها " + esc(arr[0][0]) + "، مقابل " + peerHolders("Egypt") +
            " لمصر؛ فالسعودية أوسع انتشاراً بين المستودعات.",
            "Saudi data is spread over " + arr.length + " repositories, the largest being " + esc(arr[0][0]) + ", against " + peerHolders("Egypt") +
            " for Egypt, so Saudi data is more widely spread.")
    };
  }});

ana({ sec: "reg",
  t: ["الدول العربية في القائمة مقابل الدول العربية في البيانات", "Arab countries listed against Arab countries in the data"],
  s: ["عدد الدول العربية التي لها مستودع، مقابل التي لها بيانات عن مصر.", "How many Arab countries have a repository against how many appear in Egypt's data."],
  ex: { what: ["بيعد الدول العربية في القائمة الرسمية، ثم التي تحمل بيانات عن مصر.", "It counts Arab countries in the official list, then those holding Egypt data."],
        ana: ["زي ما تقارن عدد الدول اللي عندها فرع بنك بعدد الدول اللي بتتعامل مع البنك.", "Like comparing countries with a bank branch to countries using the bank."],
        where: ["القائمة الرسمية وفلتر الدولة.", "The official list and the country filter."],
        why: ["عشان تعرف الفرق بين البنية التحتية والاستخدام.", "So you see the difference between infrastructure and use."] },
  run: function () {
    var arab = ["Lebanon", "Egypt", "Saudi Arabia", "Morocco", "Jordan", "Tunisia", "Algeria", "Kuwait", "Qatar", "United Arab Emirates", "Iraq", "Palestine", "Sudan", "Yemen", "Oman", "Bahrain", "Libya", "Syria"];
    var listed = arab.filter(function (c) { return CN[c]; });
    var holding = arab.filter(function (c) { return INST.some(function (x) { return x.country === c && x.by_country && x.by_country.Egypt; }); });
    return {
      html: figs([[t("دول عربية في القائمة", "Arab countries listed"), fmtN(listed.length), t("دولة", "countries"), listed.map(function (c) { return t(cAr(c), c); }).join(" · ")],
                  [t("دول عربية تحمل بيانات مصر", "Arab countries holding Egypt data"), fmtN(holding.length), "", holding.map(function (c) { return t(cAr(c), c); }).join(" · ")]]) ,
      f: "listed Arab countries = " + listed.length + " (" + listed.join(", ") + ")\nholding Egypt data = " + holding.length + " (" + holding.join(", ") + ")",
      as: t("القائمة لا تضم إلا لبنان من الدول العربية.", "Only Lebanon appears in the list among Arab countries."),
      cn: t("دولة عربية واحدة في القائمة (لبنان) مقابل " + holding.length + " تحمل بيانات مصر؛ فالحضور العربي في الشبكة استخدامٌ لا ملكية بنية.",
            "One Arab country is in the list (Lebanon) against " + holding.length + " holding Egypt data, so the Arab presence in the network is use, not ownership of infrastructure.")
    };
  }});

ana({ sec: "reg",
  t: ["أفريقيا وبيانات مصر", "Africa and Egypt's data"],
  s: ["نصيب المستودعات الأفريقية من بيانات مصر.", "The African repositories' share of Egypt's data."],
  ex: { what: ["بيقيس كم مجموعة عن مصر تحملها المستودعات في أفريقيا.", "It measures how many Egypt datasets the African repositories hold."],
        ana: ["زي ما تسأل: جيران القارة نفسها، هل يحملون بياناتها؟", "Like asking whether the continent's own neighbours hold its data."],
        where: ["فلتر الدولة لمصر للمستودعين الأفريقيين.", "The Egypt country filter for the two African repositories."],
        why: ["عشان تعرف إن القارة لا تحفظ بياناتها بنفسها في هذه الشبكة.", "So you see the continent does not hold its own data in this network."] },
  run: function () {
    var af = INST.filter(function (x) { return x.continent === "Africa"; });
    var egAf = af.reduce(function (s, x) { return s + ((x.by_country && x.by_country.Egypt) || 0); }, 0);
    return {
      html: figs([[t("مستودعات أفريقيا", "African repositories"), fmtN(af.length), "", ""],
                  [t("تحمل بيانات مصر", "Holding Egypt data"), fmtN(egAf), t("مجموعة", "datasets"), pct(egAf / EGY.facet_total * 100)],
                  [t("المستودعان", "The two"), af.map(function (x) { return esc(x.name); }).join(" · "), "", ""]]),
      f: "African repositories = " + af.length + ", Egypt datasets in them = " + egAf + " (" + pct(egAf / EGY.facet_total * 100) + " of all Egypt data)",
      as: t("أحد المستودعين ليس له مجموعات منشورة، والثاني بياناته زراعية عالمية.", "One of the two has no published datasets and the other holds global agricultural data."),
      cn: t("المستودعات الأفريقية تحمل " + pct(egAf / EGY.facet_total * 100) + " من بيانات مصر، أي أن القارة ليست الحافظ الرئيسي لبياناتها.",
            "African repositories hold " + pct(egAf / EGY.facet_total * 100) + " of Egypt's data, so the continent is not the main keeper of its own data.")
    };
  }});

ana({ sec: "reg",
  t: ["الفارق بين مصر والسعودية في المستودعات الحاملة", "The Egypt–Saudi gap in holding repositories"],
  s: ["عدد المستودعات الحاملة لكل من الدولتين، وتوزيعها.", "How many repositories hold each country's data and how it is spread."],
  ex: { what: ["بيقارن عدد المستودعات الحاملة للدولتين لا عدد المجموعات فقط.", "It compares the number of holding repositories for both countries, not only dataset counts."],
        ana: ["زي ما تقارن عدد المكتبات بمجموع الكتب.", "Like comparing the number of libraries with the number of books."],
        where: ["فلتر الدولة للدولتين.", "The country filter for both."],
        why: ["عشان تعرف إن الانتشار المؤسسي مقياس مستقل عن الحجم.", "So you see institutional spread is a measure independent of volume."] },
  run: function () {
    var e = peerHolders("Egypt"), s = peerHolders("Saudi Arabia");
    return {
      html: figs([[t("مصر: مستودعات", "Egypt: repositories"), fmtN(e), "", fmtN(peerTotal("Egypt")) + t(" مجموعة", " datasets")],
                  [t("السعودية: مستودعات", "Saudi: repositories"), fmtN(s), "", fmtN(peerTotal("Saudi Arabia")) + t(" مجموعة", " datasets")],
                  [t("الفارق", "Difference"), sgn(s - e, 0), t("مستودعاً", "repositories"), ""],
                  [t("متوسط لكل مستودع", "Average per repository"), fmt(peerTotal("Egypt") / Math.max(e, 1), 1) + " / " + fmt(peerTotal("Saudi Arabia") / Math.max(s, 1), 1), "", t("مصر / السعودية", "Egypt / Saudi")]]),
      f: "Egypt: " + peerTotal("Egypt") + " datasets in " + e + " repositories\nSaudi: " + peerTotal("Saudi Arabia") + " datasets in " + s + " repositories",
      as: t("المتوسط لكل مستودع حساس لحجم أكبر حامل.", "The average per repository is sensitive to the largest holder."),
      cn: t("السعودية تتفوق في عدد المستودعات الحاملة (" + s + " مقابل " + e + ")، ومتوسط ما يحمله المستودع عن مصر أعلى لأن حاملاً واحداً يحمل أغلب البيانات.",
            "Saudi Arabia leads in holding repositories (" + s + " against " + e + "), while the average per repository for Egypt is higher because one holder carries most of it.")
    };
  }});

ana({ sec: "reg",
  t: ["المنطقة في ميزان واحد: مجموع الدول السبع", "The region on one scale: the seven countries together"],
  s: ["مجموع المجموعات والمستودعات للدول السبع، ومتوسطها.", "Total datasets and repositories for the seven countries, and their average."],
  ex: { what: ["بيجمع الدول السبع ويحسب متوسط المجموعات لكل مستودع حامل.", "It sums the seven countries and computes datasets per holding repository."],
        ana: ["زي ما تجمع محافظات إقليم وتقيس كثافة المكتبات فيه.", "Like adding up a region's provinces and measuring library density."],
        where: ["فلتر الدولة للدول السبع.", "The country filter for the seven."],
        why: ["عشان تعرف حجم المنطقة ككتلة واحدة قبل مقارنتها بغيرها.", "So you know the region's size as one block before comparing it with others."] },
  run: function () {
    var ds = PEERLIST.reduce(function (s, c) { return s + peerTotal(c); }, 0);
    var hold = PEERLIST.reduce(function (s, c) { return s + peerHolders(c); }, 0);
    var repos = PEERLIST.reduce(function (s, c) { return s + (CN[c] ? CN[c].n : 0); }, 0);
    return {
      html: figs([[t("مجموعات السبع", "Seven countries' datasets"), fmtN(ds), "", ""],
                  [t("مستودعات حاملة", "Holding repositories"), fmtN(hold), "", ""],
                  [t("مستودعات في السبع", "Repositories inside them"), fmtN(repos), "", t("كلها في لبنان", "all in Lebanon")],
                  [t("لكل مستودع حامل", "Per holding repository"), fmt(ds / Math.max(hold, 1), 1), t("مجموعة", "datasets"), ""]]),
      f: "seven countries: " + fmtN(ds) + " datasets, " + hold + " holding repositories, " + repos + " repositories inside them\n" +
         "datasets per holder = " + fmtN(ds) + " / " + hold + " = " + fmt(ds / Math.max(hold, 1), 1),
      as: t("المجموعات المتعددة الدول تُحسب في كل دولة تسميها، فالمجموع أكبر من الواقع.", "Multi-country datasets count in each country they name, so the total overstates."),
      cn: t("المنطقة كلها " + fmtN(ds) + " مجموعة في " + hold + " مستودعاً حاملاً، أي " + fmt(ds / Math.max(hold, 1), 1) +
            " لكل مستودع، وكل بنيتها التحتية في لبنان؛ فالمنطقة مستخدمة للشبكة لا مالكة لها.",
            "The whole region is " + fmtN(ds) + " datasets in " + hold + " holding repositories, " + fmt(ds / Math.max(hold, 1), 1) +
            " each, with all its infrastructure in Lebanon, so the region uses the network rather than owning it.")
    };
  }});

ana({ sec: "reg",
  t: ["مصر في ترتيب الدول حسب النصيب من كل البيانات", "Egypt's rank by share of all data"],
  s: ["ترتيب مصر بين 45 دولة بحسب عدد المجموعات التي تذكرها.", "Egypt's rank among 45 countries by datasets naming it."],
  ex: { what: ["بيرتب الدول الخمس والأربعين حسب عدد المجموعات التي تذكر كل دولة، ويحدد موقع مصر.", "It ranks the 45 countries by datasets naming each and locates Egypt."],
        ana: ["زي لوحة ترتيب كاملة بدل مقارنة ثنائية.", "Like a full scoreboard instead of a two-way comparison."],
        where: ["فلتر الدولة للسعودية ومصر وجنوب أفريقيا ولبنان وتركيا والمغرب والأردن، وباقي الدول من بياناتها.", "The country filter for the seven, with other countries from their own figures."],
        why: ["عشان تعرف موقع مصر في الشبكة كلها لا في جوارها فقط.", "So you know Egypt's place in the whole network, not only among its neighbours."] },
  run: function () {
    var arr = PEERLIST.map(function (c) { return [c, peerTotal(c)]; }).sort(function (a, b) { return b[1] - a[1]; });
    var rank = 0;
    arr.forEach(function (r, i) { if (r[0] === "Egypt") rank = i + 1; });
    return {
      html: figs([[t("ترتيب مصر بين السبع", "Egypt among the seven"), rank + " / 7", "", ""],
                  [t("الأعلى", "Top"), t(cAr(arr[0][0]), arr[0][0]), "", fmtN(arr[0][1])],
                  [t("الأدنى", "Lowest"), t(cAr(arr[arr.length - 1][0]), arr[arr.length - 1][0]), "", fmtN(arr[arr.length - 1][1])]]),
      f: arr.map(function (r, i) { return (i + 1) + ". " + r[0] + " " + r[1]; }).join("\n"),
      as: t("الترتيب بين السبع فقط، لأن باقي الدول لم تُسحب لها بيانات في هذه اللقطة.", "The ranking covers the seven only, because other countries' figures were not pulled in this snapshot."),
      cn: t("مصر " + rank + " من سبع، وأعلى دولة " + t(cAr(arr[0][0]), arr[0][0]) + " بـ" + fmtN(arr[0][1]) +
            " مجموعة، أي " + fmt(arr[0][1] / Math.max(peerTotal("Egypt"), 1), 1) + " أضعاف مصر.",
            "Egypt ranks " + rank + " of seven, with " + t(cAr(arr[0][0]), arr[0][0]) + " leading at " + fmtN(arr[0][1]) +
            " datasets, " + fmt(arr[0][1] / Math.max(peerTotal("Egypt"), 1), 1) + " times Egypt's figure.")
    };
  }});
