// הדרכה: איך מתחברים לאפליקציית Micromedex. דפדוף בין כרטיסים (החלקה או חצים)
(function () {
  const box = document.getElementById("mg");
  if (!box) return;
  const track = box.querySelector(".mg-track"), cards = Array.from(track.children);
  const prev = box.querySelector(".mg-prev"), next = box.querySelector(".mg-next"), dots = box.querySelector(".mg-dots");
  let cur = 0;
  cards.forEach(() => dots.appendChild(document.createElement("i")));
  function mark(i) {
    cur = i;
    Array.from(dots.children).forEach((d, k) => d.classList.toggle("on", k === i));
    prev.disabled = i === 0; next.disabled = i === cards.length - 1;
  }
  // ב-RTL הגלילה שלילית
  const go = (i) => { track.scrollTo({ left: -i * track.clientWidth, behavior: "smooth" }); mark(i); };
  prev.addEventListener("click", () => go(cur - 1));
  next.addEventListener("click", () => go(cur + 1));
  track.addEventListener("scroll", () => { if (track.clientWidth) mark(Math.round(Math.abs(track.scrollLeft) / track.clientWidth)); });
  mark(0);
})();
