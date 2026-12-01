document.addEventListener('DOMContentLoaded', async () => {
  const trips = await Kamtali.trips();
  const wrap = document.getElementById('allTrips');
  const search = document.getElementById('tripSearch');
  const cat = document.getElementById('tripCategory');
  const date = document.getElementById('tripDate');
  const price = document.getElementById('tripPrice');
  const empty = document.getElementById('emptyTrips');
  const count = document.getElementById('tripResultsCount');
  const label = { nacional: 'Nacionales', internacional: 'Internacionales', tematico: 'Temáticos', crucero: 'Cruceros' };

  const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  function card(t) {
    const dateText = t.date_status === 'confirmada' && t.departure_date
      ? new Date(t.departure_date).toLocaleDateString('es-MX', { dateStyle: 'long' })
      : (t.date_label || (t.date_status === 'probable' ? 'Fecha probable' : 'Fecha por confirmar'));
    const priceLabel = t.price_label || Kamtali.formatMoney(t.price);
    const spots = Number.isFinite(Number(t.available_spots)) ? `${t.available_spots} lugares disponibles` : 'Consulta disponibilidad';
    const countdown = t.date_status === 'confirmada' && t.departure_date ? `<div class="kt-countdown-panel" data-countdown="${escapeHTML(t.departure_date)}" data-confirmed="true"></div>` : '';
    return `<article class="kt-trip-card">
      <img src="${escapeHTML(t.image_url || 'assets/kamtali-bco.png')}" alt="${escapeHTML(t.title)}" loading="lazy">
      <div class="kt-card-body">
        <span class="kt-pill">${escapeHTML(label[t.category] || t.category || 'Viaje')}</span>
        <h3>${escapeHTML(t.title)}</h3>
        <p class="kt-muted">${escapeHTML(dateText)}</p>
        <strong class="kt-price">${escapeHTML(priceLabel)} <small>MXN / persona</small></strong>
        <p>${escapeHTML(t.summary || '')}</p>
        <p class="kt-muted">${escapeHTML(spots)}</p>
        ${countdown}
        <a class="kt-button" href="viaje.html?slug=${encodeURIComponent(t.slug)}">Conocer viaje</a>
      </div>
    </article>`;
  }

  function renderFiltered() {
    const term = search.value.trim().toLocaleLowerCase('es-MX');
    const list = trips.filter(t =>
      (!cat.value || t.category === cat.value) &&
      (!date.value || t.date_status === date.value) &&
      (!price.value || Number(t.price) <= Number(price.value)) &&
      (!term || `${t.title} ${t.summary || ''}`.toLocaleLowerCase('es-MX').includes(term))
    );
    wrap.innerHTML = list.map(card).join('');
    empty.hidden = list.length > 0;
    if (count) count.textContent = `${list.length} ${list.length === 1 ? 'viaje encontrado' : 'viajes encontrados'}`;
  }

  [search, cat, date, price].forEach(el => {
    el.addEventListener('input', renderFiltered);
    el.addEventListener('change', renderFiltered);
  });
  renderFiltered();

  // Carruseles independientes por categoría: no reemplazan ni alteran los filtros.
  const sections = document.getElementById('categorySections');
  sections.innerHTML = Object.entries(label).map(([key, title]) => {
    const items = trips.filter(t => t.category === key);
    if (!items.length) return '';
    return `<section class="kt-category" aria-label="Viajes ${title}">
      <div class="kt-section-title">
        <div><p class="eyebrow">DESCUBRE NUEVOS DESTINOS</p><h2>${title}</h2><p class="kt-muted">Una selección de experiencias Kamtali</p></div>
        <div class="kt-carousel-controls">
          <button class="kt-round" data-scroll="${key}" data-direction="-1" aria-label="Ver anteriores de ${title}">←</button>
          <button class="kt-round" data-scroll="${key}" data-direction="1" aria-label="Ver siguientes de ${title}">→</button>
        </div>
      </div>
      <div class="kt-carousel" id="rail-${key}">${items.map(card).join('')}</div>
    </section>`;
  }).join('');

  if (window.KamtaliCountdown) window.KamtaliCountdown.init(document);

  sections.querySelectorAll('[data-scroll]').forEach(button => {
    button.addEventListener('click', () => {
      const rail = document.getElementById(`rail-${button.dataset.scroll}`);
      rail?.scrollBy({ left: Number(button.dataset.direction) * Math.max(300, rail.clientWidth * 0.8), behavior: 'smooth' });
    });
  });
});
