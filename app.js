(function () {
  var frames = [].slice.call(document.querySelectorAll('[data-media]'));
  function reset(frame) {
    var v = frame.querySelector('video');
    if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }
    frame.classList.remove('is-playing');
  }
  function play(frame, src) {
    frames.forEach(function (f) { if (f !== frame) reset(f); });
    var v = document.createElement('video');
    v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('playsinline', ''); v.preload = 'metadata';
    v.addEventListener('ended', function () { reset(frame); });
    frame.appendChild(v);
    frame.classList.add('is-playing');
    var p = v.play();
    if (p && p.catch) { p.catch(function () {}); }
  }
  frames.forEach(function (frame) {
    var btn = frame.querySelector('.js-play');
    if (!btn) return;
    btn.addEventListener('click', function () { play(frame, btn.getAttribute('data-src')); });
  });
})();
