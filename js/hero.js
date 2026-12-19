(() => {
  const HOLD_MS = 3400;       // postój na zdjęciu przy samoczynnym obrocie
  const AUTO_MS = 1150;       // czas samoczynnego przejścia
  const SPRING = 42;          // sztywność dociągania do zdjęcia
  const THROW_S = 0.28;       // jak daleko niesie bezwładność po puszczeniu
  const MAX_THROW = 720;      // stopnie na sekundę
  const HALO_FADE = 2.5;     // jak szybko poświata gaśnie przy obrocie panelu
  const FLANK_DIM = 0.9;      // przyciemnienie paneli obróconych o jeden krok
  const IMAGES_DIR = 'assets/hero/images/';
  const OPTIMIZED_DIR = 'assets/hero/optimized/';
  const EXPECTED_PHOTOS = 6;
  const RANGE_SWEEP = 270;    // obrót pokręteł audio i light między 0 a 100%
  const RANGE_EASE = 16;      // jak szybko wartość dogania rękę
  const RANGE_STEP = 5;       // krok klawiatury, w procentach
  const CLICK_SLOP = 6;       // piksele ruchu, do których naciśnięcie jest kliknięciem

  // Warstwy światła dla 0, 25, 50, 75 i 100%, między nimi przejście liniowe.
  // 0% to minimum, 50% normal, 100% scene light. Tylko shade leży nad zdjęciem:
  // to neutralna czerń poniżej stanu normal, która nie zmienia proporcji kolorów.
  const LIGHT_LEVELS = {
    shade: [0.82, 0.48, 0, 0, 0],
    edge: [0, 0.45, 1, 1, 1],
    halo: [0, 0.32, 0.72, 0.86, 1],
    floor: [0, 0.34, 0.84, 0.92, 1],
    ambient: [0, 0.12, 0.6, 0.8, 1],
    spots: [0, 0, 0, 0.42, 1],
    shadow: [0, 0.1, 0.3, 0.65, 1],
    knob: [0.28, 0.6, 0.82, 0.92, 1],
  };

  const mod = (n, m) => ((n % m) + m) % m;
  const wrap180 = (deg) => mod(deg + 180, 360) - 180;
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const pad = (n) => String(n).padStart(2, '0');
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

  function sampleLevels(levels, t) {
    const x = t * (levels.length - 1);
    const i = Math.min(levels.length - 2, Math.floor(x));
    return levels[i] + (levels[i + 1] - levels[i]) * (x - i);
  }

  // Panele powstają z gallery-config.js, żeby pliki i kolejność zmieniać w jednym miejscu.
  function buildFaces(prism, gallery) {
    gallery.forEach((item, i) => {
      const face = document.createElement('figure');
      face.className = 'nh-face';
      face.style.setProperty('--i', i);
      face.dataset.brand = item.brand || '';
      face.dataset.model = item.model || '';

      const clip = document.createElement('div');
      clip.className = 'nh-face__clip';

      const img = document.createElement('img');
      img.className = 'nh-face__img';
      img.alt = item.alt || `${face.dataset.brand} ${face.dataset.model}`.trim();
      img.decoding = 'async';
      img.draggable = false;
      if (i === 0) {
        img.fetchPriority = 'high';
      } else {
        img.loading = 'lazy';
      }
      if (item.position) img.style.objectPosition = item.position;

      // Gdy brakuje lżejszej kopii, wczytuję oryginał; dopiero jego brak to błąd.
      const original = IMAGES_DIR + encodeURIComponent(item.file);
      img.addEventListener('error', () => {
        if (item.webp && !img.src.endsWith(original)) {
          img.src = original;
          return;
        }
        console.error(`Hero Banner: brak pliku ${IMAGES_DIR}${item.file}`);
        const missing = document.createElement('span');
        missing.className = 'nh-face__missing';
        missing.textContent = `Brak pliku: ${IMAGES_DIR}${item.file}`;
        img.replaceWith(missing);
      });
      img.src = item.webp ? OPTIMIZED_DIR + encodeURIComponent(item.webp) : original;

      const shade = document.createElement('span');
      shade.className = 'nh-face__shade';
      const dim = document.createElement('span');
      dim.className = 'nh-face__dim';
      clip.append(img, shade, dim);

      const halo = document.createElement('span');
      halo.className = 'nh-face__halo';

      const edge = document.createElement('span');
      edge.className = 'nh-face__edge';

      face.append(halo, clip, edge);
      prism.append(face);
    });
  }

  // Pokrętło sceny: pierścień kresek i obracający się wskaźnik.
  function buildDial(dial) {
    const scale = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    scale.setAttribute('class', 'nh-dial__scale');
    scale.setAttribute('viewBox', '-100 -100 200 200');
    scale.setAttribute('aria-hidden', 'true');
    const pointer = document.createElement('span');
    pointer.className = 'nh-dial__pointer';
    pointer.append(document.createElement('i'));
    dial.append(scale, pointer);
    return { scale, pointer };
  }

  function addTick(scale, angleDeg, isMajor) {
    const a = (angleDeg * Math.PI) / 180;
    const [r1, r2] = isMajor ? [76, 96] : [82, 95];
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', (Math.sin(a) * r1).toFixed(2));
    line.setAttribute('y1', (-Math.cos(a) * r1).toFixed(2));
    line.setAttribute('x2', (Math.sin(a) * r2).toFixed(2));
    line.setAttribute('y2', (-Math.cos(a) * r2).toFixed(2));
    line.setAttribute('class', isMajor ? 'nh-tick nh-tick--major' : 'nh-tick');
    scale.append(line);
    return line;
  }

  function checkGallery(gallery) {
    if (gallery.length !== EXPECTED_PHOTOS) {
      console.warn(`Hero Banner: galeria ma ${gallery.length} zdjęć, oczekiwano ${EXPECTED_PHOTOS}.`);
    }
    const files = gallery.map((item) => item.file);
    const repeated = files.filter((file, i) => files.indexOf(file) !== i);
    if (repeated.length && !window.NAUTILUS_HERO_UNIQUE) console.warn(`Hero Banner: powtórzone pliki: ${repeated.join(', ')}`);
  }

  function initHero(root) {
    const gallery = window.NAUTILUS_HERO_GALLERY;
    if (!Array.isArray(gallery) || !gallery.length) {
      console.error('Hero Banner: brak galerii, sprawdź plik gallery-config.js.');
      return;
    }
    checkGallery(gallery);
    buildFaces(root.querySelector('.nh-prism'), gallery);

    const stage = root.querySelector('.nh-stage');
    const prism = root.querySelector('.nh-prism');
    const faces = [...root.querySelectorAll('.nh-face')];
    const dims = faces.map((face) => face.querySelector('.nh-face__dim'));
    const halos = faces.map((face) => face.querySelector('.nh-face__halo'));
    const edges = faces.map((face) => face.querySelector('.nh-face__edge'));
    const knob = root.querySelector('.nh-dial');
    const { scale, pointer: dialPointer } = buildDial(knob);
    const rotating = [dialPointer];
    const settings = window.NAUTILUS_HERO_SETTINGS || {};
    const brand = root.querySelector('.nh-caption__brand');
    const model = root.querySelector('.nh-caption__model');
    const counter = root.querySelector('.nh-counter__now');
    const pauseBtn = root.querySelector('.nh-pause');

    const count = faces.length;
    // Gdy zdjęć jest mniej niż ścian bryły, galeria powtarza się (NAUTILUS_HERO_UNIQUE = liczba różnych zdjęć)
    const unique = Math.min(count, window.NAUTILUS_HERO_UNIQUE || count);
    const step = 360 / count;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Geometria wynika z liczby paneli w gallery-config.js.
    root.style.setProperty('--step', `${step}deg`);
    root.style.setProperty('--r-k', 0.5 / Math.tan(Math.PI / count));
    root.querySelector('.nh-counter__all').textContent = pad(unique);
    root.classList.add('nh--ready');
    root.classList.toggle('nh--reduced', reduced);

    // Podziałka: jedna główna kreska na zdjęcie, jeden obrót pokrętła to jeden obrót galerii.
    const majors = [];
    const minorPerStep = 8;
    for (let i = 0; i < count * minorPerStep; i += 1) {
      const isMajor = i % minorPerStep === 0;
      const line = addTick(scale, (i / (count * minorPerStep)) * 360, isMajor);
      if (isMajor) majors.push(line);
    }

    knob.setAttribute('aria-valuemin', '1');
    knob.setAttribute('aria-valuemax', String(unique));

    // Stan: jeden kąt bez ograniczeń steruje pokrętłem, galerią i światłem.
    let angle = 0;
    let velocity = 0;
    let mode = 'rest';      // rest | drag | spring | auto
    let target = 0;
    let dragTarget = 0;
    let autoFrom = 0;
    let autoStart = 0;
    let active = -1;
    let rafId = null;
    let last = 0;

    let autoOn = !reduced;
    let visible = true;
    let autoTimer = null;
    let spotsLevel = 0;
    const ranges = [];

    function setActive(index) {
      if (index === active) return;
      const first = active === -1;
      if (active !== -1) {
        majors[active].classList.remove('nh-tick--active');
        faces[active].classList.remove('is-active');
      }
      active = index;
      majors[active].classList.add('nh-tick--active');
      faces[active].classList.add('is-active');

      const { brand: b, model: m } = faces[active].dataset;
      brand.textContent = b;
      model.textContent = m;
      counter.textContent = pad((active % unique) + 1);
      knob.setAttribute('aria-valuenow', String((active % unique) + 1));
      const label = `${b} ${m}`.trim();
      knob.setAttribute('aria-valuetext', `Zdjęcie ${(active % unique) + 1} z ${unique}${label ? `: ${label}` : ''}`);

      if (!first && !reduced && brand.parentElement.animate) {
        brand.parentElement.animate(
          [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
          { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        );
      }
    }

    function render() {
      const knobTransform = `rotate(${angle.toFixed(2)}deg)`;
      rotating.forEach((el) => { el.style.transform = knobTransform; });


      if (!reduced) {
        prism.style.transform = `translateZ(calc(var(--r) * -1)) rotateY(${(-angle).toFixed(3)}deg)`;
        faces.forEach((_, i) => {
          const away = Math.abs(wrap180(i * step - angle)) / step;
          dims[i].style.opacity = (Math.min(1, away) * FLANK_DIM).toFixed(3);
          // Poświata gaśnie, zanim panel się odsunie, żeby nie padała na zdjęcie sąsiada.
          halos[i].style.opacity = (1 - Math.min(1, away * HALO_FADE)).toFixed(3);
          edges[i].style.opacity = (1 - Math.min(1, away) * FLANK_DIM).toFixed(3);
          // Reflektory oświetlają tło, więc w tym stanie panele boczne nie mogą go zasłaniać.
          faces[i].style.opacity = (1 - clamp((away - 0.5) * 2, 0, 1) * spotsLevel).toFixed(3);
        });
      }

      setActive(mod(Math.round(angle / step), count));
    }

    function frame(now) {
      // Znacznik klatki bywa wcześniejszy niż moment wybudzenia, a ujemny czas odwracałby ruch.
      const dt = clamp((now - last) / 1000, 0, 0.05) || 1 / 60;
      last = now;

      ranges.forEach((range) => range.tick(dt));

      if (mode === 'drag') {
        const prev = angle;
        angle += (dragTarget - angle) * (1 - Math.exp(-dt * 28));
        velocity += ((angle - prev) / dt - velocity) * 0.35;
      } else if (mode === 'spring') {
        velocity += (SPRING * (target - angle) - 2 * Math.sqrt(SPRING) * velocity) * dt;
        angle += velocity * dt;
        if (Math.abs(target - angle) < 0.02 && Math.abs(velocity) < 0.2) {
          angle = target;
          velocity = 0;
          mode = 'rest';
        }
      } else if (mode === 'auto') {
        const prev = angle;
        const t = Math.min(1, (now - autoStart) / AUTO_MS);
        angle = autoFrom + step * easeInOut(t);
        velocity = (angle - prev) / dt;
        if (t === 1) {
          velocity = 0;
          mode = 'rest';
        }
      }

      render();

      if (mode === 'rest' && ranges.every((range) => range.settled())) {
        rafId = null;
        scheduleAuto();
      } else {
        rafId = requestAnimationFrame(frame);
      }
    }

    function wake() {
      if (rafId !== null) return;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    }

    // ── Samoczynny obrót ──

    function scheduleAuto() {
      clearTimeout(autoTimer);
      if (!autoOn || !visible || document.hidden || mode !== 'rest') return;
      autoTimer = setTimeout(() => {
        autoFrom = angle;
        autoStart = performance.now();
        mode = 'auto';
        wake();
      }, HOLD_MS);
    }

    function setAuto(on) {
      autoOn = on;
      if (pauseBtn) {
        pauseBtn.setAttribute('aria-pressed', String(!on));
        pauseBtn.setAttribute('aria-label', on ? 'Wstrzymaj automatyczny obrót' : 'Włącz automatyczny obrót');
      }
      if (on) {
        scheduleAuto();
      } else {
        clearTimeout(autoTimer);
      }
    }

    if (pauseBtn) pauseBtn.addEventListener('click', () => {
      if (autoOn && mode === 'auto') settle();
      setAuto(!autoOn);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          scheduleAuto();
        } else {
          clearTimeout(autoTimer);
        }
      }, { threshold: 0.2 }).observe(root);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimeout(autoTimer);
      } else {
        scheduleAuto();
      }
    });

    // ── Sterowanie ──

    function beginDrag() {
      setAuto(false);
      dragTarget = angle;
      mode = 'drag';
      wake();
    }

    function settle() {
      const thrown = angle + Math.max(-MAX_THROW, Math.min(MAX_THROW, velocity)) * THROW_S;
      target = Math.round(thrown / step) * step;
      if (reduced) {
        angle = target;
        velocity = 0;
        mode = 'rest';
        render();
        return;
      }
      mode = 'spring';
      wake();
    }

    function goBy(direction) {
      setAuto(false);
      const base = mode === 'spring' ? target : Math.round(angle / step) * step;
      target = base + direction * step;
      if (reduced) {
        angle = target;
        render();
        return;
      }
      mode = 'spring';
      wake();
    }

    function bindDrag(el, onMove, onBegin = beginDrag, onEnd = settle) {
      let pointerId = null;

      el.addEventListener('pointerdown', (event) => {
        if (pointerId !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
        pointerId = event.pointerId;
        el.setPointerCapture(pointerId);
        el.classList.add('is-dragging');
        onMove(event, true);
        onBegin();
      });

      el.addEventListener('pointermove', (event) => {
        if (event.pointerId === pointerId) onMove(event, false);
      });

      const end = (event) => {
        if (event.pointerId !== pointerId) return;
        pointerId = null;
        el.classList.remove('is-dragging');
        onEnd();
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    }

    // Liczy się przyrost kąta wokół środka pokrętła, nie położenie kursora.
    function bindRotary(el, onDelta, onBegin, onEnd) {
      let pointer = 0;
      let center = { x: 0, y: 0 };
      bindDrag(el, (event, isStart) => {
        if (isStart) {
          const box = el.getBoundingClientRect();
          center = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        }
        const dx = event.clientX - center.x;
        const dy = event.clientY - center.y;
        // Tuż przy środku kąt jest niestabilny, więc te ruchy pomijam.
        if (Math.hypot(dx, dy) < el.offsetWidth * 0.08) return;
        const now = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (!isStart) onDelta(wrap180(now - pointer));
        pointer = now;
      }, onBegin, onEnd);
    }

    bindRotary(knob, (delta) => {
      dragTarget += delta;
      if (reduced) applyReducedDrag();
    });

    // Suwaki zakresowe: wartość 0–100, uchwyt i rozjaśniony odcinek toru pokazują to samo.
    function createRange(el, { value, onChange }) {
      ['track', 'fill', 'thumb'].forEach((name) => {
        const part = document.createElement('span');
        part.className = `nh-slider__${name}`;
        el.append(part);
      });

      let target = clamp(value, 0, 100);
      let current = target;

      const paint = () => {
        el.style.setProperty('--v', (current / 100).toFixed(4));
        onChange(current);
      };

      const range = {
        get value() { return target; },
        set(next) {
          target = clamp(next, 0, 100);
          if (reduced) current = target;
          paint();
          wake();
        },
        tick(dt) {
          if (current === target) return;
          current += (target - current) * (1 - Math.exp(-dt * RANGE_EASE));
          if (Math.abs(target - current) < 0.05) current = target;
          paint();
        },
        settled: () => current === target,
        paint,
      };

      el.setAttribute('aria-valuemin', '0');
      el.setAttribute('aria-valuemax', '100');

      // Kliknięcie w tor przesuwa uchwyt w to miejsce, przeciąganie prowadzi go za kursorem.
      bindDrag(el, (event) => {
        const box = el.getBoundingClientRect();
        range.set(((event.clientX - box.left) / box.width) * 100);
      }, paint, paint);

      el.addEventListener('keydown', (event) => {
        const moves = { ArrowRight: RANGE_STEP, ArrowUp: RANGE_STEP, PageUp: RANGE_STEP * 2, ArrowLeft: -RANGE_STEP, ArrowDown: -RANGE_STEP, PageDown: -RANGE_STEP * 2 };
        if (moves[event.key]) {
          event.preventDefault();
          range.set(target + moves[event.key]);
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault();
          range.set(event.key === 'Home' ? 0 : 100);
        }
      });

      ranges.push(range);
      paint();
      return range;
    }

    // ── Światło ──

    const lightSlider = root.querySelector('.nh-slider--light');
    createRange(lightSlider, {
      value: settings.light ?? 50,
      onChange(value) {
        const t = value / 100;
        Object.entries(LIGHT_LEVELS).forEach(([name, levels]) => {
          root.style.setProperty(`--l-${name}`, sampleLevels(levels, t).toFixed(3));
        });
        spotsLevel = sampleLevels(LIGHT_LEVELS.spots, t);
        lightSlider.setAttribute('aria-valuenow', String(Math.round(value)));
        lightSlider.setAttribute('aria-valuetext', `Światło ${Math.round(value)}%`);
      },
    });

    // ── Muzyka ──

    const audioSlider = root.querySelector('.nh-slider--audio');
    const audioGroup = audioSlider.closest('.nh-group');
    const playBtn = root.querySelector('.nh-play');
    const audio = document.createElement('audio');
    audio.className = 'nh-audio';
    audio.preload = 'none';
    audio.loop = true;
    root.append(audio);

    // iOS nie pozwala zmieniać audio.volume, więc tam głośność idzie przez GainNode.
    audio.volume = 0.5;
    const volumeLocked = audio.volume !== 0.5;
    let gainNode = null;
    let audioUnavailable = !settings.audio;
    let volume = 0;

    const describeAudio = () => {
      const playing = !audio.paused && !audioUnavailable;
      const text = audioUnavailable ? 'brak pliku muzyki' : (playing ? 'odtwarzanie' : 'wstrzymane');
      audioSlider.setAttribute('aria-valuenow', String(Math.round(volume)));
      audioSlider.setAttribute('aria-valuetext', `Głośność ${Math.round(volume)}%, ${text}`);
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.setAttribute('aria-label', audioUnavailable ? 'Muzyka niedostępna' : (playing ? 'Wstrzymaj muzykę' : 'Włącz muzykę'));
    };

    const applyVolume = () => {
      // Słuch odbiera głośność logarytmicznie, więc kwadrat daje równomierną regulację.
      const level = (volume / 100) ** 2;
      if (gainNode) {
        gainNode.gain.value = level;
      } else {
        audio.volume = level;
      }
    };

    function connectGain() {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context || gainNode) return;
      const context = new Context();
      gainNode = context.createGain();
      context.createMediaElementSource(audio).connect(gainNode).connect(context.destination);
      context.resume();
      applyVolume();
    }

    function toggleAudio() {
      if (audioUnavailable) return;
      if (!audio.paused) {
        audio.pause();
        return;
      }
      if (volumeLocked) connectGain();
      audio.play().catch((error) => {
        if (error.name !== 'AbortError' && !audioUnavailable) console.error('Hero Banner: nie udało się odtworzyć muzyki.', error);
      });
    }

    const markUnavailable = () => {
      audioGroup.classList.remove('is-playing');
      audioGroup.classList.add('is-unavailable');
      playBtn.disabled = true;
      describeAudio();
    };

    audio.addEventListener('play', () => { audioGroup.classList.add('is-playing'); describeAudio(); });
    audio.addEventListener('pause', () => { audioGroup.classList.remove('is-playing'); describeAudio(); });
    audio.addEventListener('error', () => {
      audioUnavailable = true;
      console.error(`Hero Banner: nie można wczytać muzyki z ${settings.audio}`);
      markUnavailable();
    });
    if (settings.audio) {
      audio.src = settings.audio;
    } else {
      console.warn('Hero Banner: w hero-config.js nie ustawiono pliku muzyki.');
    }

    createRange(audioSlider, {
      value: settings.volume ?? 50,
      onChange(value) {
        volume = value;
        applyVolume();
        describeAudio();
      },
    });
    if (audioUnavailable) markUnavailable();

    // Ikona głośnika włącza i wstrzymuje muzykę; na suwaku to samo robi Enter lub spacja.
    playBtn.addEventListener('click', toggleAudio);
    audioSlider.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleAudio();
      }
    });

    // Galeria: przesunięcie palcem lub myszą o szerokość panelu to jedno zdjęcie.
    let stageX = 0;
    bindDrag(stage, (event, isStart) => {
      if (!isStart) {
        dragTarget -= ((event.clientX - stageX) / stage.offsetWidth) * step;
        if (reduced) applyReducedDrag();
      }
      stageX = event.clientX;
    });

    function applyReducedDrag() {
      angle = dragTarget;
      render();
    }

    knob.addEventListener('keydown', (event) => {
      const moves = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 };
      if (moves[event.key]) {
        event.preventDefault();
        goBy(moves[event.key]);
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        const wanted = event.key === 'Home' ? 0 : count - 1;
        goBy(wrap180((wanted - active) * step) / step);
      }
    });

    // ── Start ──

    render();
    setAuto(autoOn);

    // Pozostałe zdjęcia dociągam dopiero po załadowaniu strony, żeby nie opóźniać pierwszego.
    const loadRest = () => faces.forEach((face) => {
      const img = face.querySelector('img');
      if (img) img.loading = 'eager';
    });
    const whenIdle = window.requestIdleCallback || ((fn) => setTimeout(fn, 400));
    if (document.readyState === 'complete') {
      whenIdle(loadRest);
    } else {
      window.addEventListener('load', () => whenIdle(loadRest), { once: true });
    }
  }

  // Na telefonie (≤ 767 px) bryły 3D nie uruchamiam — jest lżejsza karuzela z js/mobile.js.
  // Gdy ekran zrobi się szeroki (obrót tabletu, zmiana okna), startuje wersja desktopowa.
  const mobileMq = matchMedia('(max-width: 767px)');
  const boot = () => document.querySelectorAll('[data-nh-hero]:not(.nh--booted)').forEach((root) => {
    root.classList.add('nh--booted');
    initHero(root);
  });
  if (!mobileMq.matches) {
    boot();
  } else if (mobileMq.addEventListener) {
    const onChange = (event) => {
      if (event.matches) return;
      mobileMq.removeEventListener('change', onChange);
      boot();
    };
    mobileMq.addEventListener('change', onChange);
  }
})();
