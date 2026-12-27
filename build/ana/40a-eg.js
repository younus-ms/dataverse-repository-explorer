/* ============================================================================
   Section 4 — Egypt (27–31)
   ========================================================================== */
sec("eg", "مصر", "Egypt");

ana({ sec: "eg",
  t: ["مصر في القائمة الرسمية: صفر", "Egypt in the official list: zero"],
  s: ["لا يوجد مستودع داتافيرس في مصر، وهذا موقف الشبكة من مصر كبنية تحتية.", "There is no Dataverse repository in Egypt, which is where the network stands on Egypt as infrastructure."],
  ex: { what: ["بيتحقق من قائمة المستودعات الرسمية: هل فيها مستودع واحد في مصر؟", "It checks the official repository list: is there a single repository in Egypt?"],
        ana: ["زي ما تدور على فرع بنك في مدينة وتلاقي إن المدينة كلها بلا فرع، مع إن فيها عملاء.", "Like finding a city with no bank branch at all, although it has customers."],
        where: ["عمود الدولة في القائمة الرسمية، والقائمة كاملة (152 مستودعاً).", "The country column of the official list, over the full list of 152."],
        why: ["عشان تفرّق بين «بيانات عن مصر» و«بنية تحتية مصرية»، والاتنين مش نفس الحاجة.", "So you keep data about Egypt apart from Egyptian infrastructure, which are not the same thing."] },
  run: function () {
    var eg = INST.filter(function (x) { return x.country === "Egypt"; });
    var arab = INST.filter(function (x) { return ["Lebanon", "Jordan", "Saudi Arabia", "Morocco", "Tunisia", "Algeria"].indexOf(x.country) >= 0; });
    return {
      html: figs([[t("مستودعات في مصر", "Repositories in Egypt"), String(eg.length), "", t("من " + INST.length, "of " + INST.length)],
                  [t("أقرب منطقة", "Nearest region"), String(arab.length), t("مستودعاً", "repositories"), arab.map(function (x) { return t(cAr(x.country), x.country); }).join(" · ")],
                  [t("دول عربية في القائمة", "Arab countries listed"), String(arab.length ? 1 : 0), t("دولة", "country"), "Lebanon"]]),
      f: "repositories where country = 'Egypt': " + eg.length + "\nrepositories in Arab countries: " + arab.length + " (all in Lebanon)",
      as: t("غياب المستودع لا يعني غياب البيانات: التحليلات التالية تقيس بيانات عن مصر محفوظة خارجها.", "A missing repository does not mean missing data: the following analyses measure data about Egypt held elsewhere."),
      cn: t("مصر ليس لها مستودع داتافيرس واحد في القائمة الرسمية، وأقرب حضور عربي هو لبنان بمستودعين.",
            "Egypt has no Dataverse repository in the official list, and the nearest Arab presence is Lebanon with two.")
    };
  }});

ana({ sec: "eg",
  t: ["بيانات عن مصر: الرقم الأساسي", "Data about Egypt: the headline figure"],
  s: ["عدد مجموعات البيانات التي تسمّي مصر في تغطيتها الجغرافية، وعدد المستودعات التي تحملها.", "How many datasets name Egypt in their geographic coverage, and how many repositories hold them."],
  ex: { what: ["بيجمع نتائج فلتر الدولة (country:Egypt) من كل مستودع ردّ على الواجهة.", "It adds the results of the country filter (country:Egypt) from every repository that answered."],
        ana: ["زي ما تسأل كل مكتبة: عندك كتاب عن مصر؟ وتجمع الأجوبة.", "Like asking every library whether it holds a book about Egypt and adding the answers."],
        where: ["فلتر <code>fq=country:Egypt</code> في واجهة كل مستودع في يوم السحب.", "The <code>fq=country:Egypt</code> filter in each repository's API on the retrieval day."],
        why: ["عشان يبقى عندك رقم أولي عن حضور مصر في الشبكة، مع حدوده.", "So you have a first figure for Egypt's presence in the network, with its limits."] },
  run: function () {
    var tot = EGY.facet_total, hold = peerHolders("Egypt");
    return {
      html: figs([[t("مجموعة تذكر مصر", "Datasets listing Egypt"), fmtN(tot), t("مجموعة", "datasets"), t("من " + live().length + " مستودعاً ردّت", "from " + live().length + " repositories that answered")],
                  [t("مستودعات تحملها", "Repositories holding them"), fmtN(hold), t("مستودعاً", "repositories"), ""],
                  [t("المتوسط لكل مستودع", "Average per repository"), fmt(tot / hold, 1), t("مجموعة", "datasets"), ""],
                  [t("نصيبها من المقاس", "Share of measured"), pct(tot / dsTotal(live()) * 10000, 2), t("لكل 10 آلاف", "per 10,000")]]),
      f: "Egypt datasets = Σ over " + live().length + " repositories of fq=country:Egypt = " + fmtN(tot) + "\n" +
         "holders = " + hold + " repositories\n" +
         "per 10,000 measured datasets = " + fmtN(tot) + " / " + fmtN(dsTotal(live())) + " × 10,000 = " + fmt(tot / dsTotal(live()) * 10000, 2),
      as: t("الرقم يغطي المستودعات التي ردّت فقط، ومجموعة تغطي عدة دول تُحسب هنا كما هي.", "The figure covers only the repositories that answered, and a multi-country dataset is counted here as it stands."),
      cn: t("في الشبكة المقاسة " + fmtN(tot) + " مجموعة تذكر مصر، موزعة على " + hold + " مستودعاً، بمعدل " + fmt(tot / hold, 1) + " لكل مستودع.",
            "In the measured network " + fmtN(tot) + " datasets name Egypt, spread over " + hold + " repositories, about " + fmt(tot / hold, 1) + " each.")
    };
  }});

