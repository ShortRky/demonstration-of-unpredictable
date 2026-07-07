/* ============================================================
   The Predictable Unpredictable — interactions
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  /* ---- KaTeX auto-render ---- */
  const tryRender = () => {
    if (window.renderMathInElement) {
      renderMathInElement(document.body, {
        delimiters: [
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false },
        ],
        throwOnError: false,
      });
    } else {
      setTimeout(tryRender, 60);
    }
  };
  tryRender();

  /* small helper: render an array as a sequence with arrows */
  const renderSeq = (el, arr, currentIdx) => {
    el.innerHTML = "";
    arr.forEach((v, i) => {
      if (i > 0) {
        const a = document.createElement("span");
        a.className = "seq-arrow";
        a.textContent = "→";
        el.appendChild(a);
      }
      const s = document.createElement("span");
      s.className = "seq-item" + (i === currentIdx ? " current" : "");
      s.textContent = v;
      el.appendChild(s);
    });
  };

  /* ================= 0. THE 1 = 3 RIDDLE ================= */
  const rSeqEl = document.getElementById("riddleSeq");
  const rStatus = document.getElementById("riddleStatus");
  const rLaw = document.getElementById("riddleLaw");
  const rLawHidden = document.getElementById("riddleLawHidden");
  const rExplain = document.getElementById("riddleExplain");
  let b = 3;
  let rHistory = [3];
  let rTimer = null;

  const riddleDraw = () => renderSeq(rSeqEl, rHistory, rHistory.length - 1);

  const riddleStep = () => {
    b = (b * 3) % 10;
    rHistory.push(b);
    if (rHistory.length > 40) rHistory.shift();
    riddleDraw();
    rStatus.textContent = `b = ${b}  →  next: ${(b * 3) % 10}`;
  };

  document.getElementById("riddleStep").onclick = riddleStep;
  document.getElementById("riddleReset").onclick = () => {
    clearInterval(rTimer); rTimer = null;
    b = 3; rHistory = [3]; riddleDraw();
    rStatus.textContent = "Reset. b₀ = 3.";
  };
  document.getElementById("riddleAuto").onclick = (e) => {
    if (rTimer) { clearInterval(rTimer); rTimer = null; e.target.textContent = "Auto-run ⏩"; }
    else { rTimer = setInterval(riddleStep, 700); e.target.textContent = "Pause ⏸"; }
  };

  document.getElementById("riddleReveal").onclick = (e) => {
    rLaw.hidden = false;
    rLawHidden.style.display = "none";
    rExplain.hidden = false;
    e.target.style.display = "none";
    tryRender();
    rStatus.textContent = "Rule revealed. The cycle 3→9→7→1 was always certain.";
  };
  rLaw.hidden = true;
  riddleDraw();

  /* ================= 1. FIXED POINT ================= */
  const fpSeqEl = document.getElementById("fpSeq");
  const fpStatus = document.getElementById("fpStatus");
  let fpX = 1.0;
  let fpHist = [1.0];
  let fpStepN = 0;

  const fpDraw = () => renderSeq(fpSeqEl, fpHist.map(v => v.toFixed(4)), fpHist.length - 1);

  document.getElementById("fpStep").onclick = () => {
    fpX = Math.cos(fpX);
    fpStepN++;
    fpHist.push(fpX);
    if (fpHist.length > 12) fpHist.shift();
    fpDraw();
    fpStatus.textContent = `x${fpStepN} = ${fpX.toFixed(6)}  (target 0.739085)`;
  };
  document.getElementById("fpReset").onclick = () => {
    fpX = 1.0; fpStepN = 0; fpHist = [1.0]; fpDraw();
    fpStatus.textContent = "Reset to x₀ = 1.0.";
  };
  fpDraw();

  /* ================= 2. LOGISTIC CHAOS ================= */
  const logC = document.getElementById("logCanvas");
  const lctx = logC.getContext("2d");
  const logR = document.getElementById("logR");
  const logRVal = document.getElementById("logRVal");
  const logStatus = document.getElementById("logStatus");
  let logX = 0.4;
  let logHist = [0.4];
  const logMax = 60;

  const drawLine = (ctx, data, color) => {
    const W = ctx.canvas.width, H = ctx.canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(0,48,73,0.12)";
    ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
    if (data.length < 2) return;
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    data.forEach((v, i) => {
      const x = (i / (logMax - 1)) * (W - 10) + 5;
      const y = H - 10 - v * (H - 20);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
    const last = data[data.length - 1];
    const lx = ((data.length - 1) / (logMax - 1)) * (W - 10) + 5;
    const ly = H - 10 - last * (H - 20);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(lx, ly, 3.5, 0, Math.PI * 2); ctx.fill();
  };

  const logDraw = () => drawLine(lctx, logHist, "#003049");

  document.getElementById("logStep").onclick = () => {
    const r = parseFloat(logR.value);
    logX = r * logX * (1 - logX);
    logHist.push(logX);
    if (logHist.length > logMax) logHist.shift();
    logDraw();
    logStatus.textContent = `x${logHist.length - 1} = ${logX.toFixed(4)}  (r = ${r.toFixed(2)})`;
  };
  document.getElementById("logReset").onclick = () => {
    logX = 0.4; logHist = [0.4]; logDraw();
    logStatus.textContent = "Reset to x₀ = 0.4.";
  };
  logR.oninput = () => {
    logRVal.textContent = parseFloat(logR.value).toFixed(2);
    logX = 0.4; logHist = [0.4]; logDraw();
    logStatus.textContent = `r set to ${parseFloat(logR.value).toFixed(2)}. Step to see the path.`;
  };
  logDraw();

  /* ================= 3. LCG PRNG ================= */
  const lcgSeqEl = document.getElementById("lcgSeq");
  const lcgStatus = document.getElementById("lcgStatus");
  const lcgSeed = document.getElementById("lcgSeed");
  const lcgSeedVal = document.getElementById("lcgSeedVal");
  let X = 7;
  let lcgHist = [7];
  let lcgTimer = null;
  const a = 7, c = 3, m = 10;

  const lcgDraw = () => renderSeq(lcgSeqEl, lcgHist, lcgHist.length - 1);

  const lcgStep = () => {
    X = (a * X + c) % m;
    lcgHist.push(X);
    if (lcgHist.length > 40) lcgHist.shift();
    lcgDraw();
    lcgStatus.textContent = `X = ${X}  →  next: ${(a * X + c) % m}`;
  };

  document.getElementById("lcgStep").onclick = lcgStep;
  document.getElementById("lcgAuto").onclick = (e) => {
    if (lcgTimer) { clearInterval(lcgTimer); lcgTimer = null; e.target.textContent = "Auto ⏩"; }
    else { lcgTimer = setInterval(lcgStep, 600); e.target.textContent = "Pause ⏸"; }
  };
  lcgSeed.oninput = () => {
    clearInterval(lcgTimer); lcgTimer = null;
    document.getElementById("lcgAuto").textContent = "Auto ⏩";
    X = parseInt(lcgSeed.value, 10);
    lcgHist = [X]; lcgDraw();
    lcgSeedVal.textContent = X;
    lcgStatus.textContent = `Seed X₀ = ${X}.`;
  };
  lcgDraw();

  /* ================= 4. EVOLUTION / OPTIMISATION ================= */
  const evoC = document.getElementById("evoCanvas");
  const ectx = evoC.getContext("2d");
  const evoX = document.getElementById("evoX");
  const evoXVal = document.getElementById("evoXVal");
  const evoStatus = document.getElementById("evoStatus");
  const eta = 0.08;
  let curX = 1.0;
  const F = (x) => -(x - 5) * (x - 5) + 10;
  const Fp = (x) => -2 * (x - 5);

  const evoDraw = () => {
    const W = ectx.canvas.width, H = ectx.canvas.height;
    ectx.clearRect(0, 0, W, H);
    ectx.strokeStyle = "rgba(0,48,73,0.12)";
    ectx.strokeRect(0.5, 0.5, W - 1, H - 1);
    // landscape
    ectx.beginPath();
    ectx.strokeStyle = "rgba(0,48,73,0.5)";
    ectx.lineWidth = 2;
    for (let px = 0; px <= W - 10; px++) {
      const x = (px / (W - 10)) * 10;
      const y = H - 10 - ((F(x) + 0) / 10) * (H - 20);
      px === 0 ? ectx.moveTo(5 + px, y) : ectx.lineTo(5 + px, y);
    }
    ectx.stroke();
    // current climber
    const cxp = (curX / 10) * (W - 10) + 5;
    const cyp = H - 10 - (F(curX) / 10) * (H - 20);
    ectx.fillStyle = "#003049";
    ectx.beginPath(); ectx.arc(cxp, cyp, 6, 0, Math.PI * 2); ectx.fill();
    ectx.fillStyle = "#003049";
    ectx.font = "12px sans-serif";
    ectx.fillText(`x=${curX.toFixed(2)}  F=${F(curX).toFixed(2)}`, 8, 16);
  };

  document.getElementById("evoStep").onclick = () => {
    curX = curX + eta * Fp(curX);
    curX = Math.max(0, Math.min(10, curX));
    evoDraw();
    const done = Math.abs(Fp(curX)) < 0.02;
    evoStatus.textContent = done
      ? "Converged at the peak x = 5.0 — the predicted optimum."
      : `climbing… x = ${curX.toFixed(3)}`;
  };
  document.getElementById("evoReset").onclick = () => {
    curX = parseFloat(evoX.value); evoDraw();
    evoStatus.textContent = `Start x = ${curX.toFixed(1)}. Climb the gradient.`;
  };
  evoX.oninput = () => {
    curX = parseFloat(evoX.value); evoXVal.textContent = curX.toFixed(1);
    evoDraw(); evoStatus.textContent = `Start set to x = ${curX.toFixed(1)}.`;
  };
  curX = parseFloat(evoX.value);
  evoDraw();

  /* ================= 5. RANDOM WALK ================= */
  const walkC = document.getElementById("walkCanvas");
  const wctx = walkC.getContext("2d");
  const walkStatus = document.getElementById("walkStatus");
  // 4 nodes (a finite graph)
  const nodes = [
    { x: 0.2, y: 0.3 }, { x: 0.8, y: 0.3 },
    { x: 0.2, y: 0.75 }, { x: 0.8, y: 0.75 },
  ];
  const edges = [[0,1],[0,2],[1,3],[2,3],[0,3]];
  let pos = 0;
  let visited = new Set([0]);

  const walkDraw = () => {
    const W = wctx.canvas.width, H = wctx.canvas.height;
    wctx.clearRect(0, 0, W, H);
    wctx.strokeStyle = "rgba(0,48,73,0.2)";
    wctx.lineWidth = 2;
    edges.forEach(([i, j]) => {
      wctx.beginPath();
      wctx.moveTo(nodes[i].x * W, nodes[i].y * H);
      wctx.lineTo(nodes[j].x * W, nodes[j].y * H);
      wctx.stroke();
    });
    nodes.forEach((n, i) => {
      wctx.beginPath();
      wctx.arc(n.x * W, n.y * H, 9, 0, Math.PI * 2);
      wctx.fillStyle = visited.has(i) ? "#0077b6" : "rgba(0,48,73,0.25)";
      wctx.fill();
      if (i === pos) {
        wctx.strokeStyle = "#003049"; wctx.lineWidth = 3;
        wctx.beginPath(); wctx.arc(n.x * W, n.y * H, 13, 0, Math.PI * 2); wctx.stroke();
      }
    });
  };

  document.getElementById("walkStep").onclick = () => {
    const nbrs = edges.filter(e => e[0] === pos).map(e => e[1])
      .concat(edges.filter(e => e[1] === pos).map(e => e[0]));
    pos = nbrs[Math.floor(Math.random() * nbrs.length)];
    visited.add(pos);
    walkDraw();
    const all = visited.size === nodes.length;
    walkStatus.textContent = all
      ? "Every node visited — inevitable with probability 1."
      : `visited ${visited.size}/${nodes.length} nodes`;
  };
  document.getElementById("walkReset").onclick = () => {
    pos = 0; visited = new Set([0]); walkDraw();
    walkStatus.textContent = "Reset. Take steps toward certainty.";
  };
  walkDraw();
});
