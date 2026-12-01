document.addEventListener('DOMContentLoaded', async () => {
  const slug = new URLSearchParams(location.search).get('slug');
  const trips = await Kamtali.trips();
  const trip = trips.find(item => item.slug === slug);
  const root = document.getElementById('tripDetail');
  if (!trip) { root.innerHTML = '<h1>Viaje no encontrado</h1><a href="viajes.html">Volver al catálogo</a>'; return; }
  const confirmed = trip.date_status === 'confirmada' && Boolean(trip.departure_date);
  const dateText = trip.date_label || (confirmed ? new Date(trip.departure_date).toLocaleDateString('es-MX', {dateStyle:'long'}) : 'Fecha por confirmar');
  const countdown = `<div class="kt-countdown-panel" data-countdown="${confirmed ? String(trip.departure_date).replace(/"/g,'&quot;') : ''}" data-confirmed="${confirmed ? 'true' : 'false'}"></div>`;
  root.innerHTML = `
    <a href="viajes.html" class="kt-back">← Volver a viajes</a>
    <img class="kt-detail-cover" src="${trip.image_url || 'assets/kamtali-bco.png'}" alt="${trip.title}">
    <div class="kt-detail-grid">
      <section><span class="kt-pill">${trip.category || 'Viaje'}</span><h1>${trip.title}</h1>
        <p class="kt-muted">${dateText}</p><p>${trip.summary || ''}</p>
        <h2>Sobre esta experiencia</h2><p>Solicita a nuestro equipo el itinerario detallado, hospedaje, transportación, actividades incluidas, políticas y recomendaciones para preparar tu viaje.</p>
        <h2>Antes de reservar</h2><ul><li>Confirma disponibilidad y precio vigente.</li><li>Consulta condiciones de pago y cancelación.</li><li>Los servicios incluidos se detallan en tu cotización.</li></ul>
      </section>
      <aside class="kt-book-card"><p class="eyebrow">INVERSIÓN POR PERSONA</p><strong class="kt-price">${Kamtali.formatMoney(trip.price)} MXN</strong>
        <p class="kt-muted">${trip.date_status === 'probable' ? 'Precio estimado y fecha probable. Sujetos a confirmación.' : 'Consulta disponibilidad con un agente.'}</p>
        ${countdown}<p><b>${trip.available_spots ?? 'Consultar'}</b> lugares disponibles</p>
        <a class="kt-button" target="_blank" rel="noopener" href="https://wa.me/525615999821?text=${encodeURIComponent('Hola Kamtali Travel, quiero información del viaje ' + trip.title + '.')}">Solicitar itinerario y reservar</a>
      </aside>
    </div>`;
  if (window.KamtaliCountdown) window.KamtaliCountdown.init(root);
});
