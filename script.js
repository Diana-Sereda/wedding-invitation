// Время сбора гостей по местному времени усадьбы (UTC+3).
const weddingDate = new Date('2027-08-07T15:30:00+03:00');
const links = {
  map: '',
  rsvp: '',
};

for (const [id, url] of Object.entries(links)) {
  if (!url) continue;
  const button = document.getElementById(id);
  button.href = url;
  button.removeAttribute('aria-disabled');
  button.target = '_blank';
  button.rel = 'noopener noreferrer';
}

for (const frame of document.querySelectorAll('[data-photo]')) {
  const photo = new Image();
  photo.alt = frame.textContent.trim();
  photo.onload = () => frame.replaceChildren(photo);
  photo.src = 'photos/' + frame.dataset.photo;
}

const countdownUnits = {
  days: { one: 'день', few: 'дня', many: 'дней' },
  hours: { one: 'час', few: 'часа', many: 'часов' },
  minutes: { one: 'минута', few: 'минуты', many: 'минут' },
  seconds: { one: 'секунда', few: 'секунды', many: 'секунд' },
};
const pluralRules = new Intl.PluralRules('ru');
const clockFields = Object.entries(countdownUnits).map(([id, forms]) => ({
  number: document.getElementById(id),
  label: document.getElementById(id + '-label'),
  forms,
}));

function updateCountdown() {
  const seconds = Math.max(0, Math.ceil((weddingDate - Date.now()) / 1000));
  const values = [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
  clockFields.forEach((field, index) => {
    const value = values[index];
    field.number.textContent = String(value).padStart(2, '0');
    field.label.textContent = field.forms[pluralRules.select(value)];
  });
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Keep sections visible without JavaScript or when reduced motion is requested.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !motionPreference.matches) {
  const sections = document.querySelectorAll('main > section');
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      // Sections leaving through the top stay visible for the return scroll.
      const visible = entry.isIntersecting || entry.boundingClientRect.top < 0;
      entry.target.classList.toggle('is-visible', visible);
    }
  }, { rootMargin: '0px 0px -48px 0px', threshold: 0 });

  for (const section of sections) {
    section.classList.toggle('is-visible',
      section.getBoundingClientRect().top < window.innerHeight - 48);
    section.classList.add('scroll-reveal');
    revealObserver.observe(section);
  }
}

if ('IntersectionObserver' in window && !motionPreference.matches) {
  const schedule = document.querySelector('.schedule');
  const events = [...schedule.querySelectorAll(':scope > .event')];
  const activeEvents = new Set();
  const pendingReveals = new Map();

  function updateLine() {
    const lastVisible = Math.max(-1, ...activeEvents);
    schedule.style.setProperty('--line-progress',
      (lastVisible + 1) / events.length);
    schedule.classList.toggle('timing-complete',
      lastVisible === events.length - 1);
  }

  schedule.classList.add('timing-line');
  const timingObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const event = entry.target;
      const index = events.indexOf(event);
      const visible = entry.isIntersecting || entry.boundingClientRect.top < 0;
      clearTimeout(pendingReveals.get(event));

      if (visible) {
        pendingReveals.set(event, setTimeout(() => {
          event.classList.add('timing-visible');
          activeEvents.add(index);
          updateLine();
        }, index * 140));
      } else {
        event.classList.remove('timing-visible');
        activeEvents.delete(index);
        updateLine();
      }
    }
  }, { rootMargin: '0px 0px -48px 0px', threshold: 0 });

  for (const event of events) {
    event.classList.add('timing-reveal');
    timingObserver.observe(event);
  }
}
