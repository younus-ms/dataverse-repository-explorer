/* ============================================================================
   Section 4 continued (79–84)
   ========================================================================== */
ana({ sec: "eg",
  t: ["كلمات تتكرر في عناوين بيانات مصر", "Words that recur in the titles of Egypt data"],
  s: ["أكثر الكلمات ظهوراً في عناوين المجموعات التي تذكر مصر.", "The most frequent words in the titles of datasets naming Egypt."],
  ex: { what: ["بيقسّم العناوين إلى كلمات ويعد تكرار كل كلمة، بعد استبعاد كلمات الربط.", "It splits titles into words, counts each, and drops common connectors."],
        ana: ["زي ما تبص على فهرس كتاب وتشوف الكلمات اللي تتكرر في العناوين.", "Like scanning a book's index for words that recur in titles."],
        where: ["حقل العنوان (name) لكل مجموعة من الـ125.", "The name field of each of the 125 datasets."],
        why: ["عشان تعرف المواضيع الفعلية كما كتبها الباحثون، لا كما صنّفها المستودع.", "So you see the actual topics as researchers wrote them, not as the repository classified them."] },
  run: function () {
    var stop = { the: 1, of: 1, and: 1, in: 1, for: 1, a: 1, to: 1, data: 1, egypt: 1, from: 1, on: 1, with: 1, by: 1, "in,": 1 };
    var c = {};
    EROWS.forEach(function (r) {
      (r.name || "").toLowerCase().replace(/[^a-z\u0600-\u06FF ]+/g, " ").split(/\s+/).forEach(function (w) {
        if (w.length > 3 && !stop[w]) c[w] = (c[w] || 0) + 1;
      });
    });
    var ks = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 10);
    return {
      html: svgBars(ks.map(function (k) { return { label: k, v: c[k], color: COLORS[4] }; }), { ml: 160, rowH: 24 }),
      f: "word counts over " + EROWS.length + " titles, words of 4+ letters, connectors removed",
      as: t("عدّ الكلمات لا يعني الموضوع: الكلمة قد تأتي في عنوان عن منطقة أوسع.", "Counting words is not the same as topics: a word can appear in a title about a wider region."),
      cn: t("الكلمة الأكثر تكراراً هي «" + ks[0] + "» في " + c[ks[0]] + " عنواناً، وبعدها «" + ks[1] + "»؛ وهذا يوضح أن العناوين تدور حول " + ks[0] + " و" + ks[1] + " أكثر من غيرها.",
            "The most frequent word is " + ks[0] + " in " + c[ks[0]] + " titles, then " + ks[1] + ", which shows the titles cluster around " + ks[0] + " and " + ks[1] + " more than anything else.")
    };
  }});

ana({ sec: "eg",
  t: ["مصر مقابل السعودية: الموضوع الغالب", "Egypt against Saudi Arabia: the leading subject"],
  s: ["الموضوع الغالب في مجموعات كل من الدولتين.", "The leading subject among the datasets of each country."],
  ex: { what: ["لكل دولة، بيجمع موضوعات مجموعاتها ويستخرج الغالب.", "For each country it aggregates the subjects of its datasets and takes the leading one."],
        ana: ["زي ما تقارن رفّين في مكتبة: كل رف له موضوعه الغالب.", "Like comparing two shelves in a library: each has its dominant subject."],
        where: ["فلتر الدولة، ثم موضوعات المجموعات المسحوبة لمصر؛ وللسعودية من الميتاداتا المتاحة في نتائج البحث.", "The country filter, then the subjects of the retrieved Egypt datasets; for Saudi Arabia from the metadata in the search results."],
        why: ["عشان تعرف إن الفرق بين الدولتين ليس في العدد فقط.", "So you see the difference between the two countries is not only in count."] },
  run: function () {
    var c = {};
    EROWS.forEach(function (r) { (r.subjects || []).forEach(function (s) { if (s) c[s] = (c[s] || 0) + 1; }); });
    var ks = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
    return {
      html: figs([[t("مصر: الغالب", "Egypt: top"), ks[0], "", c[ks[0]] + t(" مجموعة", " datasets")],
                  [t("مصر: الثاني", "Egypt: second"), ks[1], "", c[ks[1]] + ""],
                  [t("السعودية: العدد", "Saudi Arabia: count"), fmtN(peerTotal("Saudi Arabia")), t("مجموعة", "datasets"), ""],
                  [t("مصر: العدد", "Egypt: count"), fmtN(peerTotal("Egypt")), "", ""]]),
      f: "Egypt subjects over " + EROWS.length + " retrieved datasets\n" + ks.slice(0, 4).map(function (k) { return k + ": " + c[k]; }).join("\n"),
      as: t("موضوعات السعودية لم تُسحب تفصيلاً في هذه اللقطة، فالمقارنة على العدد والموضوع المصري فقط.", "Saudi subjects were not pulled in detail in this snapshot, so the comparison covers counts and the Egyptian subject mix only."),
      cn: t("مجموعات مصر يغلب عليها " + ks[0] + " (" + c[ks[0]] + ")، والسعودية تتفوق عليها في العدد (" + fmtN(peerTotal("Saudi Arabia")) + " مقابل " + fmtN(peerTotal("Egypt")) + ")؛ فالفرق كمّي أكثر منه نوعياً.",
            "Egypt's datasets are dominated by " + ks[0] + " (" + c[ks[0]] + ") and Saudi Arabia leads on count (" + fmtN(peerTotal("Saudi Arabia")) + " against " + fmtN(peerTotal("Egypt")) + "), so the difference is more quantitative than qualitative.")
    };
  }});