ana({ sec: "eg",
  t: ["مصر وحدها أم جزء من العالم؟", "Egypt alone or part of the world?"],
  s: ["كم مجموعة تغطي مصر فقط، وكم تغطي عشر دول أو أكثر.", "How many datasets cover Egypt alone and how many cover ten countries or more."],
  ex: { what: ["بيقرا قائمة الدول في تغطية كل مجموعة، ويقسمها: مصر فقط، عدة دول، أو عالمية (عشر دول أو أكثر).", "It reads the country list in each dataset's coverage and splits them: Egypt only, a few countries, or global (ten or more)."],
        ana: ["زي ما تفرّق بين كتاب عن مصر وكتاب إحصاءات عالمية فيه سطر عن مصر.", "Like telling apart a book about Egypt from a global statistics book with one line on Egypt."],
        where: ["حقل geographicCoverage لكل مجموعة من الـ125 التي أمكن سحب تفاصيلها.", "The geographicCoverage field of each of the 125 datasets whose details could be retrieved."],
        why: ["عشان الرقم الكبير ما يخدعش: معظمه تجميعات عالمية، مش دراسات مصرية.", "So the big number does not mislead: most of it is global compilations, not Egyptian studies."] },
  run: function () {
    var only = EROWS.filter(egOnly).length, glob = EROWS.filter(egGlobal).length, few = EROWS.length - only - glob;
    return {
      html: figs([[t("مصر فقط", "Egypt only"), fmtN(only), t("مجموعة", "datasets"), pct(only / EROWS.length * 100)],
                  [t("عشر دول أو أكثر", "Ten countries or more"), fmtN(glob), t("مجموعة", "datasets"), pct(glob / EROWS.length * 100)],
                  [t("بين 2 و9 دول", "Between 2 and 9"), fmtN(few), t("مجموعة", "datasets"), pct(few / EROWS.length * 100)],
                  [t("العينة", "Sample"), fmtN(EROWS.length), t("مجموعة", "datasets"), t("من " + EGY.facet_total, "of " + EGY.facet_total)]]),
      f: "Egypt only = datasets whose coverage lists 1 country = " + only + "\n" +
         "global = datasets listing ≥ 10 countries = " + glob + "\n" +
         "share global = " + glob + " / " + EROWS.length + " = " + pct(glob / EROWS.length * 100),
      as: t("العينة 125 من 130؛ خمس مجموعات في مستودعين محميين لم يُسحب تفصيلها.", "The sample is 125 of 130; five datasets sit in two protected repositories whose details could not be pulled."),
      cn: t(fmtN(glob) + " من " + fmtN(EROWS.length) + " (" + pct(glob / EROWS.length * 100) + ") تغطي عشر دول أو أكثر، و" + fmtN(only) +
            " فقط (" + pct(only / EROWS.length * 100) + ") عن مصر وحدها. الرقم الكبير إذن حضور في تجميعات عالمية أكثر منه دراسات قطرية.",
            fmtN(glob) + " of " + fmtN(EROWS.length) + " (" + pct(glob / EROWS.length * 100) + ") cover ten countries or more, and only " + fmtN(only) +
            " (" + pct(only / EROWS.length * 100) + ") are about Egypt alone. The large figure is presence in global compilations more than national studies.")
    };
  }});

