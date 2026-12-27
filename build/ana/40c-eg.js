/* ============================================================================
   Section 4 continued (73–78) — deeper on the Egypt records
   ========================================================================== */
ana({ sec: "eg",
  t: ["فئات تغطية بيانات مصر", "Coverage bands of the Egypt data"],
  s: ["كم مجموعة تغطي مصر وحدها، وكم مع دول قليلة، وكم عالمية.", "How many datasets cover Egypt alone, with a few countries, or globally."],
  ex: { what: ["بيقسم المجموعات حسب عدد الدول في تغطيتها إلى خمس فئات.", "It splits datasets into five bands by how many countries their coverage lists."],
        ana: ["زي ما تفرّق دراسة حالة واحدة عن مسح عالمي فيه سطر عن الحالة.", "Like telling a single case study apart from a global survey with a line about the case."],
        where: ["حقل geographicCoverage في الـ125 مجموعة المسحوبة.", "The geographicCoverage field of the 125 retrieved datasets."],
        why: ["عشان تعرف نوع البيانات المتاحة: قطرية أم جزء من تجميع.", "So you know whether the data is national or part of a compilation."] },
  run: function () {
    var bands = [[1, 1, "مصر فقط", "Egypt only"], [2, 4, "2–4", "2–4"], [5, 9, "5–9", "5–9"], [10, 49, "10–49", "10–49"], [50, 1e9, "50+", "50+"]];
    var rows = bands.map(function (b) {
      var n = EROWS.filter(function (r) { return r.n_countries >= b[0] && r.n_countries <= b[1]; }).length;
      return [t(b[2], b[3]), n, pct(n / EROWS.length * 100)];
    });
    return {
      html: tbl([t("الفئة", "Band"), t("مجموعات", "Datasets"), t("النصيب", "Share")], rows),
      f: "bands on number of countries in geographicCoverage, over " + EROWS.length + " retrieved datasets",
      as: t("العدد يشمل الدول المذكورة فقط، وقد تكون التغطية أوسع مما هو مفهرس.", "The count covers only listed countries, and coverage may be wider than what is indexed."),
      cn: t("أكثر من نصف المجموعات (" + rows[4][2] + ") تغطي خمسين دولة أو أكثر، أي أنها تجميعات عالمية؛ والدراسات القطرية " + rows[0][2] + " فقط.",
            "More than half the datasets (" + rows[4][2] + ") cover fifty countries or more, meaning global compilations, while national studies are only " + rows[0][2] + ".")
    };
  }});

ana({ sec: "eg",
  t: ["مصر في مسوح متعددة الدول", "Egypt inside multi-country surveys"],
  s: ["المجموعات التي تغطي مصر ودولاً أخرى بين 2 و49.", "Datasets covering Egypt plus other countries, between 2 and 49."],
  ex: { what: ["بيعزل المجموعات متوسطة التغطية ويعرض أمثلتها.", "It isolates the mid-coverage datasets and shows examples."],
        ana: ["زي مسح إقليمي فيه مصر ودول الجوار: مفيد للمقارنة، وغير مفيد عن مصر وحدها.", "Like a regional survey including Egypt and its neighbours: useful for comparison, not for Egypt alone."],
        where: ["قائمة الدول في تغطية كل مجموعة.", "The country list in each dataset's coverage."],
        why: ["عشان تعرف إن جزءاً من البيانات يصلح للمقارنة الإقليمية لا للتحليل القطري.", "So you see part of the data serves regional comparison, not national analysis."] },
  run: function () {
    var mid = EROWS.filter(function (r) { return r.n_countries >= 2 && r.n_countries <= 49; });
    var top = mid.slice().sort(function (a, b) { return (b.files || 0) - (a.files || 0); }).slice(0, 5);
    return {
      html: figs([[t("مجموعات متوسطة التغطية", "Mid-coverage datasets"), fmtN(mid.length), t("مجموعة", "datasets"), pct(mid.length / EROWS.length * 100)],
                  [t("متوسط عدد الدول", "Average countries"), fmt(mean(mid.map(function (r) { return r.n_countries; })), 1), t("دولة", "countries"), ""]]) +
        (top.length ? tbl([t("المجموعة", "Dataset"), t("دول", "Countries"), t("ملفات", "Files")],
          top.map(function (r) { return [esc((r.name || "").slice(0, 80)), r.n_countries, r.files || 0]; })) : ""),
      f: "mid = 2 ≤ countries ≤ 49: " + mid.length + " of " + EROWS.length,
      as: t("عدد الدول من الميتاداتا، وقد يكون ناقصاً.", "The country count comes from metadata and can be incomplete."),
      cn: t(mid.length + " مجموعة تغطي مصر مع دول أخرى (" + pct(mid.length / EROWS.length * 100) + ")، وهي الجزء الصالح للمقارنة الإقليمية أكثر من التحليل القطري.",
            mid.length + " datasets cover Egypt with other countries (" + pct(mid.length / EROWS.length * 100) + "), the part better suited to regional comparison than national analysis.")
    };
  }});

