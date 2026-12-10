(() => {
  "use strict";

  const C = window.CARD || {};
  const $ = (id) => document.getElementById(id);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));

  // ---------- Names ----------
  const toParam = new URLSearchParams(location.search).get("to");
  const recipient = (toParam || C.defaultRecipient || "ti").trim().slice(0, 40);
  $("to-name").textContent = recipient.charAt(0).toUpperCase() + recipient.slice(1);
  // Without a name the greeting is just "Hola:"
  if (toParam) $("dear-name").textContent = recipient;
  else $("dear-name").parentElement.textContent = "Hola:";
  document.querySelectorAll("[data-name]").forEach((el) => (el.textContent = C.name || ""));

  // ---------- Event, stamp, countdown ----------
  const ev = C.event || {};
  const startMs = Date.parse(ev.start);
  const endMs = startMs + (ev.durationHours || 5) * 36e5;
  const start = new Date(startMs);
  const inHonduras = (opts) =>
    new Intl.DateTimeFormat("es-HN", { timeZone: "America/Tegucigalpa", ...opts }).format(start);

  // Every date shown on the page is derived from the birthday and the party start,
  // so changing either in config.js updates all of them.
  const partY = Number(inHonduras({ year: "numeric" }));
  const partM = Number(inHonduras({ month: "numeric" }));
  const partD = Number(inHonduras({ day: "numeric" }));
  const [bdayM, bdayD] = String(C.birthday || "01-01").split("-").map(Number);
  const bdayY = bdayM < partM || (bdayM === partM && bdayD <= partD) ? partY : partY - 1;
  const monthName = (m, style) =>
    new Intl.DateTimeFormat("es", { month: style, timeZone: "UTC" }).format(Date.UTC(2024, m - 1, 15)).replace(".", "");
  const daysLate = Math.round((Date.UTC(partY, partM - 1, partD) - Date.UTC(bdayY, bdayM - 1, bdayD)) / 864e5);
  const partyDateText = `${partD} de ${monthName(partM, "long")}`;
  const bdayDateText = `${bdayD} de ${monthName(bdayM, "long")}`;
  const partyShort = `${partD} ${monthName(partM, "short").toUpperCase()}`;
  const bdayShort = `${bdayD} ${monthName(bdayM, "short").toUpperCase()}`;
  const weekday = inHonduras({ weekday: "long" });
  const clock = inHonduras({ hour: "numeric", minute: "2-digit", hour12: true })
    .replace(/\s+/g, " ").replace(/([ap])\.\s?m\./i, "$1.m.");
  const whenText = `${weekday.charAt(0).toUpperCase() + weekday.slice(1)} ${partyDateText}, ${clock}`;
  const fill = (text) => String(text || "")
    .replace(/\{dias\}/g, daysLate)
    .replace(/\{dia\}/g, partD)
    .replace(/\{fecha\}/g, partyDateText)
    .replace(/\{cumple\}/g, bdayDateText);

  document.title = ev.title || document.title;
  $("hero-title").textContent = ev.title || "";
  $("old-date").textContent = bdayShort;
  $("new-date").textContent = partyShort;
  $("hero-tagline").textContent = fill(ev.tagline);
  $("hero-dates").setAttribute("aria-label", `Era el ${bdayDateText}, se celebra el ${partyDateText}`);
  $("outro-line").textContent = `Hecho con cariño para el ${partyDateText}`;

  $("pm-day").textContent =
    `${inHonduras({ day: "numeric" })} ${inHonduras({ month: "short" }).replace(".", "").toUpperCase()}`;
  $("pm-year").textContent = inHonduras({ year: "numeric" });

  // Age on the stamp: the birthday already passed (or not) by the party date.
  let age = null;
  if (C.birthYear) {
    const [bm, bd] = String(C.birthday || "01-01").split("-").map(Number);
    const y = Number(inHonduras({ year: "numeric" }));
    const m = Number(inHonduras({ month: "numeric" }));
    const d = Number(inHonduras({ day: "numeric" }));
    age = y - C.birthYear - (m < bm || (m === bm && d < bd) ? 1 : 0);
  }
  const stamp = $("stamp");
  stamp.innerHTML = age
    ? `<span class="stamp-number">${age}</span><span class="stamp-unit">años</span>`
    : `<span class="stamp-candle"></span><span class="stamp-unit">Honduras</span>`;

  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    const now = Date.now();
    const left = startMs - now;
    const grid = $("count-grid");
    const msg = $("count-msg");
    if (left > 0) {
      const d = Math.floor(left / 864e5);
      $("cd-d").textContent = d;
      $("cd-h").textContent = pad(Math.floor(left / 36e5) % 24);
      $("cd-m").textContent = pad(Math.floor(left / 6e4) % 60);
      $("cd-s").textContent = pad(Math.floor(left / 1e3) % 60);
      $("cover-count").textContent =
        d > 1 ? `Faltan ${d} días.` : d === 1 ? "Falta un día." : "Faltan unas horas.";
    } else {
      grid.hidden = true;
      msg.hidden = false;
      const over = now > endMs;
      msg.textContent = over ? "Gracias por venir. Estuvo buenísimo." : "¡Es hoy!";
      // Once the party is over there is nothing left to confirm or add to a calendar.
      if (over) {
        $("rsvp").hidden = true;
        $("party-actions").hidden = true;
        $("party-title").textContent = "Ya lo celebramos";
      }
      $("cover-count").textContent = over ? "" : "¡Es hoy!";
    }
  }
  if (!Number.isNaN(startMs)) {
    tick();
    setInterval(tick, 1000);
  }

  // ---------- Letter ----------
  const body = $("letter-body");
  (C.letter || []).forEach((text) => {
    const p = document.createElement("p");
    p.textContent = fill(text);
    body.appendChild(p);
  });
  $("signoff").textContent = fill(C.signoff);

  // ---------- Envelope ----------
  const envelope = $("envelope");
  const inside = $("inside");
  let opening = false;

  async function openEnvelope() {
    if (opening) return;
    opening = true;
    // Start the music inside the tap itself (phones refuse sound that starts later);
    // it stays silent until the letter is out, then fades in.
    if (music && musicOn) music.play().catch(() => {});
    envelope.classList.add("is-flipped");
    await wait(950);
    envelope.classList.add("is-open");
    await wait(550);
    envelope.classList.add("is-out");
    await wait(800);
    inside.hidden = false;
    window.scrollTo(0, 0);
    updateScroll();
    if (music) { musicBtn.hidden = false; syncMusic(); }
    document.body.classList.add("arriving");
    document.body.classList.remove("sealed");
    $("hero").focus({ preventScroll: true });
    setTimeout(() => document.body.classList.remove("arriving"), 3000);
    armHint(reduceMotion ? 300 : 2600);
  }

  function sealEnvelope() {
    window.scrollTo(0, 0);
    document.body.classList.add("sealed");
    envelope.classList.remove("is-flipped", "is-open", "is-out");
    inside.hidden = true;
    clearTimeout(hintTimer);
    nextBtn.classList.remove("is-on");
    if (music) { musicBtn.hidden = true; syncMusic(); }
    opening = false;
    relight();
    envelope.focus();
  }

  envelope.addEventListener("click", openEnvelope);
  $("reseal-btn").addEventListener("click", sealEnvelope);

  // ---------- Photos and videos, in scenes ----------
  const wall = $("photo-wall");
  const loaded = []; // items that actually exist, for the viewer
  const viewer = $("viewer");
  const viewerImg = $("viewer-img");
  const viewerVideo = $("viewer-video");
  const isVideo = (src) => /\.(mp4|webm|m4v)$/i.test(src);
  let current = 0;

  const scenes = C.scenes || (C.photos ? [{ prompt: "", items: C.photos }] : []);

  // Videos only play while they are on screen.
  const videoWatcher = "IntersectionObserver" in window && !reduceMotion
    ? new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) en.target.play().catch(() => {});
          else en.target.pause();
        });
      }, { threshold: 0.25 })
    : null;

  scenes.forEach((scene) => {
    const block = document.createElement("div");
    block.className = "scene";
    if (scene.prompt) {
      const p = document.createElement("p");
      p.className = "scene-prompt";
      p.setAttribute("data-reveal", "");
      p.textContent = scene.prompt;
      block.appendChild(p);
    }
    const row = document.createElement("div");
    row.className = "scene-row" + ((scene.items || []).length === 1 ? " is-single" : "");

    (scene.items || []).forEach((item) => {
      const print = document.createElement("button");
      print.type = "button";
      print.className = "print";
      const caption = document.createElement("span");
      caption.className = "print-caption";
      caption.textContent = item.caption || "";

      const ready = () => {
        if (loaded.includes(item)) return;
        loaded.push(item);
        queueScroll();
        print.addEventListener("click", () => showPhoto(loaded.indexOf(item)));
      };
      const missing = (el) => {
        print.classList.add("is-missing");
        print.disabled = true;
        const note = document.createElement("span");
        note.className = "print-missing";
        note.textContent = `Poné el archivo en ${item.src}`;
        el.replaceWith(note);
      };

      let media;
      if (isVideo(item.src)) {
        media = document.createElement("video");
        media.muted = true;
        media.loop = true;
        media.playsInline = true;
        media.setAttribute("playsinline", "");
        media.preload = "metadata";
        if (item.poster) media.poster = item.poster;
        if (reduceMotion) media.controls = true;
        media.setAttribute("aria-label", item.caption || scene.prompt || "Video");
        media.addEventListener("loadedmetadata", ready);
        media.addEventListener("error", () => missing(media));
        media.src = item.src;
        if (videoWatcher) videoWatcher.observe(media);
      } else {
        media = new Image();
        media.alt = item.caption || scene.prompt || "Foto";
        media.loading = "lazy";
        media.addEventListener("load", ready);
        media.addEventListener("error", () => missing(media));
        media.src = item.src;
      }
      print.append(media, caption);
      row.appendChild(print);
    });
    block.appendChild(row);
    wall.appendChild(block);
  });
  if (!scenes.length) wall.closest("section").hidden = true;

  function showPhoto(i) {
    if (!loaded.length) return;
    current = (i + loaded.length) % loaded.length;
    const item = loaded[current];
    const video = isVideo(item.src);
    viewerImg.hidden = video;
    viewerVideo.hidden = !video;
    viewerVideo.pause();
    if (video) {
      viewerVideo.src = item.src;
      viewerVideo.play().catch(() => {});
    } else {
      viewerImg.src = item.src;
      viewerImg.alt = item.caption || "Foto";
    }
    $("viewer-caption").textContent = item.caption || "";
    const many = loaded.length > 1;
    $("viewer-prev").hidden = $("viewer-next").hidden = !many;
    if (!viewer.open) viewer.showModal();
    syncNext();
  }
  $("viewer-prev").addEventListener("click", () => showPhoto(current - 1));
  $("viewer-next").addEventListener("click", () => showPhoto(current + 1));
  $("viewer-close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", () => viewerVideo.pause());
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") showPhoto(current - 1);
    if (e.key === "ArrowRight") showPhoto(current + 1);
  });

  // ---------- Scroll-driven entrances ----------
  // Each element gets --p from 0 (just below the screen) to 1 (settled),
  // tied to scroll position so it scrubs back and forth with the page.
  // The value eases toward its target each frame instead of jumping, so a hard
  // flick of the wheel still plays as a smooth entrance.
  const scrubbed = [...document.querySelectorAll("[data-reveal], .print")].map((el) => ({ el, cur: 0, shown: -1 }));
  const SETTLE_MS = 170; // higher = slower, softer catch-up
  let scrollQueued = false;
  let scrollRaf = 0, scrollTimer = 0, lastTick = 0;
  function updateScroll(snap) {
    scrollQueued = false;
    cancelAnimationFrame(scrollRaf);
    clearTimeout(scrollTimer);
    if (reduceMotion || inside.hidden) return;
    const now = performance.now();
    const dt = Math.min(64, lastTick ? now - lastTick : 16); // time-based, so 60 Hz and 120 Hz screens match
    lastTick = now;
    const EASE = 1 - Math.exp(-dt / SETTLE_MS);
    const vh = innerHeight;
    let moving = false;
    for (const s of scrubbed) {
      const top = s.el.getBoundingClientRect().top;
      const span = s.el.classList.contains("print") ? 0.6 : 0.42; // photos take longer to settle
      const raw = Math.min(1, Math.max(0, (vh * 0.98 - top) / (vh * span)));
      const target = 1 - Math.pow(1 - raw, 3);
      if (snap === true) s.cur = target;
      else {
        const diff = target - s.cur;
        if (Math.abs(diff) > 0.002) { s.cur += diff * EASE; moving = true; }
        else s.cur = target;
      }
      const out = s.cur.toFixed(3);
      if (out !== s.shown) { s.shown = out; s.el.style.setProperty("--p", out); }
    }
    if (moving) queueScroll();
    else lastTick = 0;
  }
  const queueScroll = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    scrollRaf = requestAnimationFrame(() => updateScroll());
    scrollTimer = setTimeout(() => updateScroll(), 80); // in case frames are being throttled
  };
  addEventListener("scroll", queueScroll, { passive: true });
  addEventListener("resize", queueScroll);
  addEventListener("load", queueScroll);

  // ---------- "Keep going" button ----------
  // Stays at the bottom while there is more page below. A tap scrolls to the next
  // part (countdown, letter, each photo scene, candles, details, RSVP).
  const nextBtn = $("next-btn");
  const stops = () => [...document.querySelectorAll(".countdown, #letter, .scene, .cake, #party, #rsvp")]
    .filter((el) => !el.hidden && el.offsetParent !== null);
  const pageY = (el) => { // position in the page, ignoring the entrance offset
    let y = 0;
    for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
    return y;
  };
  function nextStop() {
    const from = scrollY + 60;
    for (const el of stops()) {
      const y = pageY(el) - 28;
      if (y > from) return y;
    }
    return null;
  }
  function syncNext() {
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 80;
    const show = !inside.hidden && !viewer.open && !atEnd && nextStop() !== null;
    nextBtn.classList.toggle("is-on", show);
    $("next-label").textContent = scrollY < 40 ? "Tocá aquí para seguir" : "Seguir";
  }
  let hintTimer = 0;
  function armHint(delay) {
    clearTimeout(hintTimer);
    nextBtn.classList.remove("is-on");
    hintTimer = setTimeout(syncNext, delay);
  }
  nextBtn.addEventListener("click", () => {
    const y = nextStop();
    if (y !== null) scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
  });
  // While the page is moving the button gets out of the way; it comes back
  // once the person has been still for a moment and there is more below.
  const IDLE_MS = 2200;
  addEventListener("scroll", () => {
    nextBtn.classList.remove("is-on");
    clearTimeout(hintTimer);
    hintTimer = setTimeout(syncNext, IDLE_MS);
  }, { passive: true });
  addEventListener("resize", syncNext);
  viewer.addEventListener("close", syncNext);

  // ---------- Music ----------
  // Starts on the tap that opens the envelope (browsers only allow sound after a tap).
  const musicBtn = $("music-btn");
  let music = null, musicOn = true, fadeTimer = 0;
  if (C.music && C.music.src) {
    music = new Audio(C.music.src);
    music.loop = true;
    music.preload = "auto";
    music.volume = 0;
  }
  const musicTarget = () => Math.min(1, Math.max(0, (C.music && C.music.volume) || 0.8));
  function fadeMusic(to, then) {
    clearInterval(fadeTimer);
    fadeTimer = setInterval(() => {
      const v = music.volume + Math.sign(to - music.volume) * 0.03;
      if (Math.abs(to - v) < 0.035) { music.volume = to; clearInterval(fadeTimer); if (then) then(); }
      else music.volume = Math.min(1, Math.max(0, v));
    }, 60);
  }
  function syncMusic() {
    if (!music) return;
    musicBtn.setAttribute("aria-pressed", String(musicOn));
    $("music-label").textContent = musicOn ? "Quitar música" : "Poner música";
    const shouldPlay = musicOn && !inside.hidden && !document.hidden;
    if (shouldPlay) {
      music.play().then(() => fadeMusic(musicTarget())).catch(() => {
        // The browser refused (no tap yet): show the button as off so a tap starts it.
        musicOn = false;
        musicBtn.setAttribute("aria-pressed", "false");
        $("music-label").textContent = "Poner música";
      });
    } else if (!music.paused) {
      fadeMusic(0, () => music.pause());
    }
  }
  if (music) {
    musicBtn.addEventListener("click", () => { musicOn = !musicOn; syncMusic(); });
    document.addEventListener("visibilitychange", syncMusic);
  }

  // ---------- Candles ----------
  const candleRow = $("candles");
  const count = Math.max(1, Math.min(age || C.candles || 5, 60));
  const candles = [];
  for (let i = 0; i < count; i++) {
    const c = document.createElement("button");
    c.type = "button";
    c.className = "candle";
    c.setAttribute("aria-label", `Vela ${i + 1} de ${count}, encendida`);
    c.innerHTML = `<span class="flame"></span><span class="smoke"></span>`;
    c.addEventListener("click", () => blowOut(c));
    candleRow.appendChild(c);
    candles.push(c);
  }

  const lit = () => candles.filter((c) => !c.classList.contains("is-out"));

  function blowOut(candle) {
    if (!candle || candle.classList.contains("is-out")) return;
    candle.classList.add("is-out");
    candle.setAttribute("aria-label", candle.getAttribute("aria-label").replace("encendida", "apagada"));
    if (!lit().length) allOut();
  }

  function allOut() {
    stopMic();
    $("wish").textContent = C.wish || "";
    $("mic-btn").hidden = true;
    $("relight-btn").hidden = false;
    confetti();
  }

  function relight() {
    stopMic();
    candles.forEach((c, i) => {
      c.classList.remove("is-out");
      c.setAttribute("aria-label", `Vela ${i + 1} de ${count}, encendida`);
    });
    $("wish").textContent = "";
    $("mic-btn").hidden = false;
    $("mic-btn").textContent = "Soplar con el micrófono";
    $("relight-btn").hidden = true;
  }
  $("relight-btn").addEventListener("click", relight);

  // Microphone: loud low-frequency noise (a blow) puts candles out one by one.
  let mic = null;
  async function startMic() {
    const btn = $("mic-btn");
    if (mic) return stopMic();
    if (!navigator.mediaDevices?.getUserMedia) {
      $("cake-help").textContent = "Este navegador no puede usar el micrófono aquí. Tocá las velas para apagarlas.";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      let last = 0;
      mic = { stream, ctx, raf: 0 };
      btn.textContent = "Escuchando. ¡Soplá!";
      const tick = (t) => {
        if (!mic) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 1; i < 24; i++) sum += data[i];
        if (sum / 23 > 135 && t - last > 180) {
          last = t;
          const left = lit();
          blowOut(left[Math.floor(Math.random() * left.length)]);
        }
        if (mic) mic.raf = requestAnimationFrame(tick);
      };
      mic.raf = requestAnimationFrame(tick);
    } catch {
      $("cake-help").textContent = "Sin acceso al micrófono. Tocá cada vela para apagarla.";
    }
  }
  function stopMic() {
    if (!mic) return;
    cancelAnimationFrame(mic.raf);
    mic.stream.getTracks().forEach((t) => t.stop());
    mic.ctx.close();
    mic = null;
    $("mic-btn").textContent = "Soplar con el micrófono";
  }
  $("mic-btn").addEventListener("click", startMic);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopMic(); });

  // ---------- Confetti ----------
  function confetti() {
    if (reduceMotion) return;
    const canvas = $("confetti");
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = (canvas.width = innerWidth * dpr);
    const H = (canvas.height = innerHeight * dpr);
    const colors = ["#CDA85A", "#E8CF8E", "#FBFAF6", "#94742C", "#FFFFFF"];
    const bits = Array.from({ length: 150 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.3,
      y: H * 0.55,
      vx: (Math.random() - 0.5) * 22 * dpr,
      vy: -(8 + Math.random() * 20) * dpr,
      w: (6 + Math.random() * 8) * dpr,
      h: (3 + Math.random() * 5) * dpr,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      color: colors[(Math.random() * colors.length) | 0],
    }));
    const start = performance.now();
    (function frame(now) {
      ctx.clearRect(0, 0, W, H);
      const done = now - start > 4500;
      for (const b of bits) {
        b.vy += 0.45 * dpr;
        b.vx *= 0.99;
        b.x += b.vx;
        b.y += b.vy;
        b.r += b.vr;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.r);
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      }
      if (!done) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, W, H);
    })(start);
  }

  // ---------- Details: calendar and map ----------
  $("party-when").textContent = ev.when || whenText;
  $("party-where").textContent = ev.where || "";
  const hasAddress = Boolean((ev.address || "").trim());
  if (hasAddress) {
    $("party-address").textContent = ev.address;
    $("party-address").hidden = false;
    const map = $("map-btn");
    map.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ev.address);
    map.hidden = false;
  }

  const stampUTC = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const place = hasAddress ? `${ev.where}, ${ev.address}` : ev.where || "";
  const calDetails = fill(ev.tagline);

  $("gcal-btn").href =
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(ev.title || "")}` +
    `&dates=${stampUTC(startMs)}/${stampUTC(endMs)}` +
    `&location=${encodeURIComponent(place)}` +
    `&details=${encodeURIComponent(calDetails)}`;

  $("ics-btn").addEventListener("click", () => {
    const esc = (t) => String(t).replace(/([,;\\])/g, "\\$1");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//website-birthday//ES", "BEGIN:VEVENT",
      `UID:${stampUTC(startMs)}@website-birthday`,
      `DTSTAMP:${stampUTC(Date.now())}`,
      `DTSTART:${stampUTC(startMs)}`,
      `DTEND:${stampUTC(endMs)}`,
      `SUMMARY:${esc(ev.title || "")}`,
      `LOCATION:${esc(place)}`,
      `DESCRIPTION:${esc(calDetails)}`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "otos-birthday.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // ---------- RSVP ----------
  const form = $("rsvp-form");
  if (toParam) form.elements.name.value = recipient;
  if (ev.rsvpDeadline) {
    $("rsvp-deadline").textContent = `Confirmá antes del ${ev.rsvpDeadline}.`;
    $("rsvp-deadline").hidden = false;
  }
  const syncGuests = () => { $("guests-field").hidden = form.elements.going.value !== "si"; };
  form.addEventListener("change", syncGuests);
  syncGuests();

  // "No puedo" can't be chosen: it runs away from the pointer, finger and keyboard.
  const noOption = $("no-option");
  const noInput = noOption.querySelector("input");
  const noLines = [
    "", "Casi.", "Ese botón no funciona muy bien.", "Seguí intentando.",
    "No se va a dejar.", "Mejor apretá \"Voy\".",
  ];
  let fleeX = 0, fleeY = 0, dodges = 0;
  function flee(e) {
    if (e && e.cancelable) e.preventDefault();
    // Measure the button where it sits without any offset (it may be mid-flight).
    const prev = noOption.style.transform;
    noOption.style.transition = "none";
    noOption.style.transform = "none";
    const r = noOption.getBoundingClientRect();
    const area = form.getBoundingClientRect();
    noOption.style.transform = prev;
    void noOption.offsetWidth;
    noOption.style.transition = "";

    // Stay inside the screen's side margins and inside the form, top to bottom.
    const margin = 16;
    const vw = document.documentElement.clientWidth;
    const loX = Math.max(margin, area.left);
    const hiX = Math.max(loX, Math.min(vw - margin, area.right) - r.width);
    let loY = Math.max(margin, area.top);
    let hiY = Math.min(innerHeight - margin, area.bottom) - r.height;
    if (hiY < loY) { loY = area.top; hiY = Math.max(loY, area.bottom - r.height); }
    const minX = loX - r.left, maxX = hiX - r.left;
    const minY = loY - r.top, maxY = hiY - r.top;
    let x = fleeX, y = fleeY;
    for (let i = 0; i < 30 && Math.hypot(x - fleeX, y - fleeY) < 90; i++) {
      x = minX + Math.random() * (maxX - minX);
      y = minY + Math.random() * (maxY - minY);
    }
    fleeX = x;
    fleeY = y;
    noOption.style.transform = `translate(${x}px, ${y}px)`;
    dodges++;
    $("no-msg").textContent = noLines[Math.min(dodges, noLines.length - 1)];
  }
  ["pointerenter", "pointerdown", "touchstart", "click"].forEach((type) =>
    noOption.addEventListener(type, flee, { passive: false }));
  noInput.addEventListener("focus", () => { flee(); form.elements.going[0].focus(); });
  form.addEventListener("change", () => {
    if (form.elements.going.value !== "si") { form.elements.going[0].checked = true; flee(); syncGuests(); }
  });

  // Tapping "Voy" shakes the send button to point at the next step.
  const sendBtn = $("send-btn");
  $("yes-option").addEventListener("click", () => {
    sendBtn.classList.remove("is-shaking");
    void sendBtn.offsetWidth; // restart the animation
    sendBtn.classList.add("is-shaking");
  });
  sendBtn.addEventListener("animationend", () => sendBtn.classList.remove("is-shaking"));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const going = form.elements.going.value === "si";
    const n = Math.max(1, Number(form.elements.guests.value) || 1);
    const text = going
      ? `Hola ${C.name}, soy ${name}. Confirmo que voy a tu cumple el ${partyDateText}. ` +
        (n === 1 ? "Voy solo yo." : `Vamos ${n} personas.`)
      : `Hola ${C.name}, soy ${name}. No voy a poder ir a tu cumple el ${partD}. ¡Feliz cumpleaños atrasado!`;
    window.open(`https://wa.me/${ev.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  });

  // Test hook: ?open skips the envelope.
  if (new URLSearchParams(location.search).has("open")) {
    envelope.classList.add("is-flipped", "is-open", "is-out");
    inside.hidden = false;
    document.body.classList.remove("sealed");
    opening = true;
    updateScroll();
    if (music) { musicBtn.hidden = false; syncMusic(); }
    armHint(300);
  }
})();
