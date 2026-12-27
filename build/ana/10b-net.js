/* ============================================================================
   Section 1 continued (5–10)
   ========================================================================== */
ana({ sec: "net",
  t: ["المستودعات الصغيرة: كثيرة العدد وقليلة الحجم", "Small repositories: many in number, small in volume"],
  s: ["كم مستودعاً تحت 100 مجموعة، وكم تحت 1000، ونصيبهم من المجموع.", "How many repositories are under 100 datasets, how many under 1,000, and their share of the total."],
  ex: { what: ["بيعد المستودعات اللي عدد مجموعاتها أقل من حدين محددين، ويقارن نصيبهم بالمجموع.", "It counts repositories below two fixed thresholds and compares their share with the total."],
        ana: ["زي ما تعد المكتبات الصغيرة في مدينة: عددها كبير، لكن مجموع كتبها أقل من مكتبة جامعية واحدة.", "Like counting small libraries in a city: many of them, but their books together are fewer than one university library."],
        where: ["أرقام المستودعات المقاسة من واجهاتها.", "Repository figures measured from their APIs."],
        why: ["عشان ماتبنيش انطباع عن الشبكة من عدد المستودعات فقط.", "So you do not form an impression of the network from repository counts alone."] },
  run: function () {
    var m = measured(), ds = m.map(function (x) { return x.ds; });
    var u100 = ds.filter(function (d) { return d < 100; }), u1000 = ds.filter(function (d) { return d < 1000; });
    return {
      html: figs([
        [t("تحت 100 مجموعة", "Under 100 datasets"), fmtN(u100.length), t("مستودعاً", "repositories"), pct(u100.length / ds.length * 100) + t(" من المقاس", " of those measured")],
        [t("تحت 1000 مجموعة", "Under 1,000 datasets"), fmtN(u1000.length), t("مستودعاً", "repositories"), pct(u1000.length / ds.length * 100)],
        [t("نصيبهم من المجموع", "Their share of the total"), pct(u1000.reduce(function (s, d) { return s + d; }, 0) / dsTotal(m) * 100), "", ""],
        [t("فوق 10 آلاف", "Above 10,000"), fmtN(ds.filter(function (d) { return d > 10000; }).length), t("مستودعاً", "repositories"), ""]
      ]),
      f: "share under 1,000 = " + fmtN(u1000.reduce(function (s, d) { return s + d; }, 0)) + " / " + fmtN(dsTotal(m)) + " = " +
         pct(u1000.reduce(function (s, d) { return s + d; }, 0) / dsTotal(m) * 100),
      as: t("الحدود اختيارية (100 و1000) للتوضيح فقط، مش تصنيف رسمي.", "The thresholds (100 and 1,000) are illustrative only, not an official classification."),
      cn: t(fmtN(u1000.length) + " مستودعاً من " + fmtN(ds.length) + " عندها أقل من 1000 مجموعة، ومجموعها " +
            pct(u1000.reduce(function (s, d) { return s + d; }, 0) / dsTotal(m) * 100) + " من الحجم فقط.",
            fmtN(u1000.length) + " of " + fmtN(ds.length) + " repositories hold fewer than 1,000 datasets, and together they are " +
            pct(u1000.reduce(function (s, d) { return s + d; }, 0) / dsTotal(m) * 100) + " of the volume.")
    };
  }});

