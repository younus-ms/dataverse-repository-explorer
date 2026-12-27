/* ============================================================================
   Section 5 continued (41–44)
   ========================================================================== */
ana({ sec: "reg",
  t: ["من يحمل بيانات مصر خارج المنطقة", "Who holds Egypt's data outside the region"],
  s: ["الدول التي توجد فيها المستودعات الحاملة لبيانات مصر.", "The countries whose repositories hold the data about Egypt."],
  ex: { what: ["بيجمع المستودعات التي تحمل مجموعات تذكر مصر، ويوزعها على الدول.", "It groups the repositories holding datasets naming Egypt by their countries."],
        ana: ["زي ما تتبع كتب عن مصر وتلاقيها في مكتبات كندا وألمانيا وأمريكا أكثر من مكتبات الجوار.", "Like tracing books about Egypt and finding them in libraries in Canada, Germany and the US more than in neighbouring ones."],
        where: ["فلتر الدولة لمصر، مع دولة كل مستودع من القائمة الرسمية.", "The Egypt country filter, with each repository's country from the official list."],
        why: ["عشان تعرف إن حفظ بيانات المنطقة يتم في معظمه خارجها، وده يحدد من يقرر شروط الوصول.", "So you see the region's data is mostly kept outside it, which decides who sets the access terms."] },
  run: function () {
    var by = {};
    INST.forEach(function (x) {
      var n = (x.by_country && x.by_country.Egypt) || 0;
      if (n) by[x.country] = (by[x.country] || 0) + n;
    });
    var arr = Object.keys(by).map(function (k) { return [k, by[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var arab = arr.filter(function (r) { return ["Lebanon", "Egypt", "Saudi Arabia", "Morocco", "Jordan"].indexOf(r[0]) >= 0; });
    return {
      html: svgBars(arr.map(function (r) { return { label: t(cAr(r[0]), r[0]), v: r[1], color: ["Lebanon"].indexOf(r[0]) >= 0 ? COLORS[2] : COLORS[1] }; }), { ml: 150 }) +
        figs([[t("دول تحمل بيانات مصر", "Countries holding it"), String(arr.length), t("دولة", "countries"), ""],
              [t("منها عربية", "Of which Arab"), String(arab.length), "", arab.map(function (r) { return t(cAr(r[0]), r[0]); }).join(" · ")],
              [t("أكبر حامل", "Largest holder"), t(cAr(arr[0][0]), arr[0][0]), "", fmtN(arr[0][1]) + t(" مجموعة", " datasets")]]),
      f: "holders by country:\n" + arr.map(function (r) { return r[0] + " " + r[1]; }).join("\n"),
      as: t("المستودع يُنسب إلى دولة مؤسسته، لا إلى دولة البيانات.", "A repository is attributed to its institution's country, not the data's country."),
      cn: t("بيانات مصر محفوظة في " + arr.length + " دولة، أكبرها " + t(cAr(arr[0][0]), arr[0][0]) + "، وواحدة فقط منها عربية وهي لبنان.",
            "Egypt's data sits in " + arr.length + " countries, the largest being " + t(cAr(arr[0][0]), arr[0][0]) + ", and only one of them is Arab: Lebanon.")
    };
  }});

ana({ sec: "reg",
  t: ["نصيب المنطقة العربية من الشبكة", "The Arab region's share of the network"],
  s: ["عدد المستودعات العربية ونصيبها من المستودعات ومن البيانات.", "The Arab repositories and their share of repositories and of data."],
  ex: { what: ["بيجمع المستودعات في الدول العربية ويقارن نصيبها بالشبكة كلها.", "It adds the repositories in Arab countries and compares their share with the whole network."],
        ana: ["زي ما تقول: في الحي كله فرعين بنك من ألف فرع في البلد.", "Like saying: the whole district has two bank branches out of a thousand in the country."],
        where: ["القائمة الرسمية، وأرقام المستودعات المقاسة.", "The official list and the measured repository figures."],
        why: ["عشان تعرف حجم الغياب قبل ما تقارن بيانات المنطقة بغيرها.", "So you know the size of the absence before comparing the region's data with others."] },
  run: function () {
    var ar = INST.filter(function (x) { return ["Lebanon", "Egypt", "Saudi Arabia", "Morocco", "Jordan", "Tunisia", "Algeria", "Kuwait", "Qatar", "United Arab Emirates", "Iraq", "Palestine", "Sudan", "Yemen", "Oman", "Bahrain", "Libya", "Syria"].indexOf(x.country) >= 0; });
    var ds = dsTotal(ar);
    return {
      html: figs([[t("مستودعات عربية", "Arab repositories"), String(ar.length), t("مستودعاً", "repositories"), pct(ar.length / INST.length * 100)],
                  [t("مجموعاتها الموثقة", "Their documented datasets"), fmtN(ds), "", pct(ds / TOT * 100)],
                  [t("دول عربية فيها مستودع", "Arab countries with a repository"), "1", t("دولة", "country"), "Lebanon"],
                  [t("دول عربية في القائمة بلا مستودع", "Arab countries without"), "0", "", t("مصر وغيرها غير مذكورة أصلاً", "Egypt and others are not listed at all")]]),
      f: "Arab share of repositories = " + ar.length + " / " + INST.length + " = " + pct(ar.length / INST.length * 100) + "\n" +
         "Arab share of documented datasets = " + fmtN(ds) + " / " + fmtN(TOT) + " = " + pct(ds / TOT * 100),
      as: t("التصنيف العربي مبني على الدولة المكتوبة في القائمة، ولبنان هو الدولة العربية الوحيدة فيها.", "The Arab grouping uses the country stated in the list, and Lebanon is the only Arab country in it."),
      cn: t("المنطقة العربية ممثلة بمستودعين في لبنان فقط، أي " + pct(ar.length / INST.length * 100) + " من المستودعات و" + pct(ds / TOT * 100) + " من الحجم الموثق.",
            "The Arab region is represented by two repositories in Lebanon only, " + pct(ar.length / INST.length * 100) + " of repositories and " + pct(ds / TOT * 100) + " of documented volume.")
    };
  }});

ana({ sec: "reg",
  t: ["حصة مصر من بيانات المنطقة", "Egypt's share of the region's data"],
  s: ["نصيب مصر من مجموع المجموعات التي تذكر الدول السبع.", "Egypt's share of the datasets naming the seven countries."],
  ex: { what: ["بيجمع مجموعات الدول السبع ويحسب نصيب مصر منها.", "It adds the datasets of the seven countries and computes Egypt's share."],
        ana: ["زي ما تحسب نصيب مدينة من مجموع زوار سبع مدن.", "Like computing one city's share of the visitors to seven cities."],
        where: ["فلتر الدولة لكل دولة من السبع.", "The country filter for each of the seven."],
        why: ["عشان تعرف حجم مصر النسبي داخل المنطقة، مش رقمها المطلق فقط.", "So you see Egypt's relative size inside the region, not only its absolute figure."] },
  run: function () {
    var sum = PEERLIST.reduce(function (s, c) { return s + peerTotal(c); }, 0);
    var e = peerTotal("Egypt");
    return {
      html: figs([[t("مجموع السبع", "Total of the seven"), fmtN(sum), t("مجموعة", "datasets"), t("بعد حذف التكرار؟ لا: المجموع كما هو", "summed as counted, overlaps included")],
                  [t("مصر", "Egypt"), pct(e / sum * 100), "", fmtN(e) + t(" مجموعة", " datasets")],
                  [t("السعودية", "Saudi Arabia"), pct(peerTotal("Saudi Arabia") / sum * 100), "", fmtN(peerTotal("Saudi Arabia"))],
                  [t("جنوب أفريقيا", "South Africa"), pct(peerTotal("South Africa") / sum * 100), "", fmtN(peerTotal("South Africa"))]]),
      f: "share(Egypt) = " + fmtN(e) + " / " + fmtN(sum) + " = " + pct(e / sum * 100),
      as: t("المجموعة التي تغطي عدة دول تُحسب في كل دولة تسميها، فالمجموع أكبر من عدد المجموعات الفعلية.", "A dataset covering several countries counts in each country it names, so the total exceeds the actual number of datasets."),
      cn: t("مصر تمثل " + pct(e / sum * 100) + " من مجموع مجموعات الدول السبع، وهي الرابعة بعد جنوب أفريقيا وتركيا والسعودية.",
            "Egypt accounts for " + pct(e / sum * 100) + " of the seven countries' datasets, fourth after South Africa, Turkey and Saudi Arabia.")
    };
  }});

ana({ sec: "reg",
  t: ["كم دولة في العالم تحمل بيانات عن كل دولة", "How many countries hold data about each"],
  s: ["عدد المستودعات الحاملة لبيانات كل دولة من السبع.", "The number of repositories holding data about each of the seven."],
  ex: { what: ["لكل دولة من السبع، بيعد المستودعات التي تحمل مجموعة واحدة على الأقل تذكرها.", "For each of the seven it counts the repositories holding at least one dataset naming it."],
        ana: ["زي ما تعرف كم مكتبة في العالم عندها كتاب عن بلد معين.", "Like knowing how many libraries worldwide hold a book about a given country."],
        where: ["فلتر الدولة لكل دولة، عبر المستودعات التي ردّت.", "The country filter for each country across the repositories that answered."],
        why: ["عشان تعرف إن الحضور مش مسألة عدد مجموعات فقط، لكن عدد الجهات التي تحفظها.", "So you see presence is not only dataset count but how many institutions keep them."] },
  run: function () {
    var arr = PEERLIST.map(function (c) { return [c, peerHolders(c), peerTotal(c)]; }).sort(function (a, b) { return b[1] - a[1]; });
    return {
      html: svgBars(arr.map(function (r) { return { label: t(cAr(r[0]), r[0]), v: r[1], note: fmtN(r[2]) + t(" مجموعة", " datasets"), color: r[0] === "Egypt" ? COLORS[2] : COLORS[1] }; }), { ml: 150 }) +
        tbl([t("الدولة", "Country"), t("مستودعات حاملة", "Holding repositories"), t("مجموعات", "Datasets")],
            arr.map(function (r) { return [t(cAr(r[0]), r[0]), r[1], fmtN(r[2])]; })),
      f: arr.map(function (r) { return r[0] + ": " + r[1] + " repositories, " + r[2] + " datasets"; }).join("\n"),
      as: t("مستودع واحد قد يحمل مئات المجموعات، فعدد المستودعات وعدد المجموعات يقيسان شيئين مختلفين.", "One repository can hold hundreds of datasets, so repository count and dataset count measure different things."),
      cn: t("جنوب أفريقيا تحملها " + arr[0][1] + " مستودعاً ومصر " + peerHolders("Egypt") + "، فالفارق في التنوع المؤسسي أكبر من الفارق في العدد وحده.",
            "South Africa is held by " + arr[0][1] + " repositories and Egypt by " + peerHolders("Egypt") + ", so the gap in institutional spread is wider than the gap in count alone.")
    };
  }});
