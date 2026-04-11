(function () {
  const steps = Array.from(document.querySelectorAll(".step"));
  const dots = Array.from(document.querySelectorAll(".progress__dot"));
  const btnNo = document.getElementById("btn-no");
  const yesnoZone = document.getElementById("yesno-zone");
  const btnYes = document.getElementById("btn-yes");
  const finaleBubbles = document.getElementById("finale-bubbles");

  const YESNO_INDEX = 0;
  const PLACE_INDEX = 1;
  const WHEN_INDEX = 2;
  const FINALE_INDEX = 3;

  function setStep(index) {
    steps.forEach((el, i) => {
      const active = i === index;
      el.classList.toggle("is-visible", active);
      el.hidden = !active;
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === index);
      dot.classList.toggle("is-done", i < index);
    });
    if (index === YESNO_INDEX) {
      requestAnimationFrame(() => placeNoButton(true));
    }
    if (index === FINALE_INDEX) {
      populateFinale();
    }
  }

  function currentStepIndex() {
    return steps.findIndex((s) => s.classList.contains("is-visible"));
  }

  function getCheckedLabel(name) {
    const el = document.querySelector(`input[name="${CSS.escape(name)}"]:checked`);
    if (!el) return "";
    const fromData = el.getAttribute("data-label");
    if (fromData) return fromData.trim();
    const face = el.closest("label")?.querySelector(".option__text");
    return face ? face.textContent.trim() : "";
  }

  function populateFinale() {
    if (!finaleBubbles) return;
    const place = getCheckedLabel("place");
    const when = getCheckedLabel("when");
    finaleBubbles.innerHTML = "";
    const items = [
      { text: "Yes" },
      ...(place ? [{ text: place }] : []),
      ...(when ? [{ text: when }] : []),
    ];
    items.forEach(({ text }) => {
      const li = document.createElement("li");
      li.className = "bubble";
      li.textContent = text;
      finaleBubbles.appendChild(li);
    });
  }

  function goNext() {
    const i = currentStepIndex();
    if (i < 0 || i >= steps.length - 1) return;
    const step = steps[i];
    const inputs = step.querySelectorAll("input[type='radio'][required], input[type='radio']");
    const names = new Set();
    inputs.forEach((inp) => names.add(inp.name));
    for (const name of names) {
      const group = step.querySelectorAll(`input[name="${CSS.escape(name)}"]`);
      const checked = Array.from(group).some((r) => r.checked);
      if (group.length && group[0].required && !checked) {
        group[0].focus();
        return;
      }
    }
    setStep(i + 1);
  }

  function goBack() {
    const i = currentStepIndex();
    if (i <= YESNO_INDEX) return;
    setStep(i - 1);
  }

  document.querySelectorAll("[data-next]").forEach((btn) => {
    btn.addEventListener("click", goNext);
  });
  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", goBack);
  });

  /**
   * @param {boolean} centered - true: start below Yes, vertically (and horizontally) centered; false: random dodge
   */
  function placeNoButton(centered) {
    if (!btnNo || !yesnoZone || !btnYes) return;
    const zw = yesnoZone.clientWidth;
    const zh = yesnoZone.clientHeight;
    const bw = btnNo.offsetWidth || 1;
    const bh = btnNo.offsetHeight || 1;
    const pad = 10;
    const gapBelowYes = 10;
    const maxTop = Math.max(pad, zh - bh - pad);
    let regionTop = btnYes.offsetTop + btnYes.offsetHeight + gapBelowYes;
    regionTop = Math.max(pad, Math.min(regionTop, maxTop));
    let top;
    let left;
    const maxLeft = Math.max(pad, zw - bw - pad);
    const vSpan = Math.max(0, maxTop - regionTop);

    if (centered) {
      top = regionTop + vSpan / 2;
      left = Math.max(pad, Math.min((zw - bw) / 2, maxLeft));
    } else {
      top = vSpan <= 0 ? regionTop : regionTop + Math.random() * vSpan;
      const hSpan = Math.max(0, maxLeft - pad);
      left = hSpan <= 0 ? pad : pad + Math.random() * hSpan;
    }

    btnNo.style.left = `${left}px`;
    btnNo.style.top = `${top}px`;
  }

  function dodgeNo() {
    placeNoButton(false);
  }

  if (btnNo) {
    btnNo.addEventListener("mouseenter", dodgeNo);
    btnNo.addEventListener("focus", (e) => {
      e.preventDefault();
      btnNo.blur();
      dodgeNo();
    });
    btnNo.addEventListener("click", (e) => {
      e.preventDefault();
      dodgeNo();
    });
    btnNo.addEventListener(
      "touchstart",
      (e) => {
        e.preventDefault();
        dodgeNo();
      },
      { passive: false }
    );
  }

  let zonePointerId = null;
  if (yesnoZone && btnNo) {
    yesnoZone.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") {
        const b = btnNo.getBoundingClientRect();
        const margin = 28;
        const near =
          e.clientX >= b.left - margin &&
          e.clientX <= b.right + margin &&
          e.clientY >= b.top - margin &&
          e.clientY <= b.bottom + margin;
        if (near) dodgeNo();
      }
    });
    yesnoZone.addEventListener("pointerdown", (e) => {
      if (e.target === btnNo || btnNo.contains(e.target)) return;
      if (e.pointerType === "touch") zonePointerId = e.pointerId;
    });
    yesnoZone.addEventListener("pointermove", (e) => {
      if (e.pointerId !== zonePointerId) return;
      const b = btnNo.getBoundingClientRect();
      const margin = 36;
      const near =
        e.clientX >= b.left - margin &&
        e.clientX <= b.right + margin &&
        e.clientY >= b.top - margin &&
        e.clientY <= b.bottom + margin;
      if (near) dodgeNo();
    });
    yesnoZone.addEventListener("pointerup", (e) => {
      if (e.pointerId === zonePointerId) zonePointerId = null;
    });
    yesnoZone.addEventListener("pointercancel", (e) => {
      if (e.pointerId === zonePointerId) zonePointerId = null;
    });
  }

  if (btnYes) {
    btnYes.addEventListener("click", () => {
      setStep(PLACE_INDEX);
    });
  }

  window.addEventListener("resize", () => {
    if (currentStepIndex() === YESNO_INDEX) placeNoButton(true);
  });

  if (steps[YESNO_INDEX]?.classList.contains("is-visible")) {
    requestAnimationFrame(() => placeNoButton(true));
  }
})();