ana({ sec: "net",
  t: ["هل المستودع الأقدم أكبر؟", "Is the older repository the bigger one?"],
  s: ["معامل ارتباط بين عمر المستودع وعدد مجموعاته.", "A correlation coefficient between repository age and dataset count."],
  ex: { what: ["بيحسب معامل ارتباط بيرسون بين عدد سنين المستودع وعدد مجموعاته. الموجب يعني الأقدم أميل ليكون أكبر، والسالب العكس، والقريب من الصفر يعني مفيش علاقة خطية.", "It computes Pearson's correlation between a repository's age in years and its dataset count. Positive means older tends to be bigger, negative the opposite, and near zero means no straight-line relation."],
        ana: ["زي ما تقارن عمر متجر بحجم مبيعاته: فيه متاجر قديمة صغيرة ومتاجر جديدة كبيرة، فالعمر لوحده ما يحكمش.", "Like comparing a shop's age with its sales: old shops can be small and new ones large, so age alone does not decide."],
        where: ["سنة التأسيس من القائمة الرسمية، وعدد المجموعات من الواجهة.", "Launch year from the official list, dataset count from the API."],
        why: ["عشان ماتفترضش إن الزمن لوحده بيصنع الحجم؛ السياسة والتمويل بيأثروا أكتر.", "So you do not assume time alone creates volume; policy and funding matter more."] },
  run: function () {
    var m = measured();
    var pairs = m.map(function (x) { return [2026 - x.since, x.ds]; });
    var r = pearson(pairs);
    var old = m.filter(function (x) { return x.since <= 2016; }), young = m.filter(function (x) { return x.since >= 2021; });
    return {
      html: figs([
        [t("معامل الارتباط", "Correlation"), r === null ? "—" : fmt(r, 3), "", t("على " + m.length + " مستودعاً", "on " + m.length + " repositories")],
        [t("وسيط القديمة (≤2016)", "Median of older (≤2016)"), fmtN(median(old.map(function (x) { return x.ds; }))), t("مجموعة", "datasets"), old.length + t(" مستودعاً", " repositories")],
        [t("وسيط الحديثة (≥2021)", "Median of newer (≥2021)"), fmtN(median(young.map(function (x) { return x.ds; }))), t("مجموعة", "datasets"), young.length + t(" مستودعاً", " repositories")]
      ]),
      f: "r = Σ(x−x̄)(y−ȳ) / √(Σ(x−x̄)² Σ(y−ȳ)²)\n  = " + (r === null ? "—" : fmt(r, 3)) + "  (x = age in years, y = datasets)",
      as: t("الارتباط خطي، ومش سببية: ممكن عامل ثالث (تمويل، سياسة إيداع) يحرك الاتنين.", "The relation is linear and not causal: a third factor (funding, deposit policy) can move both."),
      cn: t("الارتباط " + (r === null ? "غير محسوب" : fmt(r, 3)) + "، أي علاقة ضعيفة: عمر المستودع ما بيفسّرش حجمه.",
            "The correlation is " + (r === null ? "not computable" : fmt(r, 3)) + ", a weak relation: a repository's age does not explain its size.")
    };
  }});

ana({ sec: "net",
  t: ["متى انضمت المستودعات للشبكة", "When repositories joined the network"],
  s: ["عدد المستودعات التي تأسست كل سنة، وأعلى سنة.", "How many repositories launched each year, and the peak year."],
  ex: { what: ["بيعد المستودعات حسب سنة التأسيس المكتوبة في القائمة.", "It counts repositories by the launch year stated in the list."],
        ana: ["زي ما تشوف تواريخ افتتاح الفروع: سنة فيها عشر فروع، وسنة فيها فرع واحد.", "Like looking at branch opening dates: one year with ten, another with one."],
        where: ["عمود سنة التأسيس في القائمة الرسمية.", "The launch-year column of the official list."],
        why: ["عشان تعرف إذا كان التوسع مستمر ولا كان موجة وانتهت.", "So you know whether expansion is steady or was a wave that passed."] },
  run: function () {
    var L = launches();
    var best = L.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
    var last5 = L.filter(function (r) { return r[0] >= 2021; }).reduce(function (s, r) { return s + r[1]; }, 0);
    return {
      html: figs([
        [t("أعلى سنة", "Peak year"), String(best[0]), t("سنة", "year"), best[1] + t(" مستودعاً", " repositories")],
        [t("2021–2026", "2021–2026"), fmtN(last5), t("مستودعاً", "repositories"), t("من " + INST.length, "of " + INST.length)],
        [t("2008–2018", "2008–2018"), fmtN(L.filter(function (r) { return r[0] <= 2018; }).reduce(function (s, r) { return s + r[1]; }, 0)), t("مستودعاً", "repositories"), ""]
      ]) + svgBars(L.map(function (r) { return { label: String(r[0]), v: r[1], note: t("تراكمي " + r[2], "cumulative " + r[2]), color: COLORS[0] }; }), { ml: 70, rowH: 22 }),
      f: "count(year) = repositories whose launch year is that year\npeak = " + best[0] + " with " + best[1] + "\n2021-2026 total = " + last5,
      as: t("سنة التأسيس مكتوبة في القائمة، ومش دايماً سنة أول مجموعة بيانات.", "The launch year is as stated in the list, and is not always the year of the first dataset."),
      cn: t("أكبر موجة انضمام كانت في " + best[0] + " (" + best[1] + " مستودعاً)، و" + fmtN(last5) +
            " مستودعاً انضموا من 2021، أي " + pct(last5 / INST.length * 100) + " من الشبكة.",
            "The largest joining wave was " + best[0] + " with " + best[1] + " repositories, and " + fmtN(last5) +
            " joined from 2021, which is " + pct(last5 / INST.length * 100) + " of the network.")
    };
  }});

