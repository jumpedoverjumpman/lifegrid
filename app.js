document.addEventListener('DOMContentLoaded', () => {
  const TOTAL_YEARS = 80;
  const WEEKS_PER_YEAR = 52;
  const TOTAL_WEEKS = TOTAL_YEARS * WEEKS_PER_YEAR;

  const dobInput = document.getElementById('dobInput');
  const lifeGrid = document.getElementById('lifeGrid');
  const hoverReadout = document.getElementById('hoverReadout');
  const companionArt = document.getElementById('companionArt');
  const companionSpeech = document.getElementById('companionSpeech');

  let activeBrush = 'EDUCATION';
  let milestones = JSON.parse(localStorage.getItem('lifegrid_milestones') || '{}');
  let dobDate = localStorage.getItem('lifegrid_dob') || '2003-06-15';
  dobInput.value = dobDate;

  // 1. ASCII Companion Expressions & Typewriter Engine
  const faces = {
    idle: [
      '  .---------.  ',
      ' /  [o] [o]  \\ ',
      '|     ___     |',
      ' \\   \\___/   / ',
      '  \'---------\'  '
    ].join('\n'),
    scan: [
      '  .---------.  ',
      ' /  [>] [<]  \\ ',
      '|     ===     |',
      ' \\   [---]   / ',
      '  \'---------\'  '
    ].join('\n'),
    alert: [
      '  .---------.  ',
      ' /  [*] [*]  \\ ',
      '|     ___     |',
      ' \\   /___\\   / ',
      '  \'---------\'  '
    ].join('\n'),
    export: [
      '  .---------.  ',
      ' /  [^] [^]  \\ ',
      '|     ___     |',
      ' \\   \\___/   / ',
      '  \'---------\'  '
    ].join('\n')
  };

  let speechTimer = null;
  function speak(text, mood = 'idle') {
    companionArt.textContent = faces[mood] || faces.idle;
    clearInterval(speechTimer);
    companionSpeech.textContent = '';
    let i = 0;
    speechTimer = setInterval(() => {
      companionSpeech.textContent += text.charAt(i);
      i++;
      if (i >= text.length) clearInterval(speechTimer);
    }, 14);
  }

  // Subtle idle eye blink
  setInterval(() => {
    if (companionArt.textContent === faces.idle) {
      companionArt.textContent = faces.idle.replace('[o] [o]', '[-] [-]');
      setTimeout(() => {
        if (companionArt.textContent.includes('[-]')) companionArt.textContent = faces.idle;
      }, 160);
    }
  }, 4200);

  // 2. Telemetry Calculations & Smooth Count-Up
  function animateValue(el, end, suffix = '', decimals = 0) {
    const start = 0;
    const duration = 650;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const val = start + (end - start) * (1 - Math.pow(1 - p, 3));
      el.textContent = decimals > 0
        ? val.toFixed(decimals) + suffix
        : Math.round(val).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function computeWeeksLived(dobStr) {
    const birth = new Date(dobStr + 'T00:00:00');
    const now = new Date();
    const diffMs = Math.max(0, now - birth);
    const weeks = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 7));
    return Math.min(TOTAL_WEEKS, weeks);
  }

  function updateStats(weeksLived) {
    const remaining = Math.max(0, TOTAL_WEEKS - weeksLived);
    const pct = (weeksLived / TOTAL_WEEKS) * 100;
    const moonsLeft = Math.round(remaining * (7 / 29.53));
    const heartbeats = Math.round(weeksLived * 7 * 24 * 60 * 72);

    animateValue(document.getElementById('statLived'), weeksLived);
    animateValue(document.getElementById('statRemaining'), remaining);
    animateValue(document.getElementById('statPercent'), pct, '%', 1);
    animateValue(document.getElementById('statWeekends'), remaining);
    animateValue(document.getElementById('statMoons'), moonsLeft);
    animateValue(document.getElementById('statBeats'), heartbeats);
  }
  // 3. Render 4,160-Week Matrix Grid
  function getWeekDateRange(dobStr, weekIndex) {
    const base = new Date(dobStr + 'T00:00:00');
    const start = new Date(base.getTime() + weekIndex * 7 * 86400000);
    const end = new Date(start.getTime() + 6 * 86400000);
    const fmt = d => d.toISOString().slice(0, 10);
    return `${fmt(start)} -> ${fmt(end)}`;
  }

  function renderGrid() {
    const weeksLived = computeWeeksLived(dobDate);
    updateStats(weeksLived);
    lifeGrid.innerHTML = '';
    const frag = document.createDocumentFragment();

    for (let i = 0; i < TOTAL_WEEKS; i++) {
      const cell = document.createElement('div');
      cell.className = 'week-cell';
      cell.dataset.index = i;

      if (i < weeksLived) {
        cell.classList.add('lived');
        cell.style.animationDelay = `${Math.min(0.6, (i / TOTAL_WEEKS) * 0.6)}s`;
      } else if (i === weeksLived) {
        cell.classList.add('current');
      }

      if (milestones[i]) {
        cell.classList.add('milestone');
      }

      cell.addEventListener('mouseenter', () => {
        const yr = Math.floor(i / WEEKS_PER_YEAR);
        const wk = (i % WEEKS_PER_YEAR) + 1;
        const status = i < weeksLived ? 'ELAPSED' : i === weeksLived ? 'ACTIVE_NOW' : 'UNWRITTEN';
        const tagInfo = milestones[i] ? ` // [${milestones[i].tag}: ${milestones[i].note}]` : '';
        hoverReadout.textContent = `AGE ${yr}Y W${wk} (CELL #${i + 1}) // ${getWeekDateRange(dobDate, i)} // [${status}]${tagInfo}`;
      });

      cell.addEventListener('click', () => {
        const yr = Math.floor(i / WEEKS_PER_YEAR);
        const wk = (i % WEEKS_PER_YEAR) + 1;
        if (activeBrush === 'ERASE') {
          delete milestones[i];
          cell.classList.remove('milestone');
          speak(`Cleared milestone marker from Year ${yr}, Week ${wk}. Timeline restored to default state.`, 'scan');
        } else {
          const note = prompt(`Enter label for [${activeBrush}] at Age ${yr}, Week ${wk}:`, activeBrush);
          if (note !== null && note.trim() !== '') {
            milestones[i] = { tag: activeBrush, note: note.trim() };
            cell.classList.add('milestone');
            speak(`Stamped [${activeBrush}] at Year ${yr}, Week ${wk}: "${note.trim()}". Persisted to local storage.`, 'alert');
          }
        }
        localStorage.setItem('lifegrid_milestones', JSON.stringify(milestones));
      });

      frag.appendChild(cell);
    }
    lifeGrid.appendChild(frag);
    return weeksLived;
  }

  // Brush Selection
  document.querySelectorAll('.brush-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.brush-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeBrush = btn.dataset.tag;
      speak(`Active stamp brush switched to [${activeBrush}]. Click any cell in the 4,160-week matrix to mark it.`, 'scan');
    });
  });

  // Birthdate Change
  dobInput.addEventListener('change', () => {
    if (!dobInput.value) return;
    dobDate = dobInput.value;
    localStorage.setItem('lifegrid_dob', dobDate);
    const lived = renderGrid();
    const chapter = lived < 1040 ? 'FOUNDATION PHASE' : lived < 2080 ? 'EXPANSION PHASE' : 'MASTERY PHASE';
    speak(`Origin calibrated. ${lived.toLocaleString()} weeks elapsed (${chapter}). ${(TOTAL_WEEKS - lived).toLocaleString()} blocks remain unwritten.`, 'alert');
  });

  // Purge Milestones
  document.getElementById('clearMilestonesBtn').addEventListener('click', () => {
    milestones = {};
    localStorage.removeItem('lifegrid_milestones');
    renderGrid();
    speak('All custom milestone markers purged from local matrix memory.', 'scan');
  });

  // 4. High-Resolution Monochrome Wallpaper Exporter
  document.getElementById('exportBtn').addEventListener('click', () => {
    const weeksLived = computeWeeksLived(dobDate);
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 2200;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(60, 60, 1480, 2080);

    ctx.fillStyle = '#FAFAFA';
    ctx.font = 'bold 46px monospace';
    ctx.fillText('LIFEGRID // TEMPORAL MATRIX', 110, 150);

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '24px monospace';
    const pct = ((weeksLived / TOTAL_WEEKS) * 100).toFixed(1);
    ctx.fillText(`ORIGIN: ${dobDate}  |  ELAPSED: ${weeksLived} / 4,160 WEEKS (${pct}%)`, 110, 205);

    const startX = 110, startY = 270, cell = 21, gap = 5;
    for (let i = 0; i < TOTAL_WEEKS; i++) {
      const r = Math.floor(i / WEEKS_PER_YEAR);
      const c = i % WEEKS_PER_YEAR;
      const x = startX + c * (cell + gap);
      const y = startY + r * (cell + gap * 0.72);

      if (milestones[i]) {
        ctx.fillStyle = '#FAFAFA';
        ctx.fillRect(x, y, cell, cell * 0.72);
        ctx.strokeStyle = '#09090B';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 3, y + 3, cell - 6, cell * 0.72 - 6);
      } else if (i <= weeksLived) {
        ctx.fillStyle = i === weeksLived ? '#FFFFFF' : '#D4D4D8';
        ctx.fillRect(x, y, cell, cell * 0.72);
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, cell, cell * 0.72);
      }
    }

    const link = document.createElement('a');
    link.download = `lifegrid_${dobDate}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    speak('High-resolution 1600x2200 monochrome wallpaper rendered and exported to PNG.', 'export');
  });

  // 5. 24-FPS 3D Rotating Monochrome ASCII Hourglass + Glitch Blocks
  const hgCanvas = document.getElementById('asciiHourglass');
  if (hgCanvas) {
    const hCtx = hgCanvas.getContext('2d');
    const chars = ' .:+*#%@';
    let ang = 0, last = 0, mx = 0, my = 0;
    const glitches = [];

    document.addEventListener('mousemove', e => {
      const r = hgCanvas.getBoundingClientRect();
      mx = (e.clientX - (r.left + r.width / 2)) / 240;
      my = (e.clientY - (r.top + r.height / 2)) / 240;
    });

    function drawHourglass(now) {
      requestAnimationFrame(drawHourglass);
      if (now - last < 42) return;
      last = now;
      const w = hgCanvas.width, h = hgCanvas.height;
      hCtx.clearRect(0, 0, w, h);
      ang += 0.045;
      const rotY = ang + mx, rotX = Math.sin(ang * 0.5) * 0.25 + my;

      hCtx.font = 'bold 10px monospace';
      hCtx.textAlign = 'center';
      hCtx.textBaseline = 'middle';

      const ox = w * 0.64, oy = h * 0.5;
      const rings = 18, segs = 28;
      for (let r = 0; r <= rings; r++) {
        const t = (r / rings) * 2 - 1; // -1 to 1
        const radius = 0.14 + Math.pow(Math.abs(t), 1.25) * 0.72;
        const y = t * 76;
        for (let s = 0; s < segs; s++) {
          const theta = (s / segs) * Math.PI * 2 + rotY;
          const x = Math.cos(theta) * radius * 68;
          const z = Math.sin(theta) * radius;
          const yRot = y * Math.cos(rotX) - z * 28 * Math.sin(rotX);
          const lum = Math.max(0, Math.min(1, (z + 1) * 0.5));
          const ch = Math.abs(t) > 0.94 ? '=' : chars[Math.min(7, Math.floor(lum * 8))];
          hCtx.fillStyle = lum > 0.7 ? '#FAFAFA' : '#A1A1AA';
          hCtx.globalAlpha = 0.22 + lum * 0.78;
          hCtx.fillText(ch, ox + x, oy + yRot);
        }
      }

      if (Math.random() < 0.42) {
        glitches.push({ x: ox - 30 + Math.random() * 40, y: 20 + Math.random() * (h - 40), s: 5, a: 0.85 });
      }
      for (let i = glitches.length - 1; i >= 0; i--) {
        const g = glitches[i];
        g.x -= 2.6;
        g.a -= 0.025;
        if (g.a <= 0 || g.x < 0) { glitches.splice(i, 1); continue; }
        hCtx.globalAlpha = g.a;
        hCtx.fillStyle = '#FAFAFA';
        hCtx.fillRect(g.x, g.y, g.s, g.s);
      }
      hCtx.globalAlpha = 1;
    }
    requestAnimationFrame(drawHourglass);
  }

  // Initial Boot
  const initialLived = renderGrid();
  speak(`4,160 boxes. Every row is one orbit around the sun. Currently tracking ${initialLived.toLocaleString()} elapsed weeks—select your origin date or click any cell to stamp milestones.`, 'idle');
});
