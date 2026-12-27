/* ============================================================================
   Section 5 — the region (37–40)
   ========================================================================== */
sec("reg", "المنطقة والمقارنة الإقليمية", "The region and regional comparison");

ana({ sec: "reg",
  t: ["مصر والسعودية وجهاً لوجه", "Egypt and Saudi Arabia side by side"],
  s: ["المجموعات والمستودعات والكثافة لكل من الدولتين.", "Datasets, repositories and density for the two countries."],
  ex: { what: ["بيقارن رقمين لدولتين متجاورتين في نفس المنطقة على نفس المقاييس.", "It compares two neighbouring countries in the same region on the same measures."],
        ana: ["زي ما تقارن محلين في نفس الشارع بنفس الواجهة: مين عنده بضاعة أكتر.", "Like comparing two shops on the same street with the same frontage: which holds more stock."],
        where: ["فلتر الدولة في واجهات المستودعات، والقائمة الرسمية للمستودعات.", "The country filter in the repositories' APIs and the official repository list."],
        why: ["عشان تعرف إن الفرق بين الدولتين مش في الحجم فقط، لكن في عدد المستودعات التي تحفظ البيانات.", "So you see the difference is not only in volume but in how many repositories keep the data."] },
  run: function () {
    var e = peerTotal("Egypt"), s = peerTotal("Saudi Arabia");
    return {
      html: tbl([t("المقياس", "Measure"), t("مصر", "Egypt"), t("السعودية", "Saudi Arabia")], [
        [t("مستودعات في القائمة", "Repositories listed"), CN.Egypt ? CN.Egypt.n : 0, CN["Saudi Arabia"] ? CN["Saudi Arabia"].n : 0],
        [t("مجموعات مقاسة", "Datasets measured"), fmtN(CN.Egypt ? CN.Egypt.ds : 0), fmtN(CN["Saudi Arabia"] ? CN["Saudi Arabia"].ds : 0)],
        [t("مجموعات تذكر الدولة", "Datasets naming it"), fmtN(e), fmtN(s)],
        [t("مستودعات تحملها", "Repositories holding them"), peerHolders("Egypt"), peerHolders("Saudi Arabia")],
        [t("لكل 10 آلاف مجموعة", "Per 10,000 datasets"),
         fmt(e / Math.max(CN.Egypt ? CN.Egypt.ds : 1, 1) * 10000, 1),
         fmt(s / Math.max(CN["Saudi Arabia"] ? CN["Saudi Arabia"].ds : 1, 1) * 10000, 1)]
      ]),
      f: "Egypt = " + fmtN(e) + " datasets in " + peerHolders("Egypt") + " repositories\n" +
         "Saudi Arabia = " + fmtN(s) + " datasets in " + peerHolders("Saudi Arabia") + " repositories\n" +
         "difference = " + fmtN(s - e) + " (" + pct((s - e) / Math.max(e, 1) * 100) + ")",
      as: t("لا يوجد مستودع في أي من الدولتين؛ الأرقام عن بيانات محفوظة خارجها.", "Neither country has a repository; the figures describe data kept outside them."),
      cn: t("السعودية تتقدم على مصر بـ" + fmtN(s - e) + " مجموعة (" + pct((s - e) / Math.max(e, 1) * 100) +
            ") وفي عدد المستودعات الحاملة، والفرق الأكبر في الكثافة لكل 10 آلاف.",
            "Saudi Arabia leads Egypt by " + fmtN(s - e) + " datasets (" + pct((s - e) / Math.max(e, 1) * 100) +
            ") and in the number of holding repositories, with the wider gap in density per 10,000.")
    };
  }});

