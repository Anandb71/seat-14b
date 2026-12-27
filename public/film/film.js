// The same film in eleven languages. Each button is a link to a film of its own, so it also works without this file.
// With it the film goes on at the same second, and /film/?speak=hi begins in Hindi.
const video = document.querySelector('video'), row = document.querySelector('.tongues');
const first = [...video.children].map((x) => x.cloneNode()); // the original, in two sizes

function speak(link, { play = !video.paused, at = video.currentTime } = {}) {
  const lang = link.lang;
  for (const a of row.children) a.toggleAttribute('aria-current', a === link);
  if (link === row.firstElementChild) video.replaceChildren(...first.map((x) => x.cloneNode()));
  else {
    const film = document.createElement('source'), words = document.createElement('track');
    film.src = link.href;
    film.type = 'video/mp4';
    Object.assign(words, { kind: 'subtitles', src: link.href.replace(/mp4$/, 'vtt'), srclang: lang, label: link.textContent });
    video.replaceChildren(film, words);
  }
  video.load();
  if (at) video.addEventListener('loadedmetadata', () => { video.currentTime = at; }, { once: true });
  if (play) video.play().catch(() => {}); // a phone that saves power says no, and then there is still the button
  history.replaceState(null, '', link === row.firstElementChild ? '/film/' : `/film/?speak=${lang}`);
}

row.addEventListener('click', (e) => {
  const link = e.target.closest('a');
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return; // a new tab gets the film itself
  e.preventDefault();
  speak(link, { play: true });
});
const wanted = new URLSearchParams(location.search).get('speak');
const link = [...row.children].find((a) => a.lang === wanted);
if (link) speak(link, { play: false, at: 0 });