ana({ sec: "eg",
  t: ["بيانات مصر بين حامل عربي وحامل غير عربي", "Egypt data: Arab holder against non-Arab"],
  s: ["كم مجموعة تحملها مستودعات عربية وكم تحملها مستودعات خارج المنطقة.", "How many datasets sit in Arab repositories and how many outside the region."],
  ex: { what: ["بيقسم مجموعات مصر بين المستودعات العربية وغير العربية.", "It splits Egypt datasets between Arab and non-Arab repositories."],
        ana: ["زي ما تقسم مكتبات المدينة بين محلية وأجنبية.", "Like splitting a city's libraries into local and foreign."],
        where: ["فلتر الدولة لمصر مع دولة كل مستودع.", "The Egypt country filter with each repository's country."],
        why: ["عشان تعرف من يتحكم في الوصول إلى بيانات مصر.", "So you know who controls access to Egypt's data."] },
  run: function () {
    var arab = ["Lebanon", "Egypt", "Saudi Arabia", "Morocco", "Jordan", "Tunisia", "Algeria", "Kuwait", "Qatar", "United Arab Emirates", "Iraq", "Palestine", "Sudan", "Yemen", "Oman", "Bahrain", "Libya", "Syria"];
    var inAr = INST.filter(function (x) { return arab.indexOf(x.country) >= 0; }).reduce(function (s, x) { return s + ((x.by_country && x.by_country.Egypt) || 0); }, 0);
    var total = EGY.facet_total;
    return {
      html: figs([[t("عربية", "Arab"), fmtN(inAr), t("مجموعة", "datasets"), pct(inAr / total * 100)],
                  [t("غير عربية", "Non-Arab"), fmtN(total - inAr), "", pct((total - inAr) / total * 100)],
                  [t("الإجمالي", "Total"), fmtN(total), "", ""]]),
      f: "Arab-held = " + inAr + " of " + total + " = " + pct(inAr / total * 100),
      as: t("المستودع يُنسب إلى دولة مؤسسته، لا إلى دولة البيانات.", "A repository is attributed to its institution's country, not the data's country."),
      cn: t("الجزء الأكبر من بيانات مصر (" + pct((total - inAr) / total * 100) + ") محفوظ في مستودعات خارج المنطقة، والجزء العربي " + pct(inAr / total * 100) + " فقط.",
            "Most of Egypt's data (" + pct((total - inAr) / total * 100) + ") sits in repositories outside the region, with only " + pct(inAr / total * 100) + " held in Arab ones.")
    };
  }});

ana({ sec: "eg",
  t: ["أصغر مجموعات مصر", "The smallest Egypt datasets"],
  s: ["المجموعات التي تحمل ملفاً واحداً أو اثنين.", "Datasets holding one or two files."],
  ex: { what: ["بيعرض المجموعات الصغيرة جداً في بيانات مصر.", "It lists very small datasets within the Egypt data."],
        ana: ["زي كتيّب من صفحة واحدة وسط مكتبة: موجود، لكنه لا يحمل دراسة كاملة.", "Like a one-page booklet in a library: present, but not a full study."],
        where: ["حقل fileCount لكل مجموعة.", "The fileCount field of each dataset."],
        why: ["عشان تعرف إن بعض المجموعات مؤشرات لا بيانات خام.", "So you see some datasets are indicators, not raw data."] },
  run: function () {
    var small = EROWS.filter(function (r) { return (r.files || 0) <= 2; });
    return {
      html: figs([[t("بملف أو ملفين", "One or two files"), fmtN(small.length), t("مجموعة", "datasets"), pct(small.length / EROWS.length * 100)],
                  [t("بلا ملفات", "No files"), fmtN(EROWS.filter(function (r) { return !r.files; }).length), "", ""]]) +
        (small.length ? tbl([t("المجموعة", "Dataset"), t("المستودع", "Repository"), t("ملفات", "Files")],
          small.slice(0, 6).map(function (r) { return [esc((r.name || "").slice(0, 80)), esc(r.inst), r.files || 0]; })) : ""),
      f: "small = fileCount ≤ 2: " + small.length + " of " + EROWS.length,
      as: t("عدد الملفات لا يقيس جودة المجموعة.", "File count does not measure a dataset's quality."),
      cn: t(pct(small.length / EROWS.length * 100) + " من مجموعات مصر ملفها واحد أو ملفان، أي أنها جداول مؤشرات أو وثائق قصيرة، لا بيانات خام كبيرة.",
            pct(small.length / EROWS.length * 100) + " of Egypt datasets hold one or two files, meaning indicator tables or short documents rather than large raw data.")
    };
  }});