ana({ sec: "eg",
  t: ["الموضوعات: القطري مقابل العالمي", "Subjects: national against global"],
  s: ["الموضوع الغالب في المجموعات القطرية وفي المجموعات العالمية.", "The leading subject in national datasets and in global ones."],
  ex: { what: ["بيقارن توزيع الموضوعات بين المجموعات التي تغطي مصر وحدها وتلك العالمية.", "It compares the subject mix of Egypt-only datasets with global ones."],
        ana: ["زي ما تقارن رف كتب مصر برف إحصاءات عالمية: المواضيع مختلفة.", "Like comparing an Egypt shelf with a global statistics shelf: different subjects."],
        where: ["حقل subjects مع عدد الدول لكل مجموعة.", "The subjects field with each dataset's country count."],
        why: ["عشان تعرف إن الحضور في التجميعات العالمية لا يعني وجود دراسات قطرية في نفس الموضوع.", "So you see presence in global compilations does not mean national studies on the same topic."] },
  run: function () {
    function topSubj(list) {
      var c = {};
      list.forEach(function (r) { (r.subjects || []).forEach(function (s) { if (s) c[s] = (c[s] || 0) + 1; }); });
      var ks = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
      return ks.length ? [ks[0], c[ks[0]]] : ["—", 0];
    }
    var only = EROWS.filter(egOnly), glob = EROWS.filter(egGlobal);
    var a = topSubj(only), b = topSubj(glob);
    return {
      html: figs([[t("قطري: الموضوع الغالب", "National: top subject"), a[0], "", a[1] + t(" مجموعة", " datasets")],
                  [t("عالمي: الموضوع الغالب", "Global: top subject"), b[0], "", b[1] + t(" مجموعة", " datasets")],
                  [t("قطري: العدد", "National: count"), fmtN(only.length), "", ""],
                  [t("عالمي: العدد", "Global: count"), fmtN(glob.length), "", ""]]),
      f: "national = 1 country (" + only.length + "), global = ≥10 countries (" + glob.length + ")\ntop subject computed separately for each group",
      as: t("الموضوعات تأتي من ميتاداتا المستودع، وقد تختلف التسمية بين مستودع وآخر.", "Subjects come from repository metadata and their naming can differ between repositories."),
      cn: t("الموضوع الغالب في القطري هو " + a[0] + "، وفي العالمي " + b[0] + "؛ فالدراسات القطرية تركز على موضوع أضيق من التجميعات العالمية.",
            "The leading subject nationally is " + a[0] + " and globally " + b[0] + ", so national studies focus on a narrower subject than global compilations.")
    };
  }});

ana({ sec: "eg",
  t: ["حداثة بيانات مصر", "How recent the Egypt data is"],
  s: ["نصيب المجموعات المنشورة في آخر سنتين.", "The share of datasets published in the last two years."],
  ex: { what: ["بيحسب نسبة المجموعات التي سنة نشرها 2025 أو 2026.", "It computes the share whose publication year is 2025 or 2026."],
        ana: ["زي ما تسأل: الرف ده فيه كتب جديدة ولا قديمة؟", "Like asking whether the shelf holds new books or old ones."],
        where: ["حقل published_at لكل مجموعة.", "The published_at field of each dataset."],
        why: ["عشان تعرف إن البيانات المتاحة عن مصر حديثة أم لا.", "So you know whether the data on Egypt is recent."] },
  run: function () {
    var recent = EROWS.filter(function (r) { return (r.published || "") >= "2025"; }).length;
    var old = EROWS.filter(function (r) { return (r.published || "") && (r.published || "") < "2020"; }).length;
    return {
      html: figs([[t("2025–2026", "2025–2026"), fmtN(recent), t("مجموعة", "datasets"), pct(recent / EROWS.length * 100)],
                  [t("قبل 2020", "Before 2020"), fmtN(old), "", pct(old / EROWS.length * 100)],
                  [t("2020–2024", "2020–2024"), fmtN(EROWS.length - recent - old), "", ""]]),
      f: "recent = published_at ≥ 2025 = " + recent + " of " + EROWS.length + " = " + pct(recent / EROWS.length * 100),
      as: t("سنة النشر قد تكون سنة تحديث لا سنة أول إيداع.", "The publication year can be an update year rather than a first deposit."),
      cn: t(pct(recent / EROWS.length * 100) + " من مجموعات مصر نُشرت في 2025 أو 2026، أي أن معظم ما هو متاح حديث نسبياً، لكنه حديث في التجميعات أكثر من الدراسات.",
            pct(recent / EROWS.length * 100) + " of Egypt datasets were published in 2025 or 2026, so most of what is available is fairly recent, though recent in compilations more than in studies.")
    };
  }});