ana({ sec: "reg",
  t: ["جنوب أفريقيا وتركيا: الفارق الكبير", "South Africa and Turkey: the wide gap"],
  s: ["الدولتان الأعلى في المنطقة من حيث المجموعات التي تسمّيهما.", "The two highest countries in the region by datasets naming them."],
  ex: { what: ["بيعرض الدولتين الأعلى في عدد المجموعات التي تسمّي كل دولة، ويقارنهما بمصر.", "It shows the two countries with the most datasets naming them and compares them with Egypt."],
        ana: ["زي ما تلاقي مدينتين فيهما أرشيفات أكبر بكثير من مدينة تالتة، مع إن التلاتة في نفس المنطقة.", "Like finding two cities with far larger archives than a third, all in the same region."],
        where: ["فلتر الدولة لكل من جنوب أفريقيا وتركيا ومصر.", "The country filter for South Africa, Turkey and Egypt."],
        why: ["عشان تعرف أن المنطقة مش متساوية، وأن الفروق داخل المنطقة أكبر من فروق كثيرة بينها وبين الخارج.", "So you see the region is not uniform, and gaps inside it exceed many gaps with the outside."] },
  run: function () {
    var za = peerTotal("South Africa"), tr = peerTotal("Turkey"), eg = peerTotal("Egypt");
    return {
      html: figs([[t("جنوب أفريقيا", "South Africa"), fmtN(za), t("مجموعة", "datasets"), za / Math.max(eg, 1) ? fmt(za / Math.max(eg, 1), 1) + "× " + t("مصر", "Egypt") : ""],
                  [t("تركيا", "Turkey"), fmtN(tr), t("مجموعة", "datasets"), fmt(tr / Math.max(eg, 1), 1) + "× " + t("مصر", "Egypt")],
                  [t("مصر", "Egypt"), fmtN(eg), t("مجموعة", "datasets"), "1×"],
                  [t("جنوب أفريقيا − مصر", "South Africa − Egypt"), fmtN(za - eg), t("مجموعة", "datasets"), ""]]),
      f: "South Africa / Egypt = " + fmtN(za) + " / " + fmtN(eg) + " = " + fmt(za / Math.max(eg, 1), 1) + "×\n" +
         "Turkey / Egypt = " + fmtN(tr) + " / " + fmtN(eg) + " = " + fmt(tr / Math.max(eg, 1), 1) + "×",
      as: t("جنوب أفريقيا عندها 37 مستودعاً يحمل بيانات عنها، وتركيا 14، ومصر 10.", "South Africa has 37 holding repositories, Turkey 14, and Egypt 10."),
      cn: t("جنوب أفريقيا " + fmt(za / Math.max(eg, 1), 1) + " أضعاف مصر وتركيا " + fmt(tr / Math.max(eg, 1), 1) +
            " أضعافها، والفارق يخص البيانات المتاحة عن البلد، مش حجم البحث فيه.",
            "South Africa has " + fmt(za / Math.max(eg, 1), 1) + " times Egypt's figure and Turkey " + fmt(tr / Math.max(eg, 1), 1) +
            " times, and the gap concerns data available about the country, not the volume of research inside it.")
    };
  }});

