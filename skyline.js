// Everyone sees Brooklyn. No geolocation or account information is requested.
(() => {
  const zone = 'America/New_York';
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });
  const nyHour = new Intl.DateTimeFormat('en-US', {timeZone: zone, hour: 'numeric', hourCycle: 'h23'});
  const endpoint = new URL('https://api.open-meteo.com/v1/forecast');
  endpoint.search = new URLSearchParams({
    latitude: '40.6782', longitude: '-73.9442', current: 'temperature_2m,weather_code',
    daily: 'sunrise,sunset', timezone: zone, temperature_unit: 'fahrenheit',
    timeformat: 'unixtime', forecast_days: '1'
  });
  const sky = $('.skyline');
  const phase = $('#phase');
  const weather = $('#weather');
  const toggle = $('#sky-toggle');
  const panel = $('#weather-panel');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 15 * 60 * 1000;
  let observation, lastTry = 0, pending = false, offline = false;
  let paused = reduced.matches;
  let visible = true;
  let frame, previous, elapsed = 0;

  function forecast(code) {
    if ([71,73,75,77,85,86].includes(code)) return ['Snow', 'Snow'];
    if (code >= 95) return ['Rain', 'Thunderstorms'];
    if (code >= 51) return ['Rain', code < 60 ? 'Drizzle' : 'Rain'];
    if (code >= 45) return ['Fog', 'Fog'];
    if (code === 3) return ['Clouds', 'Overcast'];
    if (code === 2) return ['Clouds', 'Partly cloudy'];
    return ['Clear', code === 1 ? 'Mostly clear' : 'Clear'];
  }

  function localPhase(now) {
    const hour = Number(nyHour.format(now));
    if (!observation) {
      if (hour === 6) return 'Sunrise';
      if (hour === 18) return 'Sunset';
      return hour > 6 && hour < 18 ? 'Day' : 'Night';
    }
    const {rise, set} = observation;
    if (Math.abs(now - rise) <= 40 * 60000) return 'Sunrise';
    if (Math.abs(now - set) <= 40 * 60000) return 'Sunset';
    return now > rise && now < set ? 'Day' : 'Night';
  }

  function valid(data) {
    return data && [data.time, data.code, data.temp, data.rise, data.set].every(Number.isFinite)
      && data.rise < data.set && Math.abs(Date.now() - data.time) < 3 * interval;
  }

  async function refresh(force = false) {
    if (pending || document.hidden || (!force && Date.now() - lastTry < interval)) return;
    pending = true;
    lastTry = Date.now();
    render();
    try {
      const response = await fetch(endpoint, {signal: AbortSignal.timeout(8500), referrerPolicy: 'no-referrer'});
      if (!response.ok) throw new Error();
      const {current, daily} = await response.json();
      const data = {time: current.time * 1000, temp: current.temperature_2m, code: current.weather_code,
        rise: daily.sunrise[0] * 1000, set: daily.sunset[0] * 1000};
      if (!valid(data)) throw new Error();
      observation = data;
      offline = false;
      try { sessionStorage.setItem('brooklynWeather', JSON.stringify(data)); } catch {}
    } catch {
      offline = true;
    } finally {
      pending = false;
      render();
    }
  }

  const canvas = sky.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  // Render in low-resolution screen space so every particle lands on the pixel grid.
  const drops = Array.from({length: 180}, () => [Math.random(), Math.random(), Math.random()]);
  function paint(t) {
    const {width: w, height: h} = canvas;
    const {effect, scene} = sky.dataset;
    ctx.clearRect(0, 0, w, h);
    if (effect === 'Clouds' || effect === 'Fog') {
      const fog = effect === 'Fog';
      ctx.fillStyle = fog ? '#d2d6ec' : scene === 'Night' ? '#9686c8' : '#fff';
      for (let i = 0; i < 11; i++) {
        const [a,b,c] = drops[i];
        const x = Math.floor((a * (w + 160) + t * (1+c)) % (w + 160)) - 125;
        const y = Math.floor(h * (fog ? .35 + b * .45 : .025 + b * .28));
        ctx.globalAlpha = fog ? .14 : .09 + c * .1;
        ctx.beginPath();
        for (const [dx,dy,len] of [[0,0,110],[9,-3,86],[27,-6,61],[34,-9,26],[65,-9,11],[38,-12,15]]) {
          ctx.rect(x+dx, y+dy, len, 3);
        }
        ctx.fill();
      }
    } else if (effect === 'Rain' || effect === 'Snow') {
      const snow = effect === 'Snow';
      ctx.fillStyle = '#fff';
      for (const [a,b,c] of drops) {
        const x = Math.floor((w + a*w + (snow ? 7*Math.sin(t*.7 + b*10) : -(t*29 % w))) % w);
        const y = Math.floor((b*h + t*(1+c)*(snow ? 13 : 115)) % h);
        ctx.globalAlpha = .25 + c*.55;
        if (snow) ctx.fillRect(x, y, c > .75 ? 2 : 1, c > .75 ? 2 : 1);
        else for (let i = 0; i < 3; i++) ctx.fillRect(x-i, y+3*i, 1, 3);
      }
    }
    ctx.globalAlpha = 1;
  }

  function animate(now) {
    if (now - previous >= 50) {
      elapsed += Math.min(100, now - previous) / 1000;
      previous = now;
      paint(elapsed);
    }
    frame = requestAnimationFrame(animate);
  }
  function motion() {
    cancelAnimationFrame(frame);
    sky.classList.toggle('paused', paused || !visible);
    $('#motion').textContent = paused ? 'Play motion' : 'Pause motion';
    paint(elapsed);
    if (!paused && visible && !document.hidden && sky.dataset.effect !== 'Clear') {
      previous = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  function render() {
    const now = Date.now();
    if (!valid(observation)) observation = null;
    $('#ny-time').textContent = clock.format(now);
    const [effect, description] = observation ? forecast(observation.code) : ['Clear',''];
    sky.dataset.scene = phase.value || localPhase(now);
    sky.dataset.effect = weather.value || effect;
    const preview = Boolean(phase.value || weather.value);
    const temp = observation ? Math.round(observation.temp) + '°F' : '';
    $('#conditions').textContent = preview ? 'Preview' : observation ? temp : 'Skyline';
    const symbol = ['Clear','Clouds','Fog','Rain','Snow'].indexOf(sky.dataset.effect);
    const lines = [
      '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
      '<path d="M6 18a4.5 4.5 0 0 1 0-9 6.5 6.5 0 0 1 12.5 1A4 4 0 0 1 18 18Z"/>',
      '<path d="M4 6h14M2 10h20M5 14h15M3 18h13"/>',
      '<path d="M6 15a4 4 0 0 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 0 1 0 7ZM8 18l-1 3m6-3-1 3m6-3-1 3"/>',
      '<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3"/>'
    ];
    const glyph = symbol === 0 && sky.dataset.scene === 'Night' ? icons.moon : lines[symbol];
    $('#sky-icon').innerHTML = glyph;
    const label = observation ? `${description}, ${temp} · ${clock.format(observation.time)}` :
      pending ? 'Checking weather…' : 'Weather unavailable. Using New York time.';
    toggle.setAttribute('aria-label', `${$('#conditions').textContent} · Brooklyn skyline settings. ${label}`);
    $('.weather-info').textContent = label;
    if (offline && !pending) {
      const retry = document.createElement('button');
      retry.className = 'retry';
      retry.textContent = 'Retry';
      retry.onclick = () => refresh(true);
      $('.weather-info').append(' ', retry);
    }
    $('#auto-sky').disabled = !preview;
    motion();
  }

  function openPanel(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) phase.focus();
  }
  toggle.onclick = () => openPanel(panel.hidden);
  $('#sky-close').onclick = () => { openPanel(false); toggle.focus(); };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) $('#sky-close').click();
  });
  for (const type of ['click', 'focusin']) document.addEventListener(type, e => {
    if (!panel.hidden && !e.composedPath().includes(panel) && !toggle.contains(e.target)) openPanel(false);
  });
  phase.onchange = weather.onchange = render;
  $('#auto-sky').onclick = () => { phase.value = weather.value = ''; render(); };
  $('#motion').onclick = () => { paused = !paused; motion(); };
  reduced.onchange = () => { paused = reduced.matches; motion(); };
  new ResizeObserver(() => {
    canvas.width = Math.round(sky.clientWidth / 2.5);
    canvas.height = Math.round(sky.clientHeight / 2.5);
    paint(elapsed);
  }).observe(sky);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; motion(); }).observe(sky);
  document.addEventListener('visibilitychange', () => { render(); refresh(); });
  window.addEventListener('online', () => refresh(true));
  try {
    const cached = JSON.parse(sessionStorage.getItem('brooklynWeather'));
    if (valid(cached)) { observation = cached; lastTry = cached.time; }
  } catch {}
  render();
  refresh();
  setInterval(() => { if (!document.hidden) { render(); refresh(); } }, 15000);
})();