ana({ sec: "eg",
  t: ["تركّز بيانات مصر في مستودع واحد", "Concentration of Egypt data in one repository"],
  s: ["معامل تركّز المستودعات الحاملة لبيانات مصر.", "The concentration index across repositories holding Egypt data."],
  ex: { what: ["بيحسب هيرفندال على أنصبة المستودعات من مجموعات مصر.", "It computes Herfindahl on each repository's share of the Egypt datasets."],
        ana: ["زي ما تسأل: لو مستودع واحد قفل، نضيع كام في المية؟", "Like asking how much is lost if one repository closes."],
        where: ["فلتر الدولة لمصر لكل مستودع.", "The Egypt country filter per repository."],
        why: ["عشان تعرف هشاشة الوصول لبيانات مصر.", "So you know how fragile access to Egypt's data is."] },
  run: function () {
    var arr = INST.filter(function (x) { return x.by_country && x.by_country.Egypt; }).map(function (x) { return x.by_country.Egypt; });
    var h = hhi(arr), top = Math.max.apply(null, arr), sum = arr.reduce(function (s, v) { return s + v; }, 0);
    return {
      html: figs([[t("معامل هيرفندال", "Herfindahl"), fmt(h, 3), "", ""],
                  [t("أكبر حامل", "Largest holder"), pct(top / sum * 100), "", ""],
                  [t("مستودعات", "Repositories"), fmtN(arr.length), "", ""],
                  [t("لو خرج الأكبر", "If the largest left"), pct(100 - top / sum * 100) + t(" يبقى", " remains"), "", ""]]),
      f: "HHI = Σ (share_i)² = " + fmt(h, 3) + "\nlargest share = " + top + " / " + sum + " = " + pct(top / sum * 100),
      as: t("المعامل على المستودعات التي ردّت فقط.", "The index covers only repositories that answered."),
      cn: t("مستودع واحد يحمل " + pct(top / sum * 100) + " من بيانات مصر، ومعامل التركّز " + fmt(h, 2) +
            "؛ فبيانات مصر معتمدة على جهة واحدة خارج المنطقة.",
            "One repository holds " + pct(top / sum * 100) + " of Egypt's data with an index of " + fmt(h, 2) +
            ", so Egypt's data depends on a single institution outside the region.")
    };
  }});

ana({ sec: "eg",
  t: ["كثافة الملفات: مصر مقابل العالمي", "File density: national against global"],
  s: ["متوسط عدد الملفات في المجموعات القطرية وفي العالمية.", "Average files per dataset in national and in global datasets."],
  ex: { what: ["بيقارن متوسط الملفات بين مجموعات مصر وحدها والمجموعات العالمية.", "It compares average files between Egypt-only datasets and global ones."],
        ana: ["زي ما تقارن ملف دراسة واحدة بملفات مسح عالمي: الثاني أضخم.", "Like comparing one study's files with a global survey's: the second is larger."],
        where: ["حقل fileCount مع عدد الدول.", "The fileCount field with the country count."],
        why: ["عشان تعرف إن عدد المجموعات لا يعكس حجم البيانات.", "So you see dataset count does not reflect data volume."] },
  run: function () {
    var only = EROWS.filter(egOnly), glob = EROWS.filter(egGlobal);
    var fo = only.length ? only.reduce(function (s, r) { return s + (r.files || 0); }, 0) / only.length : 0;
    var fg = glob.length ? glob.reduce(function (s, r) { return s + (r.files || 0); }, 0) / glob.length : 0;
    return {
      html: figs([[t("قطري", "National"), fmt(fo, 0), t("ملفاً لكل مجموعة", "files per dataset"), only.length + t(" مجموعة", " datasets")],
                  [t("عالمي", "Global"), fmt(fg, 0), "", glob.length + t(" مجموعة", " datasets")],
                  [t("النسبة", "Ratio"), fmt(fg / Math.max(fo, 1), 1) + "×", "", ""]]),
      f: "national files/dataset = " + fmt(fo, 0) + ", global = " + fmt(fg, 0) + ", ratio = " + fmt(fg / Math.max(fo, 1), 1),
      as: t("المتوسط يتأثر بمجموعة واحدة كبيرة.", "The mean is sensitive to a single large dataset."),
      cn: t("المجموعة العالمية أكبر " + fmt(fg / Math.max(fo, 1), 1) + " مرة في عدد الملفات من القطرية، فمقارنة العدد وحدها تخفي الفرق في الحجم.",
            "A global dataset is " + fmt(fg / Math.max(fo, 1), 1) + " times larger in files than a national one, so comparing counts alone hides the size difference.")
    };
  }});