ana({ sec: "eg",
  t: ["الفجوة الزمنية في بيانات مصر", "The time gap in Egypt data"],
  s: ["السنوات التي لا تحمل أي مجموعة عن مصر بين 2018 و2026.", "Years holding no dataset about Egypt between 2018 and 2026."],
  ex: { what: ["بيحدد السنوات الخالية داخل فترة النشر ويسميها.", "It finds the empty years inside the publication period and names them."],
        ana: ["زي ما تلاقي رف كتب فيه سنين بدون إصدارات.", "Like a shelf of books with years of no new titles."],
        where: ["حقل published_at لكل مجموعة.", "The published_at field of each dataset."],
        why: ["عشان تعرف إن التغطية الزمنية غير متصلة، والفراغ لا يُملأ.", "So you see the time coverage is not continuous and the gap is not filled."] },
  run: function () {
    var y = {};
    EROWS.forEach(function (r) { var k = (r.published || "").slice(0, 4); if (k) y[k] = (y[k] || 0) + 1; });
    var gaps = [];
    for (var yy = 2018; yy <= 2026; yy++) if (!y[String(yy)]) gaps.push(yy);
    return {
      html: figs([[t("سنوات بلا مجموعات", "Years with none"), fmtN(gaps.length), "", gaps.join("، ") || "—"],
                  [t("سنوات فيها مجموعات", "Years with data"), fmtN(9 - gaps.length), "", ""]]),
      f: "years 2018–2026 with zero Egypt datasets: " + (gaps.join(", ") || "none"),
      as: t("غياب المجموعة في سنة لا يعني غياب الظاهرة، بل غياب الإيداع.", "A year without a dataset does not mean the phenomenon was absent, only that nothing was deposited."),
      cn: t("الفترة 2018–2026 فيها " + gaps.length + " سنة بلا أي مجموعة عن مصر (" + (gaps.join("، ") || "لا شيء") + ")، فالفراغ في السلسلة إيداعي لا واقعي.",
            "Between 2018 and 2026 there are " + gaps.length + " years with no dataset about Egypt (" + (gaps.join(", ") || "none") + "), so the gap in the series is about depositing, not about reality.")
    };
  }});

ana({ sec: "eg",
  t: ["مصر في البيانات البيئية", "Egypt in environmental data"],
  s: ["كم مجموعة عن مصر في موضوع البيئة والأرض، ونصيبها.", "How many Egypt datasets sit in Earth and environmental sciences, and their share."],
  ex: { what: ["بيعد المجموعات التي تحمل موضوع البيئة والأرض بين مجموعات مصر.", "It counts the datasets carrying the Earth and environmental subject among Egypt's."],
        ana: ["زي ما تعد كتب الجغرافيا في رف مصر.", "Like counting geography books on the Egypt shelf."],
        where: ["حقل subjects.", "The subjects field."],
        why: ["عشان تعرف إن البيانات البيئية عن مصر موجودة بكم، وهي الأكثر ارتباطاً بقرارات المياه والزراعة.", "So you know how much environmental data on Egypt exists, the kind most tied to water and farming decisions."] },
  run: function () {
    var env = EROWS.filter(function (r) { return (r.subjects || []).indexOf("Earth and Environmental Sciences") >= 0; });
    var agri = EROWS.filter(function (r) { return (r.subjects || []).indexOf("Agricultural Sciences") >= 0; });
    return {
      html: figs([[t("بيئة وأرض", "Earth and environment"), fmtN(env.length), t("مجموعة", "datasets"), pct(env.length / EROWS.length * 100)],
                  [t("زراعة", "Agriculture"), fmtN(agri.length), "", pct(agri.length / EROWS.length * 100)],
                  [t("الاثنان معاً", "Both together"), fmtN(EROWS.filter(function (r) { return (r.subjects || []).indexOf("Earth and Environmental Sciences") >= 0 || (r.subjects || []).indexOf("Agricultural Sciences") >= 0; }).length), "", ""]]),
      f: "environmental = " + env.length + ", agricultural = " + agri.length + " of " + EROWS.length,
      as: t("الموضوع من ميتاداتا المستودع، وقد تحمل المجموعة أكثر من موضوع.", "Subjects come from repository metadata and a dataset can carry several."),
      cn: t("البيئة والزراعة معاً " + pct((env.length + agri.length) / EROWS.length * 100) +
            " من مجموعات مصر، وهي القطاعات التي تتخذ فيها قرارات المياه والأرض؛ فالتغطية موجودة لكنها ليست الأغلب.",
            "Environment and agriculture together are " + pct((env.length + agri.length) / EROWS.length * 100) +
            " of Egypt's datasets, the sectors where water and land decisions are taken, so coverage exists but is not dominant.")
    };
  }});
