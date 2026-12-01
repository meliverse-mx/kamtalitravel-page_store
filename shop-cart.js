document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.product-card').forEach(card => {
    const name = card.querySelector('.product-title')?.textContent.trim();
    const priceText = card.querySelector('.product-price')?.textContent || '';
    const price = Number(priceText.replace(/[^0-9.]/g, ''));
    const image = card.querySelector('img')?.src || '';
    const id = card.dataset.productId || name?.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!name || !price || !id) return;
    const btn = document.createElement('button');
    btn.className = 'kt-button kt-add-cart';
    btn.textContent = 'Agregar al carrito';
    btn.dataset.addProduct = '';
    btn.dataset.id = id;
    btn.dataset.name = name;
    btn.dataset.price = price;
    btn.dataset.image = image;
    btn.dataset.slug = id;
    card.querySelector('.product-bottom')?.appendChild(btn);
  });
});
