/* ===== Tanzfiguren – Script ===== */
(function () {
  "use strict";

  var content = document.getElementById("content");
  var searchInput = document.getElementById("search");
  var statsEl = document.getElementById("stats");
  var themeToggle = document.getElementById("themeToggle");
  var toggleIcon = document.getElementById("toggleIcon");
  var toggleLabel = document.getElementById("toggleLabel");
  var titleEmoji = document.querySelector(".title-emoji");
  var snowEl = document.getElementById("snow");

  var YT_WATCH = "https://www.youtube.com/watch?v=";
  var YT_SEARCH = "https://www.youtube.com/results?search_query=";

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function norm(s) {
    return String(s).toLowerCase()
      .replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "s")
      .replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  }

  // Sauberer Suchbegriff für Figuren ohne eigenes Kanalvideo
  function searchTerm(dance, fig) {
    return (dance + " " + fig).replace(/[\/&°'‘’]/g, " ").replace(/\s+/g, " ").trim();
  }

  // ---- Render ----
  var danceCards = []; // { el, name, chips:[{el, text}] }
  var totalFigures = 0, totalVideos = 0;

  function build() {
    var html = [];
    DANCES.forEach(function (dance, di) {
      var name = dance[0], slug = dance[1], figures = dance[2];
      var chipsHtml = [];
      figures.forEach(function (f, fi) {
        var figName = f[0], vid = f[1], ext = f[2];
        totalFigures++;
        var href, cls, ico, label;
        if (vid) {
          totalVideos++;
          href = YT_WATCH + encodeURIComponent(vid);
          if (ext) {
            cls = "fig-ext";
            ico = "🎬";
            label = "Externes Video (nicht vom Kanal)";
          } else {
            cls = "fig-video";
            ico = "▶";
            label = "Video ansehen";
          }
        } else {
          href = YT_SEARCH + encodeURIComponent(searchTerm(name, figName));
          cls = "fig-search";
          ico = "🔍";
          label = "Auf YouTube suchen";
        }
        chipsHtml.push(
          '<a class="fig ' + cls + '" href="' + href + '" target="_blank" rel="noopener" ' +
          'data-fig="' + esc(norm(figName)) + '" data-dance="' + esc(norm(name)) + '" ' +
          'title="' + esc(label) + '"><span class="fig-ico">' + ico + "</span>" +
          "<span>" + esc(figName) + "</span></a>"
        );
      });
      html.push(
        '<section class="dance-card" id="' + esc(slug) + '" data-dance="' + esc(norm(name)) + '">' +
          '<div class="dance-head"><h2>' + esc(name) + "</h2>" +
          '<span class="dance-count">' + figures.length + " Figuren</span></div>" +
          '<div class="figures">' + chipsHtml.join("") + "</div>" +
        "</section>"
      );
    });
    // Karten in einen losgelösten Container bauen (Layout übernimmt layoutMasonry)
    var tmp = document.createElement("div");
    tmp.innerHTML = html.join("");
    Array.prototype.forEach.call(tmp.querySelectorAll(".dance-card"), function (card) {
      var chips = Array.prototype.map.call(card.querySelectorAll(".fig"), function (c) {
        return { el: c, text: c.getAttribute("data-fig") + " " + c.getAttribute("data-dance") };
      });
      danceCards.push({ el: card, chips: chips });
    });

    statsEl.textContent = DANCES.length + " Tänze · " + totalFigures + " Figuren · " +
      totalVideos + " mit Video";

    layoutMasonry();
  }

  // ---- Masonry-Layout (JS): Spalten explizit über die volle Breite ----
  var COL_GAP = 12, CARD_GAP = 8, MIN_COL = 250;

  function layoutMasonry() {
    var q = norm(searchInput.value);
    var visible = [];
    danceCards.forEach(function (card) {
      var cardVisible = false;
      card.chips.forEach(function (chip) {
        var match = !q || chip.text.indexOf(q) !== -1;
        chip.el.classList.toggle("hidden", !match);
        if (match) cardVisible = true;
      });
      if (cardVisible) visible.push(card.el);
    });

    content.innerHTML = "";

    if (visible.length === 0) {
      var nr = document.createElement("div");
      nr.className = "no-results";
      nr.textContent = "Keine Figur gefunden für „" + searchInput.value + "“.";
      content.appendChild(nr);
      return;
    }

    var cs = getComputedStyle(content);
    var avail = content.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var colCount = Math.max(1, Math.floor((avail + COL_GAP) / (MIN_COL + COL_GAP)));

    var cols = [], heights = [];
    for (var i = 0; i < colCount; i++) {
      var col = document.createElement("div");
      col.className = "masonry-col";
      content.appendChild(col);
      cols.push(col);
      heights.push(0);
    }

    visible.forEach(function (cardEl) {
      var minH = Math.min.apply(null, heights);
      var idx = heights.indexOf(minH);
      cols[idx].appendChild(cardEl);
      heights[idx] += cardEl.offsetHeight + CARD_GAP;
    });
  }

  // ---- Search / filter ----
  function applyFilter() {
    layoutMasonry();
  }

  searchInput.addEventListener("input", applyFilter);

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layoutMasonry, 150);
  });

  // ---- Tanz-Navigation ----
  function buildNav() {
    var nav = document.getElementById("danceNav");
    if (!nav) return;
    var html = DANCES.map(function (d) {
      return '<a class="nav-chip" href="#' + esc(d[1]) + '">' + esc(d[0]) + "</a>";
    }).join("");
    nav.innerHTML = html;
  }

  // ---- Schnee ----
  var FLAKE_CHARS = ["❄", "❅", "❆", "✻", "•"];
  function makeSnow() {
    snowEl.innerHTML = "";
    var n = 45;
    for (var i = 0; i < n; i++) {
      var f = document.createElement("span");
      f.className = "flake";
      f.textContent = FLAKE_CHARS[Math.floor(Math.random() * FLAKE_CHARS.length)];
      f.style.left = (Math.random() * 100) + "vw";
      f.style.fontSize = (8 + Math.random() * 16) + "px";
      f.style.opacity = (0.4 + Math.random() * 0.6).toFixed(2);
      f.style.animationDuration = (6 + Math.random() * 10) + "s";
      f.style.animationDelay = (-Math.random() * 12) + "s";
      snowEl.appendChild(f);
    }
  }
  function clearSnow() { snowEl.innerHTML = ""; }

  // ---- Theme ----
  function setTheme(christmas, save) {
    document.body.classList.toggle("christmas", christmas);
    themeToggle.setAttribute("aria-pressed", christmas ? "true" : "false");
    toggleIcon.textContent = christmas ? "☃️" : "🎄";
    toggleLabel.textContent = christmas ? "Winter" : "Weihnachten";
    if (titleEmoji) titleEmoji.textContent = christmas ? "🎅" : "💃";
    if (christmas) makeSnow(); else clearSnow();
    if (save) {
      try { localStorage.setItem("tanzfiguren-xmas", christmas ? "1" : "0"); } catch (e) {}
    }
  }

  themeToggle.addEventListener("click", function () {
    setTheme(!document.body.classList.contains("christmas"), true);
  });

  // ---- Init ----
  build();
  buildNav();
  var saved = null;
  try { saved = localStorage.getItem("tanzfiguren-xmas"); } catch (e) {}
  setTheme(saved === "1", false);
})();
