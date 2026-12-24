/*
 * Renders content.js into the page: the headshot poster on the wall, the
 * sections as constellations in the sky, and a plain list on small screens.
 * It reaches the scene (index.min.js) through window.BUSK, a single hook added
 * to that file which exposes its game state and constellation manager.
 */
(function () {
  "use strict";

  var SECTIONS = ["about", "listen", "dates", "contact"];
  var data = window.PORTFOLIO;

  /* ---------- helpers ---------- */

  function isPlaceholder(text) {
    return /\[[^\]]*\]/.test(text || "");
  }

  // Creates an element. Text is always inserted as text, never as HTML, and
  // [placeholders] are wrapped so they can be greyed out.
  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text) {
      text.split(/(\[[^\]]*\])/).forEach(function (part) {
        if (!part) return;
        if (isPlaceholder(part)) {
          var span = document.createElement("span");
          span.className = "pf-placeholder";
          span.textContent = part;
          el.appendChild(span);
        } else {
          el.appendChild(document.createTextNode(part));
        }
      });
    }
    return el;
  }

  function add(parent, tag, className, text) {
    return text ? parent.appendChild(make(tag, className, text)) : null;
  }

  function makeLink(text, href, className) {
    var a = make("a", className, text);
    a.href = href;
    if (/^https?:/.test(href)) {
      a.target = "_blank";
      a.rel = "noopener";
    }
    return a;
  }

  /* ---------- recordings ---------- */

  var player = new Audio();
  var playingButton = null;
  var fadeTimer = null;
  player.preload = "none";

  function fadeScene(target) {
    if (!window.Howler) return;
    clearInterval(fadeTimer);
    fadeTimer = setInterval(function () {
      var now = window.Howler.volume();
      var next = now < target ? Math.min(target, now + 0.05) : Math.max(target, now - 0.05);
      window.Howler.volume(next);
      if (next === target) clearInterval(fadeTimer);
    }, 30);
  }

  function setButton(button, playing) {
    button.classList.toggle("is-playing", playing);
    button.setAttribute("aria-label", (playing ? "Pause " : "Play ") + button.dataset.title);
  }

  function stopPlayer() {
    player.pause();
    if (playingButton) setButton(playingButton, false);
    playingButton = null;
    fadeScene(1);
  }

  function togglePlay(button) {
    if (playingButton === button) return stopPlayer();
    if (playingButton) setButton(playingButton, false);
    playingButton = button;
    setButton(button, true);
    if (player.getAttribute("src") !== button.dataset.src) player.src = button.dataset.src;
    fadeScene(0);
    player.play().catch(function (error) {
      // Starting another track aborts this one, which is not a failure.
      if (error.name === "AbortError" || playingButton !== button) return;
      stopPlayer();
      button.disabled = true;
      button.title = "This recording could not be loaded";
    });
  }

  player.addEventListener("ended", stopPlayer);

  /* ---------- sections ---------- */

  var render = {
    about: function (el, d) {
      add(el, "p", "pf-lead pf-node", d.lead);
      (d.paragraphs || []).forEach(function (p) { add(el, "p", "pf-node", p); });
      if (!d.list || !d.list.length) return;
      add(el, "h3", "", d.listHeading);
      var ul = el.appendChild(make("ul", "pf-band"));
      d.list.forEach(function (person) {
        var li = ul.appendChild(make("li", "pf-node"));
        add(li, "span", "pf-strong", person.name);
        add(li, "span", "pf-minor", person.role);
      });
    },

    listen: function (el, d) {
      var ul = el.appendChild(make("ul", "pf-records"));
      (d.records || []).forEach(function (r) {
        var li = ul.appendChild(make("li", "pf-node"));
        var body = li.appendChild(make("div"));
        if (r.audio) {
          var button = li.appendChild(make("button", "pf-play"));
          button.type = "button";
          button.dataset.src = r.audio;
          button.dataset.title = r.title;
          setButton(button, false);
          button.addEventListener("click", function () { togglePlay(button); });
        }
        add(body, "div", "pf-strong", r.title);
        add(body, "div", "pf-minor", r.detail);
        add(body, "div", "", r.note);
        if (r.link) body.appendChild(makeLink(r.linkText || "Listen", r.link));
      });
    },

    dates: function (el, d) {
      if (!d.shows || !d.shows.length) return add(el, "p", "pf-node", d.empty);
      var ul = el.appendChild(make("ul", "pf-dates"));
      d.shows.forEach(function (s) {
        var li = ul.appendChild(make("li", "pf-node"));
        add(li, "span", "pf-date", s.date);
        var body = li.appendChild(make("div"));
        add(body, "div", "pf-strong", s.venue);
        add(body, "div", "", s.place);
        add(body, "div", "pf-minor", s.time);
        if (s.link) body.appendChild(makeLink("Tickets", s.link));
      });
    },

    contact: function (el, d) {
      add(el, "p", "pf-node", d.intro);
      if (d.email) {
        el.appendChild(isPlaceholder(d.email)
          ? make("p", "pf-email pf-node", d.email)
          : makeLink(d.email, "mailto:" + d.email, "pf-email pf-node"));
      }
      var ul = el.appendChild(make("ul", "pf-links"));
      (d.links || []).forEach(function (l) {
        var li = ul.appendChild(make("li", "pf-node"));
        li.appendChild(l.link ? makeLink(l.text, l.link) : make("span", "", l.text));
      });
    }
  };

  var SVG = "http://www.w3.org/2000/svg";

  function svg(tag, attributes, parent) {
    var el = document.createElementNS(SVG, tag);
    Object.keys(attributes).forEach(function (k) { el.setAttribute(k, attributes[k]); });
    return parent ? parent.appendChild(el) : el;
  }

  // Lines a and b, stopping short of the stars at either end like the scene's.
  function shortLine(a, b, gap) {
    var dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy) || 1;
    var k = Math.min(gap / length, 0.45);
    return { x1: a[0] + dx * k, y1: a[1] + dy * k, x2: b[0] - dx * k, y2: b[1] - dy * k };
  }

  // Draws a star beside every .pf-node and joins them up.
  function stringTogether(section) {
    var ZIGZAG = [18, 8, 24, 12, 27, 6];
    var art = svg("svg", { "class": "pf-string", "aria-hidden": "true" });
    section.insertBefore(art, section.firstChild);
    var nodes = section.querySelectorAll(".pf-node");
    nodes.forEach(function (node, i) { node.style.setProperty("--i", i); });

    function draw() {
      var box = section.getBoundingClientRect();
      if (!box.height) return;
      while (art.firstChild) art.removeChild(art.firstChild);
      var previous = null;
      nodes.forEach(function (node, i) {
        var style = getComputedStyle(node);
        var y = node.getBoundingClientRect().top - box.top + parseFloat(style.paddingTop) + parseFloat(style.lineHeight) / 2;
        var star = [ZIGZAG[i % ZIGZAG.length], y];
        if (previous) {
          var line = svg("line", shortLine(previous, star, 9), art);
          line.setAttribute("pathLength", "1");
          line.style.setProperty("--i", i);
        }
        svg("circle", { cx: star[0], cy: star[1], r: [4.5, 3, 3.8][i % 3] }, art).style.setProperty("--i", i);
        previous = star;
      });
    }
    new ResizeObserver(draw).observe(section);
  }

  function buildSection(key) {
    var section = make("section", "pf-section pf-" + key);
    var heading = section.appendChild(make("h2", "", data[key].heading));
    heading.tabIndex = -1;
    render[key](section, data[key]);
    stringTogether(section);
    return section;
  }

  /* ---------- the poster ---------- */

  // Same proportions as the poster in the scene (404 x 614), with the name
  // where its two title words were.
  function buildPoster(el) {
    var photo = el.appendChild(make("div", "pf-poster-photo"));
    if (data.headshot) {
      var img = photo.appendChild(make("img"));
      img.src = data.headshot;
      img.alt = isPlaceholder(data.name) ? "" : "Portrait of " + data.name;
      img.style.objectPosition = data.headshotFocus || "";
    }
    var lines = photo.appendChild(make("div", "pf-poster-lines"));
    add(lines, "div", "pf-poster-role", data.role);
    add(lines, "div", "pf-poster-tagline", data.tagline);

    var words = data.name.trim().split(/\s+/);
    var lastName = words.length > 1 ? words.pop() : "";
    var art = el.appendChild(svg("svg", { "class": "pf-poster-name", viewBox: "0 0 404 614", role: "img", "aria-label": data.name }));
    [[words.join(" "), 64, 228], [lastName, 421, 300]].forEach(function (row) {
      if (!row[0]) return;
      var drawn = window.drawLettering(row[0]);
      if (!drawn) {
        var text = svg("text", { x: 202, y: row[1] + 48, "text-anchor": "middle" }, art);
        text.textContent = row[0];
        if (row[0].length > 14) text.setAttribute("textLength", row[2]);
        return;
      }
      var scale = Math.min(0.65, row[2] / drawn.width);
      var top = row[1] + (65 - 100 * scale) / 2;
      var left = 202 - drawn.width * scale / 2;
      drawn.parts.forEach(function (part) {
        svg("path", { d: part[1], transform: "translate(" + (left + part[0] * scale) + " " + top + ") scale(" + scale + ")" }, art);
      });
    });
  }

  // The line above "Busk 'Til Dusk" on the poster behind the headshot. It read
  // "Prologue #1"; the flyers for #2 and #3 are images in scene/tex.
  var POSTER_HEADING = "TRACK #1";

  // Both lines are one flat mesh, so drop the triangles of the upper line and
  // put a drawn one in its place. Sizes are in the mesh's own units.
  function retitlePoster(mesh) {
    var position = mesh.geometry.attributes.position, index = mesh.geometry.index;
    var kept = [];
    for (var i = 0; i < index.count; i += 3) {
      var corners = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
      if (position.getY(corners[0]) < 10) kept.push.apply(kept, corners);
    }

    var canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 256;
    var c = canvas.getContext("2d");
    c.font = 'italic 300 144px "Open Sans", sans-serif';
    c.fillStyle = c.strokeStyle = "#cec371";
    c.lineWidth = 11; // the page only has the light weight, so thicken it
    c.lineJoin = "round";
    var gap = 38, letters = POSTER_HEADING.split("");
    var widths = letters.map(function (l) { return c.measureText(l).width; });
    var x = (1024 - widths.reduce(function (a, b) { return a + b; }) - gap * (letters.length - 1)) / 2;
    letters.forEach(function (letter, i) {
      c.fillText(letter, x, 180);
      c.strokeText(letter, x, 180);
      x += widths[i] + gap;
    });

    var texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;
    var heading = new THREE.Mesh(
      new THREE.PlaneBufferGeometry(256, 64),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide })
    );
    heading.position.set(-4.6, 36.5, 0);
    mesh.geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(kept), 1));
    mesh.parent.add(heading);
  }

  function setUpWall() {
    var wall = document.getElementById("pf-wall");
    var enter = document.getElementById("pf-enter");
    var matte = document.getElementById("matte");
    var poster = document.getElementById("poster");

    // The poster is a window onto the 3D scene; its title is two objects in it.
    poster.addEventListener("load-complete", function () {
      var title = null;
      poster.object3D.traverse(function (o) {
        if (/^Typography_(Genesis|Noir)/.test(o.name)) o.visible = false;
        if (o.geometry && /^texttop/.test(o.parent.name)) title = o;
      });
      if (!title) return;
      var draw = function () { retitlePoster(title); };
      document.fonts.load('italic 300 20px "Open Sans"').then(draw, draw);
    });
    matte.addEventListener("poster-mouse-over", function () { wall.classList.add("is-hovered"); });
    matte.addEventListener("poster-mouse-out", function () { wall.classList.remove("is-hovered"); });
    matte.addEventListener("poster-click", function () {
      document.body.classList.add("pf-entered");
      enter.disabled = true;
    });
    enter.addEventListener("focus", function () { wall.classList.add("is-hovered"); });
    enter.addEventListener("blur", function () { wall.classList.remove("is-hovered"); });
    enter.addEventListener("click", function () {
      matte.components["poster-matte"].onMouseDown(null, "poster");
    });
  }

  /* ---------- the sky ---------- */

  // Which of the scene's stars make up each section ("group x number"), where
  // the label hangs, and which sides to try for the info, in order.
  var SKY = {
    about:   { stars: ["0x29", "1x15", "1x12", "0x27", "1x21"], label: ["0x29", 26, 32],  sides: ["below", "right"] },
    contact: { stars: ["1x11", "1x28", "0x32", "0x31", "0x3"],  label: ["0x32", 0, 36],  sides: ["below", "above"] },
    listen:  { stars: ["0x19", "0x8", "0x35", "0x20", "0x13"],  label: ["0x19", 34, 32], sides: ["right", "corner"] },
    dates:   { stars: ["0x12", "0x21", "0x15", "2x4", "0x23"],  label: ["0x21", 0, -34], sides: ["below", "left"] }
  };

  function setUpSky() {
    var busker = document.getElementById("noman-busker");
    busker.addEventListener("intro-complete", function () {
      document.body.classList.add("pf-in-scene");
      startSky();
    });
  }

  function startSky() {
    var sceneEl = document.getElementById("scene");
    var game = window.BUSK.game;
    var manager = window.BUSK.constellations;
    var nav = document.getElementById("pf-sky");
    var info = document.getElementById("pf-info");
    var scroller = document.getElementById("pf-info-scroll");
    var leader = document.getElementById("pf-leader");
    var starsByName = {};
    var figures = {};
    var openKey = null, pinned = false, focusBack = null;
    var hoverTimer = null, leaveTimer = null;
    var pointed = {};           // what the pointer is on: "label", "stars", "info"
    var DRAW_LINE = 170;        // ms per line

    document.getElementById("starfield").components.starfield.stars.forEach(function (star) {
      starsByName[star.parentID + "x" + star.childID] = star;
    });

    function onScreen(star) {
      var v = star.mesh.getWorldPosition().project(sceneEl.camera);
      return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight];
    }

    /* --- build the four constellations out of the scene's own stars --- */

    SECTIONS.forEach(function (key) {
      var stars = SKY[key].stars.map(function (name) { return starsByName[name]; });
      var constellation = manager.fromHashes([stars.map(function (s) { return s.toHash(); }).join(",")])[0];
      var figure = figures[key] = { key: key, stars: stars, constellation: constellation, drawn: 0, section: buildSection(key) };
      figure.section.hidden = true;
      scroller.appendChild(figure.section);

      // Pointing at these is handled below, so that the lines are as easy to
      // hit as the stars and the empty middle of the shape is left alone.
      ["onMouseOver", "onMouseOut", "onMouseDown", "onMouseUp"].forEach(function (handler) {
        constellation[handler] = function () {};
        stars.forEach(function (star) { star[handler] = function () {}; });
      });

      var label = figure.label = nav.appendChild(make("button", "pf-label", data[key].heading));
      label.type = "button";
      label.setAttribute("aria-expanded", "false");
      label.setAttribute("aria-controls", "pf-info");
      label.addEventListener("mouseenter", function () { point("label", key); });
      label.addEventListener("mouseleave", function () { point("label", null); });
      label.addEventListener("focus", function () { if (label.matches(":focus-visible")) point("label", key); });
      label.addEventListener("blur", function () { point("label", null); });
      label.addEventListener("click", function (e) {
        toggle(key);
        if (e.detail === 0 && pinned) { // keyboard
          focusBack = label;
          figure.section.querySelector("h2").focus({ preventScroll: true });
        }
      });
    });

    // As the scene does for constellations it loads itself: each one adds an
    // instrument to the band the first time it plays.
    game.numConstellations = SECTIONS.length;
    game.numWaitingOnConstellationPlayback = SECTIONS.length;

    // "Clear" is for the visitor's drawings, so keep ours out of its reach.
    var clearAll = manager.clearAll;
    manager.clearAll = function () {
      close();
      var root = sceneEl.object3D;
      SECTIONS.forEach(function (key) { root.remove(figures[key].constellation.mesh); });
      clearAll.call(manager);
      SECTIONS.forEach(function (key) { root.add(figures[key].constellation.mesh); });
      game.numConstellations = SECTIONS.length;
    };

    // In the finale every constellation plays, so ours need to be showing.
    game.on("state-changed", function (state) {
      var ending = state === "ending";
      if (ending) close();
      document.body.classList.toggle("pf-finale", ending);
      SECTIONS.forEach(function (key) {
        var c = figures[key].constellation;
        if (ending) c.removeState("hidden");
        else if (key !== openKey && !c.is("hidden") && game.hasCompletedFinale) c.addState("hidden");
      });
    });

    /* --- drawing --- */

    function setLine(line, amount) {
      line.material.uniforms.opacity.value = amount > 0 ? 1 : 0;
      if (amount <= 0) return;
      if (line.lineMesh) line.lineMesh.geometry.dispose();
      line.setStartAndEnd(line.startPos, line.startPos.lerp(line.endPos, Math.max(0.2, amount)));
    }

    function drawFigure(figure, milliseconds) {
      var lines = figure.constellation.lines.children;
      var target = figure.key === openKey || document.body.classList.contains("pf-finale") ? lines.length : 0;
      if (figure.drawn === target) return;
      var step = milliseconds / DRAW_LINE;
      var before = figure.drawn;
      // out one line at a time, back all together
      figure.drawn = target ? Math.min(target, before + step) : Math.max(0, before - step * 3);
      lines.forEach(function (mesh, i) {
        var was = Math.min(1, Math.max(0, before - i)), now = Math.min(1, Math.max(0, figure.drawn - i));
        if (was !== now) setLine(mesh.owner, now);
      });
    }

    /* --- opening and closing --- */

    function busy() {
      return game.state === "editing" || game.state === "ending";
    }

    function open(key) {
      if (key === openKey || game.state === "ending") return;
      close();
      openKey = key;
      var figure = figures[key], c = figure.constellation;
      c.removeState("hidden");
      c.play();
      c.addState("hover-constellation"); // gold for as long as it is open
      figure.section.hidden = false;
      figure.label.setAttribute("aria-expanded", "true");
      info.setAttribute("aria-label", data[key].heading);
      info.hidden = false;
      scroller.scrollTop = 0;
      place(figure);
      document.body.classList.add("pf-reading");
    }

    function close() {
      clearTimeout(hoverTimer);
      clearTimeout(leaveTimer);
      if (!openKey) return;
      var figure = figures[openKey], c = figure.constellation;
      openKey = null;
      pinned = false;
      c.stop();
      c.removeState("hover-constellation");
      c.addState("hidden");
      figure.section.hidden = true;
      figure.label.setAttribute("aria-expanded", "false");
      info.hidden = true;
      info.classList.remove("is-pinned");
      leader.classList.remove("is-shown");
      document.body.classList.remove("pf-reading");
      delete pointed.info;
      stopPlayer();
      if (focusBack) focusBack.focus({ preventScroll: true });
      focusBack = null;
    }

    function pin() {
      pinned = true;
      info.classList.add("is-pinned");
    }

    function toggle(key) {
      if (openKey === key && pinned) return close();
      open(key);
      if (openKey === key) pin();
    }

    // Opening waits a beat so that sweeping across the sky doesn't set
    // everything off; closing waits so the pointer can travel to the info.
    function point(part, key) {
      if (key) pointed[part] = key; else delete pointed[part];
      clearTimeout(hoverTimer);
      clearTimeout(leaveTimer);
      if (pinned) return;
      var target = pointed.label || pointed.stars;
      if (target && target !== openKey && !pointed.info) {
        hoverTimer = setTimeout(function () { if (!busy() && !pinned) open(target); }, 110);
      } else if (openKey && !target && !pointed.info) {
        leaveTimer = setTimeout(function () { if (!pinned) close(); }, 550);
      }
    }

    /* --- where the info goes --- */

    function place(figure) {
      var margin = 28, gap = 26;
      var points = figure.stars.map(onScreen).concat([labelPosition(figure)]);
      var xs = points.map(function (p) { return p[0]; }), ys = points.map(function (p) { return p[1]; });
      var box = { left: Math.min.apply(0, xs), right: Math.max.apply(0, xs), top: Math.min.apply(0, ys), bottom: Math.max.apply(0, ys) };
      info.style.maxHeight = innerHeight - margin * 2 + "px";
      var w = info.offsetWidth, h = info.offsetHeight;
      var middle = innerWidth / 2, unit = innerHeight / 810;
      var bassist = { left: middle - 55 * unit, right: middle + 85 * unit, top: 295 * unit, bottom: 530 * unit };
      var limit = function (v, low, high) { return Math.max(low, Math.min(v, high)); };

      var options = SKY[figure.key].sides.map(function (side) {
        var x = side === "right" ? box.right + gap : side === "left" ? box.left - gap - w : side === "corner" ? innerWidth : (box.left + box.right) / 2 - w / 2;
        var y = side === "below" || side === "corner" ? box.bottom + gap : side === "above" ? box.top - gap - h : box.top;
        var spot = { x: limit(x, margin, innerWidth - margin - w), y: limit(y, margin, innerHeight - margin - h) };
        spot.cost = overlap(spot, box) * 2 + overlap(spot, bassist);
        return spot;
      });
      function overlap(spot, r) {
        return Math.max(0, Math.min(spot.x + w, r.right) - Math.max(spot.x, r.left)) * Math.max(0, Math.min(spot.y + h, r.bottom) - Math.max(spot.y, r.top));
      }
      var best = options.reduce(function (a, b) { return b.cost < a.cost ? b : a; });
      info.style.left = best.x + "px";
      info.style.top = best.y + "px";
    }

    function labelPosition(figure) {
      var at = SKY[figure.key].label;
      var p = onScreen(starsByName[at[0]]);
      return [p[0] + at[1], p[1] + at[2]];
    }

    /* --- every frame: keep the page's parts on the moving sky --- */

    var last = performance.now();
    function frame(now) {
      var elapsed = Math.min(100, now - last);
      last = now;
      SECTIONS.forEach(function (key) {
        var figure = figures[key];
        drawFigure(figure, elapsed);
        figure.points = figure.stars.map(onScreen);
        var p = labelPosition(figure);
        var half = figure.label.offsetWidth / 2 + 12;
        var x = Math.max(half, Math.min(innerWidth - half, p[0])), y = Math.max(24, p[1]);
        figure.label.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%,-50%)";
      });
      if (openKey) drawLeader(figures[openKey]);
      requestAnimationFrame(frame);
    }

    // From the nearest star of the constellation to the first star of the info.
    function drawLeader(figure) {
      var first = figure.section.querySelector(".pf-string circle");
      var shown = first && scroller.scrollTop < 4 && figure.drawn > 1;
      leader.classList.toggle("is-shown", !!shown);
      if (!shown) return;
      var box = first.getBoundingClientRect();
      var end = [box.left + box.width / 2, box.top + box.height / 2];
      var start = figure.points.reduce(function (a, b) {
        return Math.hypot(a[0] - end[0], a[1] - end[1]) <= Math.hypot(b[0] - end[0], b[1] - end[1]) ? a : b;
      });
      var line = shortLine(start, end, 14);
      Object.keys(line).forEach(function (k) { leader.firstElementChild.setAttribute(k, line[k]); });
    }
    requestAnimationFrame(frame);

    /* --- pointer --- */

    function figureAt(x, y) {
      return SECTIONS.find(function (key) {
        var points = figures[key].points || [];
        return points.some(function (p, i) {
          if (Math.hypot(p[0] - x, p[1] - y) < 22) return true;
          // the lines only count once they can be seen
          if (key !== openKey || !i) return false;
          var a = points[i - 1], dx = p[0] - a[0], dy = p[1] - a[1];
          var t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
          return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y) < 14;
        });
      }) || null;
    }

    document.addEventListener("mousemove", function (e) {
      var key = e.buttons || busy() ? null : figureAt(e.clientX, e.clientY);
      if (key !== (pointed.stars || null)) {
        document.body.classList.toggle("pf-pointing", !!key);
        point("stars", key);
      }
    });

    // Pressing one of our stars keeps its info open; pressing sky lets it go.
    var pressed = null;
    document.addEventListener("mousedown", function (e) {
      if (e.target.closest(".pf-label, .modal-window, #modal-overlay")) return;
      pressed = busy() ? null : figureAt(e.clientX, e.clientY);
      if (!pressed && pinned) close();
    });
    document.addEventListener("click", function (e) {
      if (pressed && pressed === figureAt(e.clientX, e.clientY)) toggle(pressed);
      pressed = null;
    });

    info.addEventListener("mouseenter", function () { point("info", openKey); });
    info.addEventListener("mouseleave", function () { point("info", null); });
    // Keep the scene from playing stars that lie behind the info. mouseup is
    // let through on purpose: it ends a drag that began on a star.
    ["mousedown", "mousemove", "click"].forEach(function (type) {
      info.addEventListener(type, function (e) { e.stopPropagation(); });
    });
    info.addEventListener("mousedown", pin);
    document.getElementById("pf-info-close").addEventListener("click", close);

    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    addEventListener("resize", function () { if (openKey) place(figures[openKey]); });
  }

  /* ---------- small screens, where the scene does not run ---------- */

  function setUpSmallScreen() {
    var page = document.getElementById("pf-small-sections");
    SECTIONS.forEach(function (key) { page.appendChild(buildSection(key)); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!data) return;
    if (!isPlaceholder(data.name)) document.title = data.name;
    document.querySelectorAll(".pf-name").forEach(function (el) { el.appendChild(make("span", "", data.name)); });
    document.querySelectorAll(".pf-tagline").forEach(function (el) { el.appendChild(make("span", "", data.tagline)); });
    document.querySelectorAll(".pf-poster").forEach(buildPoster);
    document.querySelectorAll(".pf-credit a").forEach(function (a) {
      a.addEventListener("mousedown", function (e) { e.stopPropagation(); });
    });
    setUpWall();
    setUpSky();
    setUpSmallScreen();
  });
})();
