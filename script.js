/* =========================================================
   Church Poster Generator
   Pure HTML / CSS / JavaScript — no frameworks, no server
   ========================================================= */

(function () {
  "use strict";

  // ---------- Canvas & DOM ----------
  const canvas = document.getElementById("posterCanvas");
  const ctx = canvas.getContext("2d");

  const els = {
    churchName: document.getElementById("churchName"),
    eventTitle: document.getElementById("eventTitle"),
    eventDate: document.getElementById("eventDate"),
    eventTime: document.getElementById("eventTime"),
    venue: document.getElementById("venue"),
    speaker: document.getElementById("speaker"),
    bibleVerse: document.getElementById("bibleVerse"),
    inviteText: document.getElementById("inviteText"),
    logoUpload: document.getElementById("logoUpload"),
    logoSize: document.getElementById("logoSize"),
    bgUpload: document.getElementById("bgUpload"),
    bgBlur: document.getElementById("bgBlur"),
    bgBrightness: document.getElementById("bgBrightness"),
    fontFamily: document.getElementById("fontFamily"),
    fontSize: document.getElementById("fontSize"),
    fontColor: document.getElementById("fontColor"),
    fontBold: document.getElementById("fontBold"),
    fontItalic: document.getElementById("fontItalic"),
    fontShadow: document.getElementById("fontShadow"),
    selectedLayerLabel: document.getElementById("selectedLayerLabel"),
    gradientSwatches: document.getElementById("gradientSwatches"),
    templateList: document.getElementById("templateList"),
    templateNameBadge: document.getElementById("templateNameBadge"),
    appLayout: document.getElementById("appLayout"),
  };

  // ---------- Built-in gradients ----------
  const GRADIENTS = [
    { id: "navy-gold", name: "Navy Gold", colors: ["#0B1F3A", "#163836", "#1a2f1f"] },
    { id: "dawn", name: "Dawn Hope", colors: ["#1e3a5f", "#c4784a", "#f2d5a8"] },
    { id: "worship", name: "Deep Worship", colors: ["#0a1628", "#1a2744", "#2c1810"] },
    { id: "christmas", name: "Christmas", colors: ["#0c1a2e", "#1a3a2a", "#3d1f1f"] },
    { id: "easter", name: "Easter Light", colors: ["#3d2e1e", "#c9a86c", "#f7f0e4"] },
    { id: "youth", name: "Youth Energy", colors: ["#0f2744", "#1b4d6e", "#0d7377"] },
    { id: "revival", name: "Revival Fire", colors: ["#1a0a0a", "#4a1810", "#8b3a1a"] },
    { id: "royal", name: "Royal Blue", colors: ["#0a1628", "#122d5a", "#1a3a6e"] },
  ];

  // ---------- Templates ----------
  const TEMPLATES = [
    {
      id: "sunday-worship",
      name: "Sunday Worship",
      description: "Classic weekly service invitation",
      gradient: "navy-gold",
      accent: "#C9A227",
      title: "Sunday Worship",
      invite: "Come, let us worship the Lord together in spirit and in truth.",
      verse: '"Worship the Lord in the beauty of holiness." — Psalm 96:9',
    },
    {
      id: "prayer-meeting",
      name: "Prayer Meeting",
      description: "Quiet midweek prayer gathering",
      gradient: "worship",
      accent: "#8FB8D8",
      title: "Prayer Meeting",
      invite: "Join us as we seek God's face together in prayer.",
      verse: '"Call to me and I will answer you." — Jeremiah 33:3',
    },
    {
      id: "youth-service",
      name: "Youth Service",
      description: "Energetic youth night layout",
      gradient: "youth",
      accent: "#3DB8A8",
      title: "Youth Night",
      invite: "Faith, friends, and fire — all youth are welcome!",
      verse: '"Let no one despise your youth." — 1 Timothy 4:12',
    },
    {
      id: "christmas",
      name: "Christmas",
      description: "Festive Christmas celebration",
      gradient: "christmas",
      accent: "#C9A227",
      title: "Christmas Service",
      invite: "Joy to the world — celebrate the birth of our Savior with us.",
      verse: '"For unto you is born this day a Savior." — Luke 2:11',
    },
    {
      id: "new-year",
      name: "New Year",
      description: "Hopeful watchnight design",
      gradient: "royal",
      accent: "#A8C5E2",
      title: "New Year Service",
      invite: "Step into a new year of grace, hope, and renewed purpose.",
      verse: '"Behold, I am making all things new." — Revelation 21:5',
    },
    {
      id: "easter",
      name: "Easter",
      description: "Resurrection Sunday celebration",
      gradient: "easter",
      accent: "#E8C98A",
      title: "He Is Risen",
      invite: "Celebrate the resurrection of Jesus Christ with joyful worship.",
      verse: '"He is not here, for he has risen." — Matthew 28:6',
    },
    {
      id: "church-anniversary",
      name: "Church Anniversary",
      description: "Formal anniversary celebration",
      gradient: "navy-gold",
      accent: "#C9A227",
      title: "Church Anniversary",
      invite: "Celebrating God's faithfulness through the years. All are welcome!",
      verse: '"Great is Your faithfulness." — Lamentations 3:23',
    },
    {
      id: "revival-meeting",
      name: "Revival Meeting",
      description: "Bold revival invitation",
      gradient: "revival",
      accent: "#E07A3D",
      title: "Revival Meeting",
      invite: "A fresh outpouring awaits — come expecting God to move.",
      verse: '"Will you not revive us again?" — Psalm 85:6',
    },
  ];

  // Sample AI helper content (no API)
  const AI_SAMPLES = [
    {
      invite:
        "You are warmly invited to a special gathering of worship, prayer, and fellowship. Come expectant — God has a word for you.",
      verse: '"The steadfast love of the Lord never ceases; his mercies never come to an end." — Lamentations 3:22-23',
      welcome: "Welcome home. We can't wait to worship with you!",
    },
    {
      invite:
        "Join us for an inspiring service filled with praise, the Word, and the warmth of Christian community.",
      verse: '"Enter his gates with thanksgiving, and his courts with praise!" — Psalm 100:4',
      welcome: "A place of hope, healing, and holy joy awaits you.",
    },
    {
      invite:
        "Come as you are and experience the presence of God. Families and friends are all welcome.",
      verse: '"Come to me, all who labor and are heavy laden, and I will give you rest." — Matthew 11:28',
      welcome: "We're saving a seat for you — see you soon!",
    },
    {
      invite:
        "Be part of a powerful meeting where faith rises and hearts are renewed in Christ.",
      verse: '"But they who wait for the Lord shall renew their strength." — Isaiah 40:31',
      welcome: "Expect miracles. Expect grace. Expect God.",
    },
  ];

  // ---------- Poster state ----------
  const state = {
    templateId: "sunday-worship",
    gradientId: "navy-gold",
    accent: "#C9A227",
    bgImage: null, // HTMLImageElement
    logoImage: null,
    logo: { x: 540, y: 110, size: 96 },
    selectedId: "title",
    layers: {},
  };

  /** Default text layer positions (design size 1080×1350) */
  function defaultLayers() {
    return {
      title: {
        id: "title",
        label: "Event Title",
        key: "eventTitle",
        x: 540,
        y: 280,
        fontFamily: "Playfair Display",
        fontSize: 68,
        color: "#F5E6C8",
        bold: true,
        italic: false,
        shadow: true,
        align: "center",
        maxWidth: 900,
      },
      invite: {
        id: "invite",
        label: "Invitation",
        key: "inviteText",
        x: 540,
        y: 400,
        fontFamily: "Source Sans 3",
        fontSize: 28,
        color: "#C9A227",
        bold: false,
        italic: false,
        shadow: false,
        align: "center",
        maxWidth: 820,
      },
      meta: {
        id: "meta",
        label: "Date / Time / Venue",
        key: "_meta",
        x: 540,
        y: 560,
        fontFamily: "Montserrat",
        fontSize: 30,
        color: "#FFFFFF",
        bold: true,
        italic: false,
        shadow: true,
        align: "center",
        maxWidth: 860,
      },
      speaker: {
        id: "speaker",
        label: "Speaker",
        key: "speaker",
        x: 540,
        y: 720,
        fontFamily: "Source Sans 3",
        fontSize: 26,
        color: "#E8DCC8",
        bold: false,
        italic: false,
        shadow: false,
        align: "center",
        maxWidth: 800,
      },
      verse: {
        id: "verse",
        label: "Bible Verse",
        key: "bibleVerse",
        x: 540,
        y: 980,
        fontFamily: "Cormorant Garamond",
        fontSize: 26,
        color: "#E8DCC8",
        bold: false,
        italic: true,
        shadow: false,
        align: "center",
        maxWidth: 860,
      },
      church: {
        id: "church",
        label: "Church Name",
        key: "churchName",
        x: 540,
        y: 1180,
        fontFamily: "Montserrat",
        fontSize: 26,
        color: "#C9A227",
        bold: true,
        italic: false,
        shadow: false,
        align: "center",
        maxWidth: 900,
      },
    };
  }

  state.layers = defaultLayers();

  // ---------- Helpers ----------
  function getGradient(id) {
    return GRADIENTS.find((g) => g.id === id) || GRADIENTS[0];
  }

  function getTemplate(id) {
    return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
  }

  function layerText(layer) {
    if (layer.key === "_meta") {
      const date = els.eventDate.value.trim();
      const time = els.eventTime.value.trim();
      const venue = els.venue.value.trim();
      return [date, time, venue].filter(Boolean).join("\n");
    }
    const input = els[layer.key];
    return input ? input.value : "";
  }

  function wrapText(context, text, maxWidth) {
    const paragraphs = String(text || "").split("\n");
    const lines = [];
    paragraphs.forEach((para, pIndex) => {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) {
        lines.push("");
        return;
      }
      let line = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = line + " " + words[i];
        if (context.measureText(test).width <= maxWidth) {
          line = test;
        } else {
          lines.push(line);
          line = words[i];
        }
      }
      lines.push(line);
      if (pIndex < paragraphs.length - 1 && lines[lines.length - 1] !== "") {
        // keep paragraph breaks as blank line only when needed
      }
    });
    return lines;
  }

  function fontString(layer) {
    const italic = layer.italic ? "italic " : "";
    const weight = layer.bold ? "700 " : "400 ";
    return italic + weight + layer.fontSize + "px \"" + layer.fontFamily + "\", serif";
  }

  function measureLayer(layer) {
    const text = layerText(layer);
    ctx.save();
    ctx.font = fontString(layer);
    const lines = wrapText(ctx, text, layer.maxWidth);
    const lineHeight = layer.fontSize * 1.25;
    let maxW = 0;
    lines.forEach((line) => {
      maxW = Math.max(maxW, ctx.measureText(line).width);
    });
    ctx.restore();
    return {
      lines,
      width: Math.min(layer.maxWidth, maxW || 10),
      height: Math.max(lineHeight, lines.length * lineHeight),
      lineHeight,
    };
  }

  function layerBounds(layer) {
    const m = measureLayer(layer);
    const left = layer.align === "center" ? layer.x - m.width / 2 : layer.x;
    return {
      x: left,
      y: layer.y,
      width: m.width,
      height: m.height,
      lines: m.lines,
      lineHeight: m.lineHeight,
    };
  }

  function logoBounds() {
    const s = state.logo.size;
    return {
      x: state.logo.x - s / 2,
      y: state.logo.y - s / 2,
      width: s,
      height: s,
    };
  }

  // ---------- Drawing ----------
  function drawBackground() {
    const w = canvas.width;
    const h = canvas.height;
    const blur = Number(els.bgBlur.value) || 0;
    const brightness = (Number(els.bgBrightness.value) || 100) / 100;

    ctx.save();
    ctx.filter = "blur(" + blur + "px) brightness(" + brightness + ")";

    if (state.bgImage) {
      // Cover-fit uploaded image
      const img = state.bgImage;
      const scale = Math.max(w / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      const g = getGradient(state.gradientId);
      const grad = ctx.createLinearGradient(0, 0, w * 0.2, h);
      g.colors.forEach((color, i) => {
        grad.addColorStop(i / (g.colors.length - 1), color);
      });
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();

    // Soft vignette for readability
    const vignette = ctx.createRadialGradient(
      w / 2,
      h / 2,
      Math.min(w, h) * 0.25,
      w / 2,
      h / 2,
      Math.max(w, h) * 0.75
    );
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,0.35)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // Decorative frame
    ctx.save();
    ctx.strokeStyle = state.accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, w - 96, h - 96);
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    ctx.strokeRect(64, 64, w - 128, h - 128);
    ctx.restore();
  }

  function drawLogo() {
    if (!state.logoImage) return;
    const b = logoBounds();
    ctx.save();
    ctx.beginPath();
    // Soft rounded square clip
    const r = 16;
    const x = b.x;
    const y = b.y;
    const w = b.width;
    const h = b.height;
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(state.logoImage, b.x, b.y, b.width, b.height);
    ctx.restore();

    if (state.selectedId === "logo") {
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(b.x - 4, b.y - 4, b.width + 8, b.height + 8);
      ctx.restore();
    }
  }

  function drawLayer(layer) {
    const bounds = layerBounds(layer);
    ctx.save();
    ctx.font = fontString(layer);
    ctx.fillStyle = layer.color;
    ctx.textAlign = layer.align;
    ctx.textBaseline = "top";

    if (layer.shadow) {
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4;
    }

    bounds.lines.forEach((line, i) => {
      ctx.fillText(line, layer.x, layer.y + i * bounds.lineHeight, layer.maxWidth);
    });
    ctx.restore();

    if (state.selectedId === layer.id) {
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(bounds.x - 8, bounds.y - 6, bounds.width + 16, bounds.height + 12);
      ctx.restore();
    }
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();
    drawLogo();
    Object.keys(state.layers).forEach((id) => drawLayer(state.layers[id]));
  }

  // ---------- Selection & drag ----------
  let drag = null;

  function canvasPoint(evt) {
    const rect = canvas.getBoundingClientRect();
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function hitTest(x, y) {
    // Logo first (often on top visually for hit priority when overlapping)
    if (state.logoImage) {
      const b = logoBounds();
      if (x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height) {
        return { type: "logo" };
      }
    }

    // Text layers top-to-bottom by paint order reversed
    const ids = Object.keys(state.layers).reverse();
    for (let i = 0; i < ids.length; i++) {
      const layer = state.layers[ids[i]];
      const b = layerBounds(layer);
      if (x >= b.x - 10 && x <= b.x + b.width + 10 && y >= b.y - 8 && y <= b.y + b.height + 8) {
        return { type: "text", id: layer.id };
      }
    }
    return null;
  }

  function selectLayer(id) {
    state.selectedId = id;
    const layer = state.layers[id];
    if (layer) {
      els.selectedLayerLabel.textContent = "Editing: " + layer.label;
      els.fontFamily.value = layer.fontFamily;
      els.fontSize.value = layer.fontSize;
      els.fontColor.value = normalizeColor(layer.color);
      els.fontBold.checked = !!layer.bold;
      els.fontItalic.checked = !!layer.italic;
      els.fontShadow.checked = !!layer.shadow;
    } else if (id === "logo") {
      els.selectedLayerLabel.textContent = "Editing: Logo";
    } else {
      els.selectedLayerLabel.textContent = "Select a text layer on the poster";
    }
    render();
  }

  function normalizeColor(color) {
    // canvas may use #rgb/#rrggbb; color input needs #rrggbb
    if (/^#[0-9a-fA-F]{6}$/.test(color)) return color;
    if (/^#[0-9a-fA-F]{3}$/.test(color)) {
      return (
        "#" +
        color[1] +
        color[1] +
        color[2] +
        color[2] +
        color[3] +
        color[3]
      );
    }
    return "#f5e6c8";
  }

  function onPointerDown(evt) {
    evt.preventDefault();
    const p = canvasPoint(evt);
    const hit = hitTest(p.x, p.y);
    if (!hit) {
      state.selectedId = null;
      els.selectedLayerLabel.textContent = "Select a text layer on the poster";
      render();
      return;
    }

    if (hit.type === "logo") {
      selectLayer("logo");
      drag = {
        type: "logo",
        offsetX: p.x - state.logo.x,
        offsetY: p.y - state.logo.y,
      };
    } else {
      selectLayer(hit.id);
      const layer = state.layers[hit.id];
      drag = {
        type: "text",
        id: hit.id,
        offsetX: p.x - layer.x,
        offsetY: p.y - layer.y,
      };
    }
  }

  function onPointerMove(evt) {
    if (!drag) return;
    evt.preventDefault();
    const p = canvasPoint(evt);
    if (drag.type === "logo") {
      state.logo.x = clamp(p.x - drag.offsetX, 40, canvas.width - 40);
      state.logo.y = clamp(p.y - drag.offsetY, 40, canvas.height - 40);
    } else {
      const layer = state.layers[drag.id];
      layer.x = clamp(p.x - drag.offsetX, 40, canvas.width - 40);
      layer.y = clamp(p.y - drag.offsetY, 40, canvas.height - 80);
    }
    render();
  }

  function onPointerUp() {
    drag = null;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // ---------- Templates & gradients UI ----------
  function buildGradientSwatches() {
    els.gradientSwatches.innerHTML = "";
    GRADIENTS.forEach((g) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch" + (state.gradientId === g.id ? " active" : "");
      btn.title = g.name;
      btn.style.background =
        "linear-gradient(160deg, " + g.colors.join(", ") + ")";
      btn.addEventListener("click", () => {
        state.gradientId = g.id;
        state.bgImage = null;
        buildGradientSwatches();
        render();
      });
      els.gradientSwatches.appendChild(btn);
    });
  }

  function buildTemplateList() {
    els.templateList.innerHTML = "";
    TEMPLATES.forEach((t) => {
      const g = getGradient(t.gradient);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "template-card" + (state.templateId === t.id ? " active" : "");
      card.innerHTML =
        '<div class="template-preview" style="background:linear-gradient(160deg,' +
        g.colors.join(",") +
        ')">' +
        escapeHtml(t.name) +
        "</div>" +
        '<div class="template-meta"><strong>' +
        escapeHtml(t.name) +
        "</strong><span>" +
        escapeHtml(t.description) +
        "</span></div>";
      card.addEventListener("click", () => applyTemplate(t.id));
      els.templateList.appendChild(card);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyTemplate(id) {
    const t = getTemplate(id);
    state.templateId = t.id;
    state.gradientId = t.gradient;
    state.accent = t.accent;
    state.bgImage = null;

    els.eventTitle.value = t.title;
    els.inviteText.value = t.invite;
    els.bibleVerse.value = t.verse;
    els.templateNameBadge.textContent = t.name;

    // Accent-tint some layers
    state.layers = defaultLayers();
    state.layers.invite.color = t.accent;
    state.layers.church.color = t.accent;
    state.layers.title.color = t.id === "easter" ? "#FFF8E7" : "#F5E6C8";

    buildGradientSwatches();
    buildTemplateList();
    selectLayer("title");
    render();
  }

  // ---------- AI helper (sample data only) ----------
  function generateText() {
    const sample = AI_SAMPLES[Math.floor(Math.random() * AI_SAMPLES.length)];
    const church = els.churchName.value.trim() || "our church";
    const title = els.eventTitle.value.trim() || "this special gathering";

    els.inviteText.value = sample.invite;
    els.bibleVerse.value = sample.verse;

    // Short welcome folded into invite for visibility on poster
    const welcomeLine = sample.welcome.replace(/!$/, "") + " — " + church + ".";
    // Keep invite as invitation; put welcome hint into speaker line if empty-ish
    if (!els.speaker.value.trim()) {
      els.speaker.value = welcomeLine;
    } else {
      // Append welcome gently under invite
      els.inviteText.value = sample.invite + "\n" + sample.welcome;
    }

    // Flash button feedback
    const btn = document.getElementById("btnGenerate");
    const old = btn.textContent;
    btn.textContent = "Text Generated ✓";
    setTimeout(function () {
      btn.textContent = old;
    }, 1200);

    render();
    // Keep title meaningful
    void title;
  }

  // ---------- Export ----------
  function downloadPng() {
    // Temporarily hide selection outline
    const prev = state.selectedId;
    state.selectedId = null;
    render();

    const link = document.createElement("a");
    const name = (els.eventTitle.value || "church-poster")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    link.download = (name || "church-poster") + ".png";
    link.href = canvas.toDataURL("image/png");
    link.click();

    state.selectedId = prev;
    render();
  }

  function printPdf() {
    const prev = state.selectedId;
    state.selectedId = null;
    render();
    // Allow the clean frame to paint before print dialog
    setTimeout(function () {
      window.print();
      state.selectedId = prev;
      render();
    }, 80);
  }

  // ---------- File uploads ----------
  function loadImageFromFile(file, callback) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = function () {
      const img = new Image();
      img.onload = function () {
        callback(img);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // ---------- Wire up controls ----------
  function bindInputs() {
    [
      "churchName",
      "eventTitle",
      "eventDate",
      "eventTime",
      "venue",
      "speaker",
      "bibleVerse",
      "inviteText",
    ].forEach(function (id) {
      els[id].addEventListener("input", render);
    });

    els.logoUpload.addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      loadImageFromFile(file, function (img) {
        state.logoImage = img;
        state.logo.size = Number(els.logoSize.value) || 96;
        selectLayer("logo");
      });
    });

    els.logoSize.addEventListener("input", function () {
      state.logo.size = Number(els.logoSize.value) || 96;
      render();
    });

    document.getElementById("btnClearLogo").addEventListener("click", function () {
      state.logoImage = null;
      els.logoUpload.value = "";
      if (state.selectedId === "logo") selectLayer("title");
      else render();
    });

    els.bgUpload.addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      loadImageFromFile(file, function (img) {
        state.bgImage = img;
        buildGradientSwatches();
        render();
      });
    });

    document.getElementById("btnClearBg").addEventListener("click", function () {
      state.bgImage = null;
      els.bgUpload.value = "";
      buildGradientSwatches();
      render();
    });

    els.bgBlur.addEventListener("input", render);
    els.bgBrightness.addEventListener("input", render);

    function applyStyleToSelected() {
      const layer = state.layers[state.selectedId];
      if (!layer) return;
      layer.fontFamily = els.fontFamily.value;
      layer.fontSize = Number(els.fontSize.value) || 24;
      layer.color = els.fontColor.value;
      layer.bold = els.fontBold.checked;
      layer.italic = els.fontItalic.checked;
      layer.shadow = els.fontShadow.checked;
      render();
    }

    ["fontFamily", "fontSize", "fontColor", "fontBold", "fontItalic", "fontShadow"].forEach(
      function (id) {
        els[id].addEventListener("input", applyStyleToSelected);
        els[id].addEventListener("change", applyStyleToSelected);
      }
    );

    document.getElementById("btnGenerate").addEventListener("click", generateText);
    document.getElementById("btnDownload").addEventListener("click", downloadPng);
    document.getElementById("btnPrint").addEventListener("click", printPdf);
    document.getElementById("btnResetLayout").addEventListener("click", function () {
      const t = getTemplate(state.templateId);
      state.layers = defaultLayers();
      state.layers.invite.color = t.accent;
      state.layers.church.color = t.accent;
      state.logo.x = 540;
      state.logo.y = 110;
      selectLayer("title");
    });

    // Pointer events for drag
    canvas.addEventListener("mousedown", onPointerDown);
    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("mouseup", onPointerUp);
    canvas.addEventListener("touchstart", onPointerDown, { passive: false });
    window.addEventListener("touchmove", onPointerMove, { passive: false });
    window.addEventListener("touchend", onPointerUp);

    // Mobile panel toggle
    const layout = els.appLayout;
    document.getElementById("btnTogglePanels").addEventListener("click", function () {
      if (layout.classList.contains("show-left")) {
        layout.classList.remove("show-left");
        layout.classList.add("show-right");
      } else if (layout.classList.contains("show-right")) {
        layout.classList.remove("show-right");
      } else {
        layout.classList.add("show-left");
      }
    });

    document.querySelectorAll(".close-panel").forEach(function (btn) {
      btn.addEventListener("click", function () {
        layout.classList.remove("show-left", "show-right");
      });
    });
  }

  // Wait for web fonts so first paint looks correct
  function start() {
    bindInputs();
    buildGradientSwatches();
    buildTemplateList();
    applyTemplate("sunday-worship");

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(render);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