ana({ sec: "net",
  t: ["أوروبا وأمريكا الشمالية وباقي العالم", "Europe, North America and the rest"],
  s: ["نصيب كل قارة من المستودعات ومن حجم البيانات.", "Each continent's share of repositories and of data volume."],
  ex: { what: ["بيوزع المستودعات والحجم على ست قارات ويقارن الأنصبة.", "It splits repositories and volume across six continents and compares the shares."],
        ana: ["زي ما تقسم ميزانية بيت على أوض: أوضتين فيهم معظم الأثاث، وأربعة فيهم القليل.", "Like splitting a house's furniture across rooms: two rooms hold most of it, four hold little."],
        where: ["عمود القارة في القائمة الرسمية، وأرقام المستودعات من الواجهات.", "The continent column in the official list, and dataset figures from the APIs."],
        why: ["عشان تعرف إن الشبكة مش موزعة بالتساوي، وده بيأثر على مين بيحدد المعايير.", "So you see the network is not evenly spread, which affects who sets the standards."] },
  run: function () {
    var ks = Object.keys(CK);
    var items = ks.sort(function (a, b) { return CK[b].n - CK[a].n; }).map(function (k) {
      return { label: t(contAr(k), k), v: CK[k].n, note: pct(CK[k].ds / TOT * 100) + t(" من الحجم", " of volume"), color: COLORS[0] };
    });
    var eu = CK.Europe.n, na = CK["North America"].n;
    return {
      html: svgBars(items, { ml: 150 }) + figs([
        [t("أوروبا", "Europe"), fmtN(eu), t("مستودعاً", "repositories"), pct(eu / INST.length * 100)],
        [t("أمريكا الشمالية", "North America"), fmtN(na), t("مستودعاً", "repositories"), pct(na / INST.length * 100)],
        [t("بقية العالم", "The rest"), fmtN(INST.length - eu - na), t("مستودعاً", "repositories"), pct((INST.length - eu - na) / INST.length * 100)]
      ]),
      f: "share(Europe) = " + eu + " / " + INST.length + " = " + pct(eu / INST.length * 100) + "\n" +
         "share(North America) = " + na + " / " + INST.length + " = " + pct(na / INST.length * 100),
      as: t("القارة كما في القائمة الرسمية، ومجموع الأنصبة 100% بالتقريب.", "The continent is as stated in the official list, and the shares sum to about 100%."),
      cn: t("أوروبا وحدها " + pct(eu / INST.length * 100) + " من المستودعات وأمريكا الشمالية " + pct(na / INST.length * 100) +
            "، أي أن " + pct((eu + na) / INST.length * 100) + " من الشبكة في قارتين.",
            "Europe alone holds " + pct(eu / INST.length * 100) + " of repositories and North America " + pct(na / INST.length * 100) +
            ", so " + pct((eu + na) / INST.length * 100) + " of the network sits in two continents.")
    };
  }});

