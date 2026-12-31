/* Pocket-watch background: the lid closes as the visitor scrolls. */
(function () {
  var canvas = document.getElementById('watch-bg');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* geometry of the photo: case centre and radius, in image pixels */
  var CX = 559, CY = 793, R = 237, HX = CX - R;

  var open = new Image();
  var lid = new Image();
  var loaded = 0;
  var s = 0;              /* 0 = lid open, 1 = lid shut */
  var raf = 0;

  function onLoad() {
    loaded += 1;
    if (loaded === 2) { render(); }
  }
  open.onload = onLoad;
  lid.onload = onLoad;
  open.src = 'assets/watch-open.webp';
  lid.src = 'assets/watch-lid.webp';

  function fit() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth;
    var h = window.innerHeight;
    var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw; canvas.height = ph;
    }
    var small = w < 600;
    var d = small ? Math.min(w * 0.86, h * 0.46) : Math.min(w * 0.80, h * 0.60);
    var scale = d / (2 * R);
    var anchor = small ? 0.38 : 0.50;
    return {
      w: w, h: h, dpr: dpr, scale: scale, d: d,
      ox: w / 2 - CX * scale,
      oy: h * anchor - CY * scale
    };
  }

  function render() {
    if (loaded < 2) return;
    var f = fit();
    ctx.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
    ctx.clearRect(0, 0, f.w, f.h);
    ctx.save();
    ctx.translate(f.ox, f.oy);
    ctx.scale(f.scale, f.scale);
    ctx.drawImage(open, 0, 0);
    if (s > 0.004) {
      ctx.save();
      ctx.translate(HX, 0);
      ctx.scale(s, 1);
      ctx.translate(-HX, 0);
      ctx.drawImage(lid, 0, 0);
      ctx.restore();
    }
    ctx.restore();
    /* soft vignette so the photo's square edges melt into the page */
    var r0 = f.d * 0.62, r1 = f.d * 1.18;
    var g = ctx.createRadialGradient(f.w / 2, f.h * (f.w < 600 ? 0.38 : 0.50), r0, f.w / 2, f.h * (f.w < 600 ? 0.38 : 0.50), r1);
    g.addColorStop(0, 'rgba(18,16,13,0)');
    g.addColorStop(0.55, 'rgba(18,16,13,0.30)');
    g.addColorStop(1, 'rgba(18,16,13,0.92)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, f.w, f.h);
  }

  function progress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    if (max <= 0) return 0;
    var y = window.pageYOffset || doc.scrollTop || 0;
    return Math.min(1, Math.max(0, y / max));
  }

  function target() {
    var t = (progress() - 0.55) / 0.35;
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);           /* smoothstep */
  }

  function tick() {
    raf = 0;
    var next = target();
    if (Math.abs(next - s) > 0.0015) {
      s = next;
      render();
    }
  }

  function onScroll() {
    if (!raf) raf = window.requestAnimationFrame(tick);
  }

  function onResize() {
    render();
    onScroll();
  }

  if (!reduce) {
    s = target();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
  }
  if (window.addEventListener) {
    window.addEventListener('load', function () { render(); onScroll(); });
  }
  render();
})();