ana({ sec: "reg",
  t: ["لبنان: المستودعان العربيان", "Lebanon: the two Arab repositories"],
  s: ["المستودعان اللبنانيان، والمجموعات التي تذكر لبنان.", "The two Lebanese repositories and the datasets naming Lebanon."],
  ex: { what: ["بيعرض المستودعين في لبنان وحالتهما في القياس، والمجموعات التي تذكر لبنان.", "It shows the two repositories in Lebanon, how they fared in measurement, and the datasets naming Lebanon."],
        ana: ["زي ما تلاقي فرعين في مدينة كبيرة، واحد فاتح وواحد مقفول وقت الزيارة.", "Like finding two branches in a large city, one open and one closed at the time of the visit."],
        where: ["القائمة الرسمية، وسجل الطلبات، وفلتر الدولة للبنان.", "The official list, the request log, and the country filter for Lebanon."],
        why: ["عشان تعرف إن الحضور العربي في الشبكة قائم فعلاً، لكنه صغير ومتفاوت الوصول.", "So you see the Arab presence in the network is real but small and uneven in access."] },
  run: function () {
    var lb = INST.filter(function (x) { return x.country === "Lebanon"; });
    return {
      html: tbl([t("المستودع", "Repository"), t("منذ", "Since"), t("حالة القياس", "Measurement"), t("مجموعات", "Datasets")],
                lb.map(function (x) { return [esc(x.name), String(x.since), x.ds_src === "api" ? t("مقاس", "measured") : t("لم يُقَس", "not measured"), x.ds === null ? "—" : fmtN(x.ds)]; })) +
        figs([[t("مجموعات تذكر لبنان", "Datasets naming Lebanon"), fmtN(peerTotal("Lebanon")), t("مجموعة", "datasets"), peerHolders("Lebanon") + t(" مستودعاً", " repositories")],
              [t("مقابل مصر", "Against Egypt"), fmtN(peerTotal("Egypt")), t("مجموعة", "datasets"), peerHolders("Egypt") + t(" مستودعاً", " repositories")]]),
      f: "Lebanese repositories = " + lb.length + " (measured: " + lb.filter(function (x) { return x.ds_src === "api"; }).length + ")\n" +
         "datasets naming Lebanon = " + peerTotal("Lebanon") + " in " + peerHolders("Lebanon") + " repositories",
      as: t("أحد المستودعين رفض الطلبات الآلية (403)، فحجمه غير مقاس هنا.", "One of the two refused automated requests (403), so its size is not measured here."),
      cn: t("لبنان عنده مستودعان، أحدهما مقاس؛ والمجموعات التي تذكر لبنان " + fmtN(peerTotal("Lebanon")) +
            " مقابل " + fmtN(peerTotal("Egypt")) + " لمصر، فالحضور العربي في الشبكة قائم لكنه صغير.",
            "Lebanon has two repositories, one of them measured, and datasets naming Lebanon number " + fmtN(peerTotal("Lebanon")) +
            " against " + fmtN(peerTotal("Egypt")) + " for Egypt, so the Arab presence exists but is small.")
    };
  }});

ana({ sec: "reg",
  t: ["أفريقيا: كينيا وبوتسوانا", "Africa: Kenya and Botswana"],
  s: ["المستودعان الأفريقيان وحالتهما.", "The two African repositories and their state."],
  ex: { what: ["بيعرض كل مستودع في قارة أفريقيا: حجمه وحالة قياسه.", "It lists every repository in Africa: its size and whether it could be measured."],
        ana: ["زي ما تعد المحلات في قارة كاملة وتلاقي اثنين فقط.", "Like counting shops across a whole continent and finding only two."],
        where: ["القائمة الرسمية وسجل الطلبات.", "The official list and the request log."],
        why: ["عشان تعرف أن أفريقيا كلها ممثلة بمستودعين، وده سياق مهم لأي حديث عن مصر.", "So you see all of Africa is represented by two repositories, which is the context for any discussion of Egypt."] },
  run: function () {
    var af = INST.filter(function (x) { return x.continent === "Africa"; });
    return {
      html: tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("منذ", "Since"), t("مجموعات", "Datasets"), t("ملفات", "Files")],
                af.map(function (x) { return [esc(x.name), t(cAr(x.country), x.country), String(x.since), x.ds === null ? "—" : fmtN(x.ds), x.files === null ? "—" : fmtN(x.files)]; })) +
        figs([[t("مستودعات أفريقيا", "African repositories"), String(af.length), "", pct(af.length / INST.length * 100) + t(" من الشبكة", " of the network")],
              [t("منها مقاسة", "Measured"), String(af.filter(function (x) { return x.ds_src === "api"; }).length), "", ""]]),
      f: "Africa = " + af.length + " repositories, " + af.filter(function (x) { return x.ds_src === "api"; }).length + " measured\n" +
         af.map(function (x) { return x.name + ": " + (x.ds === null ? "no figure" : x.ds); }).join("\n"),
      as: t("القارة كما في القائمة الرسمية، ومصر ليست فيها لأنها ليست في القائمة أصلاً.", "The continent is as stated in the official list, and Egypt is not there because it is not in the list at all."),
      cn: t("أفريقيا كلها " + af.length + " مستودعات، أحدها بلا مجموعات منشورة؛ ومصر ليست ممثلة بأي مستودع.",
            "All of Africa is " + af.length + " repositories, one of them with no published datasets, and Egypt has no repository at all.")
    };
  }});
