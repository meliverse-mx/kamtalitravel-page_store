document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('shopProductGrid');
  const search = document.getElementById('shopSearch');
  const productType = document.getElementById('shopProductType');
  const tripType = document.getElementById('shopTripType');
  const clear = document.getElementById('clearShopFilters');
  const count = document.getElementById('shopResultsCount');
  if (!grid || !search || !productType || !tripType) return;

  const cards = [...grid.querySelectorAll('.product-card')];
  function applyFilters() {
    const term = search.value.trim().toLocaleLowerCase('es-MX');
    let visible = 0;
    cards.forEach(card => {
      const name = card.querySelector('.product-title')?.textContent.trim().toLocaleLowerCase('es-MX') || '';
      const description = card.querySelector('.product-desc')?.textContent.trim().toLocaleLowerCase('es-MX') || '';
      const category = card.dataset.productCategory || '';
      const tripTypes = (card.dataset.tripTypes || 'universal').split(/\s+/);
      const matchesName = !term || `${name} ${description}`.includes(term);
      const matchesCategory = !productType.value || category === productType.value;
      const matchesTrip = !tripType.value || tripTypes.includes(tripType.value) || tripTypes.includes('universal');
      const show = matchesName && matchesCategory && matchesTrip;
      card.hidden = !show;
      if (show) visible++;
    });
    count.textContent = `${visible} ${visible === 1 ? 'producto encontrado' : 'productos encontrados'}`;
  }
  [search, productType, tripType].forEach(control => {
    control.addEventListener('input', applyFilters);
    control.addEventListener('change', applyFilters);
  });
  clear?.addEventListener('click', () => {
    search.value = '';
    productType.value = '';
    tripType.value = '';
    applyFilters();
  });
  applyFilters();
});
