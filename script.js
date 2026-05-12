const burgerBtn  = document.getElementById('burger-btn');
const mobileMenu  = document.getElementById('mobile-menu');
const closeMenuBtn = document.getElementById('close-menu-btn');
const overlay      = document.getElementById('overlay');
const mobileLinks  = document.querySelectorAll('.mobile-menu__link');
const itemsGrid    = document.getElementById('items-grid');
const loader       = document.getElementById('loader');
const filterBtns   = document.querySelectorAll('.filter-btn');

function openMenu() {
  mobileMenu.classList.add('is-open');
  overlay.classList.add('is-visible');
  document.body.classList.add('no-scroll');
  burgerBtn.classList.add('is-active');
  burgerBtn.setAttribute('aria-expanded', 'true');
  mobileMenu.setAttribute('aria-hidden', 'false');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeMenu() {
  mobileMenu.classList.remove('is-open');
  overlay.classList.remove('is-visible');
  document.body.classList.remove('no-scroll');
  burgerBtn.classList.remove('is-active');
  burgerBtn.setAttribute('aria-expanded', 'false');
  mobileMenu.setAttribute('aria-hidden', 'true');
  overlay.setAttribute('aria-hidden', 'true');
}

burgerBtn.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.contains('is-open');
  if (isOpen) {
    closeMenu();
  } else {
    openMenu();
  }
});

closeMenuBtn.addEventListener('click', closeMenu);

overlay.addEventListener('click', closeMenu);

mobileLinks.forEach(link => {
  link.addEventListener('click', closeMenu);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
    closeMenu();
    burgerBtn.focus();
  }
});

function buildCardHTML(item) {
  const badgeClass = item.category === 'cheap' ? 'product-card__badge--cheap'
    : item.category === 'sport' ? 'product-card__badge--sport'
    : '';

  const badgeLabel = item.category === 'cheap' ? 'Бюджетне'
    : item.category === 'sport' ? 'Спорт'
    : 'Преміум';

  const stockLabel = item.inStock
    ? '<span class="product-card__stock">● В наявності</span>'
    : '<span class="product-card__stock product-card__stock--out">● Немає в наявності</span>';

  return `
    <article class="product-card" data-category="${item.category}" data-id="${item.id}">
      <div class="product-card__img-wrap">
        <span class="product-card__badge ${badgeClass}">${badgeLabel}</span>
        <button class="like-btn" aria-label="Додати до улюблених" aria-pressed="false">♡</button>
        <img src="${item.image}" alt="${item.title}" loading="lazy">
      </div>
      <div class="product-card__body">
        <h3 class="product-card__title">${item.title}</h3>
        ${stockLabel}
        <p class="product-card__price">${item.price.toLocaleString('uk-UA')} <span>грн</span></p>
        <div class="product-card__actions">
          <button class="card-buy-btn" ${!item.inStock ? 'disabled' : ''}>
            ${item.inStock ? 'Купити' : 'Немає в наявності'}
          </button>
        </div>
      </div>
    </article>
  `;
}

async function loadProducts() {
  loader.classList.add('is-visible');
  itemsGrid.innerHTML = '';

  try {
    const response = await fetch('data.json');

    if (!response.ok) {
      throw new Error(`HTTP помилка: ${response.status}`);
    }

    const data = await response.json();

    itemsGrid.innerHTML = data.map(item => buildCardHTML(item)).join('');

    setupLikeButtons();
    setupBuyButtons();

  } catch (error) {
    itemsGrid.innerHTML = `
      <div class="error-msg">
        <p>⚠Не вдалося завантажити товари.</p>
        <p>Спробуйте оновити сторінку або перевірте з'єднання.</p>
      </div>
    `;
    console.error('Помилка завантаження даних:', error);
  } finally {
    loader.classList.remove('is-visible');
  }
}

function filterCards(filter) {
  const allCards = document.querySelectorAll('.product-card');

  allCards.forEach(card => {
    if (filter === 'all' || card.dataset.category === filter) {
      card.classList.remove('is-hidden');
    } else {
      card.classList.add('is-hidden');
    }
  });
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('filter-btn--active'));
    btn.classList.add('filter-btn--active');
    filterCards(btn.dataset.filter);
  });
});

function setupLikeButtons() {
  const likeBtns = document.querySelectorAll('.like-btn');
  likeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      btn.classList.toggle('is-active');
      const isActive = btn.classList.contains('is-active');
      btn.textContent = isActive ? '♥' : '♡';
      btn.setAttribute('aria-pressed', String(isActive));
      btn.setAttribute('aria-label', isActive ? 'Видалити з улюблених' : 'Додати до улюблених');
    });
  });
}

function setupBuyButtons() {
  const buyBtns = document.querySelectorAll('.card-buy-btn:not([disabled])');
  buyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.clicked) return;
      btn.dataset.clicked = 'true';
      const original = btn.textContent;
      btn.textContent = '✓ Додано';
      btn.style.background = '#1a7a3b';
      btn.disabled = true;

      setTimeout(() => {
        btn.textContent = original;
        btn.style.background = '';
        btn.disabled = false;
        delete btn.dataset.clicked;
      }, 1500);
    });
  });
}

function setupForm(form, successText) {
  if (!form) return;

  const submitBtn = form.querySelector('[type="submit"]');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.querySelectorAll('input, textarea').forEach(input => {
        input.reportValidity();
      });
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');

    setTimeout(() => {
      submitBtn.classList.remove('is-loading');
      submitBtn.querySelector('.btn__text').textContent = successText;
      submitBtn.style.background = '#1a7a3b';

      form.reset();

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.style.background = '';
        submitBtn.querySelector('.btn__text').textContent =
          submitBtn.dataset.originalText || 'Відправити';
      }, 3000);
    }, 1200);
  });

  const btnText = submitBtn.querySelector('.btn__text');
  if (btnText) submitBtn.dataset.originalText = btnText.textContent;
}

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();

  setupForm(document.getElementById('contact-form'), 'Надіслано');

  setupForm(document.getElementById('register-form'), 'Зареєстровано');
});