ana({ sec: "net",
  t: ["أفريقيا والمنطقة العربية: الحضور الضعيف", "Africa and the Arab region: a thin presence"],
  s: ["المستودعات في أفريقيا وفي الدول العربية، بأسمائها.", "The repositories in Africa and in Arab countries, by name."],
  ex: { what: ["بيستخرج كل مستودع في قارة أفريقيا وكل مستودع في دولة عربية، ويسميه.", "It lists every repository in Africa and every one in an Arab country, by name."],
        ana: ["زي ما تدور على فروع بنك في قارة كاملة وتلاقي فرعين فقط.", "Like looking for a bank's branches across a whole continent and finding only two."],
        where: ["عمود الدولة والقارة في القائمة الرسمية.", "The country and continent columns of the official list."],
        why: ["عشان تعرف حجم الغياب قبل ما تسأل ليه مصر مش موجودة.", "So you know the size of the gap before asking why Egypt is absent."] },
  run: function () {
    var af = INST.filter(function (x) { return x.continent === "Africa"; });
    var arab = INST.filter(function (x) { return ["Egypt", "Saudi Arabia", "Morocco", "Jordan", "Lebanon", "Tunisia", "Algeria", "Kuwait", "Qatar", "United Arab Emirates", "Iraq", "Palestine", "Sudan", "Yemen", "Oman", "Bahrain", "Libya", "Syria"].indexOf(x.country) >= 0; });
    var rows = af.concat(arab).map(function (x) { return [esc(x.name), t(cAr(x.country), x.country), String(x.since), x.ds === null ? "—" : fmtN(x.ds)]; });
    return {
      html: figs([
        [t("مستودعات أفريقيا", "Repositories in Africa"), fmtN(af.length), "", af.map(function (x) { return t(cAr(x.country), x.country); }).join(" · ")],
        [t("مستودعات عربية", "Arab repositories"), fmtN(arab.length), "", arab.map(function (x) { return t(cAr(x.country), x.country); }).join(" · ")],
        [t("مصر", "Egypt"), "0", t("مستودعاً", "repositories"), t("غير موجودة في القائمة", "not in the list")]
      ]) + tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("منذ", "Since"), t("مجموعات", "Datasets")], rows),
      f: "Africa = " + af.length + " repositories of " + INST.length + " (" + pct(af.length / INST.length * 100) + ")\n" +
         "Arab countries = " + arab.length + " (" + pct(arab.length / INST.length * 100) + ")\nEgypt = 0",
      as: t("التصنيف العربي حسب الدولة المكتوبة في القائمة؛ لبنان ممثَّل بمستودعين.", "The Arab grouping uses the country stated in the list; Lebanon accounts for two."),
      cn: t("أفريقيا كلها فيها " + af.length + " مستودعاً، والمنطقة العربية " + arab.length + " كلها في لبنان، ومصر صفر.",
            "All of Africa has " + af.length + " repositories, the Arab region has " + arab.length + ", all in Lebanon, and Egypt has none.")
    };
  }});

ana({ sec: "net",
  t: ["التركز: كام مستودع يمثل نص الحجم", "Concentration: how many repositories make up half the volume"],
  s: ["معامل هيرفندال، وعدد المستودعات اللازمة للوصول إلى نصف المجموع.", "The Herfindahl index, and how many repositories it takes to reach half the total."],
  ex: { what: ["بيحسب معامل تركّز (هيرفندال) على أنصبة المستودعات، ويرتب المستودعات تنازلياً لحد ما يوصل نص المجموع.", "It computes a concentration index (Herfindahl) on repository shares and sorts repositories until half the total is reached."],
        ana: ["زي ما تسأل: كام محل بيمثل نص سوق المدينة؟ لو ثلاثة، السوق مركز.", "Like asking how many shops make up half a city's market: if three, the market is concentrated."],
        where: ["أرقام المستودعات الموثقة في اللقطة.", "The documented repository figures in the snapshot."],
        why: ["عشان تعرف إن أي متوسط للشبكة بيتحكم فيه عدد صغير من المستودعات.", "So you know any network average is governed by a small number of repositories."] },
  run: function () {
    var m = measured().slice().sort(function (a, b) { return b.ds - a.ds; });
    var tot = dsTotal(m), acc = 0, n = 0, h = hhi(m.map(function (x) { return x.ds; }));
    for (var i = 0; i < m.length; i++) { acc += m[i].ds; n++; if (acc >= tot / 2) break; }
    return {
      html: figs([
        [t("معامل هيرفندال", "Herfindahl index"), fmt(h, 4), "", t("من 0 (توزيع كامل) إلى 1 (مستودع واحد)", "0 fully spread to 1 single repository")],
        [t("مستودعات لنصف الحجم", "Repositories for half"), fmtN(n), t("مستودعاً", "repositories"), t("من " + m.length + " مقاسة", "of " + m.length + " measured")],
        [t("نصيبهم", "Their share"), pct(acc / tot * 100), "", ""],
        [t("أكبرهم", "Largest of them"), fmtN(m[0].ds), t("مجموعة", "datasets"), esc(m[0].name)]
      ]),
      f: "HHI = Σ (s_i)² where s_i = datasets_i / total = " + fmt(h, 4) + "\n" +
         "repositories needed for 50% = " + n + " (" + fmtN(acc) + " of " + fmtN(tot) + ")",
      as: t("المعامل محسوب على الأرقام الموثقة، واللي بدون رقم مش داخل في الحساب.", "The index uses documented figures; repositories without a figure are outside the calculation."),
      cn: t(fmtN(n) + " مستودعات فقط تمثل نصف الحجم، ومعامل هيرفندال " + fmt(h, 3) + "، أي تركّز واضح.",
            "Only " + fmtN(n) + " repositories account for half the volume, with a Herfindahl index of " + fmt(h, 3) + ", a clear concentration.")
    };
  }});
