// מחשבון תרופות IV: אמפיצילין וגנטמיצין
// הנוסחאות לפי נוהל המחלקה (כפי שנמסר על ידי קורין). כל המספרים מוצגים בחיתוך לשתי ספרות אחרי הנקודה.
(function (root) {
  const NT = (root.NT = root.NT || {});

  // חיתוך (לא עיגול) לשתי ספרות אחרי הנקודה
  const cut2 = (x) => Math.floor(x * 100 + 1e-6) / 100;

  // משקל בגרמים. מחזיר { kg } או { error }
  function weightKg(grams) {
    if (!(grams > 0)) return { error: "יש להזין משקל בקילוגרמים" };
    if (grams < 100) return { error: "המשקל לא סביר. יש להזין בקילוגרמים, למשל 3.3" };
    if (grams < 400 || grams > 6000) return { error: 'המשקל לא סביר (0.4 עד 6 ק"ג). יש לבדוק את ההזנה' };
    return { kg: grams / 1000 };
  }

  // אמפיצילין וקלפורן: המינון (מ"ג/ק"ג) לפי ההוראה; אם לא הוזן, 50
  const MAX_PER_KG = { amp: 100, cef: 200 }; // מקסימום מ"ג לק"ג, לפי NeoFax כפי שנמסר על ידי קורין
  function antibioticPerKg(perKg, max) {
    if (perKg === undefined || perKg === null || perKg === "") return { v: 50 };
    if (!(perKg > 0)) return { error: 'יש להזין מינון במ"ג לק"ג לפי ההוראה' };
    if (perKg > max) return { error: 'המינון לא סביר. יש להזין במ"ג לק"ג (למשל 50)' };
    return { v: perKg };
  }

  // אמפיצילין: מאריך 1 מ"ל: כופלים ב-5/4. ריכוז 200 מ"ג/מ"ל (1000 מ"ג ב-5 מ"ל)
  NT.ampicillin = function (grams, perKg) {
    const w = weightKg(grams);
    if (w.error) return { error: w.error };
    const pk = antibioticPerKg(perKg, MAX_PER_KG.amp);
    if (pk.error) return { error: pk.error };
    const dose = pk.v * w.kg;
    const withExt = (dose * 5) / 4;
    const draw = cut2(withExt / 200);
    if (draw > 5) return { error: 'המינון גדול מדי: צריך לשאוב יותר מ-5 מ"ל' };
    const saline = cut2(5 - draw);
    return { kg: w.kg, perKg: pk.v, dose: dose, withExt: withExt, draw: draw, saline: saline, give: 4 };
  };

  // קלפורן (צפוטקסים): אותו חישוב כמו אמפיצילין. בקבוקון 1000 מ"ג מומס ב-4 מ"ל מים להזרקה, נפח סופי 4.5 מ"ל
  NT.cefotaxime = function (grams, perKg) {
    const w = weightKg(grams);
    if (w.error) return { error: w.error };
    const pk = antibioticPerKg(perKg, MAX_PER_KG.cef);
    if (pk.error) return { error: pk.error };
    const dose = pk.v * w.kg;
    const withExt = (dose * 5) / 4;
    const draw = cut2((withExt * 4.5) / 1000);
    if (draw > 5) return { error: 'המינון גדול מדי: צריך לשאוב יותר מ-5 מ"ל' };
    const saline = cut2(5 - draw);
    return { kg: w.kg, perKg: pk.v, dose: dose, withExt: withExt, draw: draw, saline: saline, give: 4 };
  };

  // קפאין: אמפולה 25 מ"ג למ"ל. המינון (מ"ג/ק"ג) נקבע לפי ההוראה. מאריך כמו אמפיצילין (×5/4), משלימים ל-5 מ"ל בגלוקוז 5%
  NT.caffeine = function (grams, perKg) {
    const w = weightKg(grams);
    if (w.error) return { error: w.error };
    if (!(perKg > 0)) return { error: 'יש להזין מינון במ"ג לק"ג לפי ההוראה' };
    if (perKg > 50) return { error: 'המינון לא סביר. יש להזין במ"ג לק"ג (למשל 20)' };
    const dose = perKg * w.kg;
    const withExt = (dose * 5) / 4;
    const draw = cut2(withExt / 25);
    if (draw > 5) return { error: 'המינון גדול מדי: צריך לשאוב יותר מ-5 מ"ל' };
    const saline = cut2(5 - draw);
    return { kg: w.kg, perKg: perKg, dose: dose, withExt: withExt, draw: draw, saline: saline, give: 4 };
  };

  // גנטמיצין: מינון לפי שבוע לידה (שורת 0-7 ימים), ריכוז 3 מ"ג/מ"ל מוכן
  NT.gentamicin = function (grams, gaWeeks) {
    const w = weightKg(grams);
    if (w.error) return { error: w.error };
    if (!(gaWeeks >= 22 && gaWeeks <= 44)) return { error: "שבוע הלידה צריך להיות בין 22 ל-44" };
    const perKg = gaWeeks >= 35 ? 4 : gaWeeks >= 30 ? 4.5 : 5;
    const dose = perKg * w.kg;
    const res = { kg: w.kg, perKg: perKg, dose: dose };
    // החלטה לפי כמות המינון: מ-12 מ"ג (4 מ"ל) ומעלה - טהור (PURE) ותוספת 3 מ"ג למאריך
    if (dose < 12) {
      res.mode = "dilute";
      res.withExt = (dose * 5) / 4;
      res.draw = cut2(res.withExt / 3);
      res.saline = cut2(5 - res.draw);
      res.give = 4;
    } else {
      res.mode = "pure";
      res.withExt = dose + 3;
      res.draw = cut2(res.withExt / 3);
      res.give = cut2(dose / 3);
      res.saline = 0;
    }
    return res;
  };
  // מינון עם מאריך שהוזן ידנית לפי הוראה רפואית: מחשבים מחדש שאיבה והשלמה
  NT.applyManual = function (drug, r, we) {
    const o = Object.assign({}, r, { manual: true, withExt: we });
    if (drug === "gen" && we >= 15) {
      o.mode = "pure"; o.dose = we - 3; o.draw = cut2(we / 3); o.give = cut2(o.dose / 3); o.saline = 0;
    } else {
      o.dose = (we * 4) / 5; o.give = 4;
      if (MAX_PER_KG[drug] && o.dose / r.kg > MAX_PER_KG[drug] + 1e-6) return { error: "המינון שהוזן גדול מדי" };
      o.draw = drug === "amp" ? cut2(we / 200) : drug === "cef" ? cut2((we * 4.5) / 1000) : drug === "caf" ? cut2(we / 25) : cut2(we / 3);
      if (drug === "gen") o.mode = "dilute";
      if (o.draw > 5) return { error: 'המינון שהוזן גדול מדי: צריך לשאוב יותר מ-5 מ"ל' };
      o.saline = cut2(5 - o.draw);
    }
    return o;
  };
})(typeof window !== "undefined" ? window : globalThis);