ana({ sec: "eg",
  t: ["مين بيحفظ بيانات مصر", "Who keeps the data about Egypt"],
  s: ["المستودعات التي تحمل مجموعات تذكر مصر، وعدد كل واحد.", "The repositories holding datasets that name Egypt, with their counts."],
  ex: { what: ["بيرتب المستودعات حسب عدد المجموعات التي تذكر مصر لديها.", "It ranks repositories by how many datasets naming Egypt they hold."],
        ana: ["زي ما تعرف أي مكتبات المدينة عندها كتب عن مصر، وكام كتاب في كل واحدة.", "Like knowing which libraries in a city hold books about Egypt and how many each has."],
        where: ["فلتر الدولة في واجهة كل مستودع.", "The country filter in each repository's API."],
        why: ["عشان تعرف إن الحفظ موزع على جهات خارج المنطقة في معظمه.", "So you see the keeping is mostly done by institutions outside the region."] },
  run: function () {
    var arr = INST.filter(function (x) { return x.by_country && x.by_country.Egypt; })
      .map(function (x) { return [x.name, x.country, x.by_country.Egypt]; }).sort(function (a, b) { return b[2] - a[2]; });
    var top = arr[0], share = top[2] / EGY.facet_total * 100;
    return {
      html: svgBars(arr.map(function (r) { return { label: r[0].length > 34 ? r[0].slice(0, 33) + "…" : r[0], v: r[2], note: t(cAr(r[1]), r[1]), color: COLORS[1] }; }), { ml: 230 }) +
        tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("مجموعة تذكر مصر", "Datasets naming Egypt")],
            arr.map(function (r) { return [esc(r[0]), t(cAr(r[1]), r[1]), r[2]]; })),
      f: "holders = " + arr.length + "\nlargest = " + esc(top[0]) + " with " + top[2] + " (" + pct(share) + " of all Egypt datasets)",
      as: t("العدد يخص المستودعات التي ردّت على الفلتر فقط.", "The counts cover only the repositories that answered the filter."),
      cn: t(esc(top[0]) + " (" + t(cAr(top[1]), top[1]) + ") يحمل " + fmtN(top[2]) + " مجموعة، أي " + pct(share) + " من كل ما يذكر مصر، وأكبر مستودع في المنطقة نفسها هو MELDATA في لبنان بـ19 مجموعة.",
            esc(top[0]) + " (" + t(cAr(top[1]), top[1]) + ") holds " + fmtN(top[2]) + " datasets, " + pct(share) + " of everything naming Egypt, while the largest repository inside the region is MELDATA in Lebanon with 19.")
    };
  }});

ana({ sec: "eg",
  t: ["سنوات نشر بيانات مصر", "Publication years of Egypt data"],
  s: ["توزيع سنوات النشر للمجموعات التي تذكر مصر، والفراغات بينها.", "The publication years of datasets naming Egypt, and the gaps between them."],
  ex: { what: ["بيجمّع المجموعات حسب سنة النشر المسجلة، ويسمّي السنوات التي لا توجد فيها أي مجموعة.", "It groups datasets by recorded publication year and names the years with none."],
        ana: ["زي ما ترسم عدد الكتب عن موضوع في مكتبة حسب سنة الطبع: سنين كثيرة وسنين صفر.", "Like plotting how many books on a subject were printed each year: some years many, some none."],
        where: ["حقل published_at لكل مجموعة من الـ125 المسحوبة.", "The published_at field of each of the 125 retrieved datasets."],
        why: ["عشان تعرف إذا كان الاهتمام حديثاً ولا قديماً، ومتى توقف.", "So you see whether the interest is recent or old, and when it stopped."] },
  run: function () {
    var y = {}, gaps = [];
    EROWS.forEach(function (r) { var k = (r.published || "").slice(0, 4) || "—"; y[k] = (y[k] || 0) + 1; });
    var ks = Object.keys(y).filter(function (k) { return k !== "—"; }).sort();
    var best = ks.slice().sort(function (a, b) { return y[b] - y[a]; })[0];
    for (var yy = Number(ks[0]); yy <= Number(ks[ks.length - 1]); yy++) if (!y[String(yy)]) gaps.push(yy);
    return {
      html: svgBars(ks.map(function (k) { return { label: k, v: y[k], color: COLORS[2] }; }), { ml: 70, rowH: 24 }) +
        figs([[t("أكثر سنة", "Busiest year"), best, "", y[best] + t(" مجموعة", " datasets")],
              [t("سنوات بصفر", "Years with none"), fmtN(gaps.length), "", gaps.join("، ") || "—"],
              [t("بدون تاريخ", "No date"), fmtN(y["—"] || 0), t("مجموعة", "datasets"), ""]]),
      f: "count(year) over " + EROWS.length + " retrieved datasets\n" +
         "years with zero between " + ks[0] + " and " + ks[ks.length - 1] + ": " + (gaps.join(", ") || "none"),
      as: t("سنة النشر قد تكون سنة إعادة نشر أو تحديث، ومش دايماً سنة أول إيداع.", "The publication year can be a re-publication or update year, not always the first deposit."),
      cn: t("أكبر عدد منشور في " + best + " (" + y[best] + " مجموعة)، وفيه " + gaps.length + " سنة بلا أي مجموعة في الفترة " + ks[0] + "–" + ks[ks.length - 1] + ".",
            "The largest number appeared in " + best + " (" + y[best] + " datasets), and " + gaps.length + " years in " + ks[0] + "–" + ks[ks.length - 1] + " have none at all.")
    };
  }});
