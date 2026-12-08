// כלכלה גמישה: נפח לארוחה לפי הנוהג במחלקה (מ"ל לק"ג ליממה, מחולק במספר הארוחות)
(function () {
  const w = document.getElementById("fl-w"), n = document.getElementById("fl-n"), out = document.getElementById("fl-out");
  const ROWS = [["מינימום לארוחה", 100], ["מקסימום לארוחה", 180], ["השלמה בזונדה (אם נדרש)", 120]];
  function render() {
    const kg = parseFloat(w.value), meals = parseInt(n.value, 10);
    if (!w.value) { out.innerHTML = ""; return; }
    if (!(kg >= 0.4 && kg <= 6)) { out.innerHTML = '<p class="err">המשקל לא סביר (0.4 עד 6 ק"ג). יש לבדוק את ההזנה</p>'; return; }
    if (!meals) { out.innerHTML = ""; return; }
    out.innerHTML = ROWS.map(function (r) {
      return '<div class="card"><b>' + r[0] + '</b><span class="big"><bdi>' + Math.round(kg * r[1] / meals) + '</bdi> מ"ל</span>' +
        '<small class="flsub">' + r[1] + ' מ"ל לק"ג ליממה</small></div>';
    }).join("");
  }
  [w, n].forEach((el) => el.addEventListener("input", render));
})();
