/* ============================================================
   MEUBEL HOUSE — main.js  v2
   Cart · Search · Wishlist · Filters · Checkout · Animations
   ============================================================ */

(function () {
  'use strict';

  /* ══════════════════════════════════════════════════════════
     PRODUCT CATALOGUE (used for search)
  ══════════════════════════════════════════════════════════ */
  const PRODUCTS = [
    { name: 'Aria Accent Chair',  category: 'Accent Chairs', price: '£1,290', image: 'prod_chair.png',  url: 'product.html' },
    { name: 'Lune Modular Sofa',  category: 'Sofas',         price: '£4,850', image: 'prod_sofa.png',   url: 'product.html' },
    { name: 'Soleil Floor Lamp',  category: 'Lighting',      price: '£680',   image: 'prod_lamp.png',   url: 'product.html' },
    { name: 'Calco Marble Table', category: 'Tables',        price: '£890',   image: 'prod_table.png',  url: 'product.html' },
    { name: 'Ficus Lyrata in Pot',category: 'Plants',        price: '£145',   image: 'prod_plant.png',  url: 'product.html' },
    { name: 'Ossian Dining Chair',category: 'Dining Chairs', price: '£780',   image: 'prod_chair.png',  url: 'product.html' },
    { name: 'Petra 2-Seat Sofa',  category: 'Sofas',         price: '£3,200', image: 'prod_sofa.png',   url: 'product.html' },
    { name: 'Demi Table Lamp',    category: 'Lighting',      price: '£320',   image: 'prod_lamp.png',   url: 'product.html' },
  ];

  /* ══════════════════════════════════════════════════════════
     STATE
  ══════════════════════════════════════════════════════════ */
  let cart     = JSON.parse(localStorage.getItem('mh_cart') || '[]');
  let wishlist = JSON.parse(localStorage.getItem('mh_wish') || '[]');
  let cartOpen = false;

  function saveCart()     { localStorage.setItem('mh_cart', JSON.stringify(cart)); }
  function saveWishlist() { localStorage.setItem('mh_wish', JSON.stringify(wishlist)); }

  /* ══════════════════════════════════════════════════════════
     NAV SCROLL & ROOMS JUMP
  ══════════════════════════════════════════════════════════ */
  const nav = document.getElementById('nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  // Handle Rooms click directly
  const roomsLink = document.getElementById('roomsLink');
  function jumpToRooms() {
    const target = document.getElementById('ranges');
    if (!target) return;
    
    // Disable smooth scroll temporarily for instant jump
    document.documentElement.style.scrollBehavior = 'auto';
    
    // Jump exact position minus nav height
    const navH = nav ? nav.offsetHeight : 72;
    window.scrollTo(0, target.offsetTop - navH);
    
    // Update active underline (cursor)
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    if (roomsLink) roomsLink.classList.add('active');
    
    // Restore smooth scroll
    setTimeout(() => { document.documentElement.style.scrollBehavior = ''; }, 50);
  }

  const rangeButtons = document.querySelectorAll('a[href="#ranges"]');
  rangeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // If we are on the page containing ranges
      if (document.getElementById('ranges')) {
        e.preventDefault();
        history.pushState(null, null, '#ranges');
        jumpToRooms();
      }
    });
  });

  // Handle load direct to hash
  if (window.location.hash === '#ranges') {
    setTimeout(jumpToRooms, 10);
  }

  /* ══════════════════════════════════════════════════════════
     CART — RENDER & UI
  ══════════════════════════════════════════════════════════ */
  const cartSidebar  = document.getElementById('cartSidebar');
  const cartOverlay  = document.getElementById('cartOverlay');
  const cartCountEl  = document.getElementById('cartCount');
  const cartItemsEl  = document.getElementById('cartItems');
  const cartTotalEl  = document.getElementById('cartTotal');

  function openCart() {
    if (!cartSidebar) return;
    cartSidebar.classList.add('open');
    cartOverlay && cartOverlay.classList.add('open');
    cartOpen = true;
    /* Always switch to Cart tab when opening */
    switchCartTab('cart-tab');
  }
  function closeCart() {
    if (!cartSidebar) return;
    cartSidebar.classList.remove('open');
    cartOverlay && cartOverlay.classList.remove('open');
    cartOpen = false;
  }

  document.getElementById('openCart')  && document.getElementById('openCart').addEventListener('click', openCart);
  document.getElementById('closeCart') && document.getElementById('closeCart').addEventListener('click', closeCart);
  cartOverlay && cartOverlay.addEventListener('click', closeCart);

  function parsePence(priceStr) {
    const n = parseFloat((priceStr || '').replace(/[^0-9.]/g, ''));
    return isNaN(n) ? 0 : n;
  }

  function renderCart() {
    if (!cartItemsEl) return;
    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="cart-empty">
          <p>Your cart is empty.</p>
          <a href="shop.html" class="btn-primary" style="margin:0 auto;width:fit-content;">Shop Now</a>
        </div>`;
    } else {
      cartItemsEl.innerHTML = cart.map((item, i) => `
        <div class="cart-item">
          <div class="cart-item-img"><img src="${item.image}" alt="${item.name}"/></div>
          <div style="flex:1;min-width:0;">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-cat">${item.category}</div>
            <div class="cart-item-price">${item.price}</div>
          </div>
          <button class="cart-item-remove" data-index="${i}" aria-label="Remove">✕</button>
        </div>`).join('');

      cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', () => {
          cart.splice(+btn.dataset.index, 1);
          saveCart();
          updateCartUI();
        });
      });
    }

    if (cartTotalEl) {
      const total = cart.reduce((s, item) => s + parsePence(item.price), 0);
      cartTotalEl.textContent = '£' + total.toLocaleString('en-GB', { minimumFractionDigits: 0 });
    }
  }

  function updateCartUI() {
    renderCart();
    if (cartCountEl) {
      const count = cart.length;
      cartCountEl.textContent = count;
      cartCountEl.classList.toggle('visible', count > 0);
      cartCountEl.classList.add('pulse');
      setTimeout(() => cartCountEl.classList.remove('pulse'), 500);
    }
  }

  /* ──────────────────────────────────────────────────────────
     CART TABS (Cart ↔ Orders)
  ────────────────────────────────────────────────────────── */
  function switchCartTab(tabId) {
    document.querySelectorAll('.cart-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.cart-tab-panel').forEach(p => p.style.display = 'none');
    const activeTab = document.querySelector(`.cart-tab[data-tab="${tabId}"]`);
    const activePanel = document.getElementById(tabId);
    if (activeTab) activeTab.classList.add('active');
    if (activePanel) activePanel.style.display = 'flex';
    if (tabId === 'orders-tab') renderOrders();
  }
  document.querySelectorAll('.cart-tab').forEach(tab => {
    tab.addEventListener('click', () => switchCartTab(tab.dataset.tab));
  });
  /* Ensure cart-tab panel is flex on init */
  const cartTabPanel = document.getElementById('cart-tab');
  if (cartTabPanel) cartTabPanel.style.display = 'flex';

  /* ══════════════════════════════════════════════════════════
     CHECKOUT MODAL
  ══════════════════════════════════════════════════════════ */
  const checkoutModal = document.getElementById('checkoutModal');
  const checkoutBtn   = document.getElementById('checkoutBtn');
  const checkoutClose = document.getElementById('checkoutModalClose');
  const checkoutSum   = document.getElementById('checkoutSummary');
  const placeOrderBtn = document.getElementById('placeOrderBtn');

  function openCheckout() {
    if (!checkoutModal || cart.length === 0) return;
    if (cartOpen) closeCart();

    /* Render summary */
    if (checkoutSum) {
      const total = cart.reduce((s, item) => s + parsePence(item.price), 0);
      const items = cart.map(item => `
        <div class="checkout-summary-item">
          <span class="item-name">${item.name}</span>
          <span class="item-price">${item.price}</span>
        </div>`).join('');
      checkoutSum.innerHTML = items + `
        <div class="checkout-total">
          <span>Total</span>
          <span>£${total.toLocaleString('en-GB', { minimumFractionDigits: 0 })}</span>
        </div>`;
    }

    if (placeOrderBtn) placeOrderBtn.style.display = '';
    checkoutModal.classList.add('open');
  }

  function closeCheckout() {
    checkoutModal && checkoutModal.classList.remove('open');
  }

  checkoutBtn  && checkoutBtn.addEventListener('click', openCheckout);
  checkoutClose && checkoutClose.addEventListener('click', closeCheckout);
  checkoutModal && checkoutModal.addEventListener('click', e => {
    if (e.target === checkoutModal) closeCheckout();
  });

  if (placeOrderBtn) {
    placeOrderBtn.addEventListener('click', () => {
      if (cart.length === 0) return;

      /* Save order to localStorage */
      const orders = JSON.parse(localStorage.getItem('mh_orders') || '[]');
      const orderId = 'MH-' + Date.now().toString(36).toUpperCase();
      const now = new Date();
      /* Expected delivery: 5-7 business days */
      const deliveryDate = new Date(now);
      deliveryDate.setDate(deliveryDate.getDate() + 5 + Math.floor(Math.random() * 3));
      const deliveryStr = deliveryDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

      orders.unshift({
        id: orderId,
        date: now.toISOString(),
        items: [...cart],
        total: cart.reduce((s, i) => s + parsePence(i.price), 0),
        status: 'processing',
        deliveryDate: deliveryStr
      });
      localStorage.setItem('mh_orders', JSON.stringify(orders));

      /* Show success */
      if (checkoutSum) {
        checkoutSum.innerHTML = `
          <div class="checkout-success">
            <span class="success-icon">🎉</span>
            <h3>Order Placed!</h3>
            <p>Order <strong>${orderId}</strong> confirmed.<br/>Expected delivery: <strong>${deliveryStr}</strong></p>
          </div>`;
      }
      placeOrderBtn.style.display = 'none';

      /* Clear cart */
      cart = [];
      saveCart();
      updateCartUI();

      /* Auto-close after 3s */
      setTimeout(closeCheckout, 3500);
    });
  }

  /* ══════════════════════════════════════════════════════════
     ORDERS RENDER
  ══════════════════════════════════════════════════════════ */
  function renderOrders() {
    const listEl = document.getElementById('ordersList');
    if (!listEl) return;
    const orders = JSON.parse(localStorage.getItem('mh_orders') || '[]');

    if (orders.length === 0) {
      listEl.innerHTML = `
        <div class="orders-empty">
          <p>No orders yet.</p>
          <span style="font-size:0.75rem;">Your placed orders will appear here.</span>
        </div>`;
      return;
    }

    const statusLabels = { processing: 'Processing', dispatched: 'Dispatched', delivered: 'Delivered' };
    listEl.innerHTML = orders.map(order => {
      const orderDate = new Date(order.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      const itemsHTML = order.items.map(item => `
        <div class="order-item-row">
          <span>${item.name}</span>
          <span>${item.price}</span>
        </div>`).join('');
      return `
        <div class="order-card">
          <div class="order-card-header">
            <span class="order-id">${order.id} · ${orderDate}</span>
            <span class="order-status ${order.status}">${statusLabels[order.status] || order.status}</span>
          </div>
          <div class="order-items-list">${itemsHTML}</div>
          <div class="order-card-footer">
            <div class="order-delivery">
              <span class="order-delivery-icon">🚚</span>
              <span>Est. delivery: <strong>${order.deliveryDate}</strong></span>
            </div>
            <div class="order-total-row">£${order.total.toLocaleString('en-GB')}</div>
          </div>
        </div>`;
    }).join('');
  }


  function launchParticles(originEl) {
    const cartBtn = document.getElementById('openCart');
    if (!cartBtn || !originEl) return;
    const cartR  = cartBtn.getBoundingClientRect();
    const origR  = originEl.getBoundingClientRect();
    const startX = origR.left + origR.width  / 2;
    const startY = origR.top  + origR.height / 2;
    const endX   = cartR.left + cartR.width  / 2;
    const endY   = cartR.top  + cartR.height / 2;

    for (let i = 0; i < 10; i++) {
      const p = document.createElement('div');
      p.className = 'cart-particle';
      const jitter = () => (Math.random() - 0.5) * 60;
      p.style.cssText = `left:${startX}px;top:${startY}px;`;
      document.body.appendChild(p);
      const delay = i * 35;
      setTimeout(() => {
        p.style.transition = `all ${0.55 + Math.random() * 0.25}s cubic-bezier(0.4,0,0.2,1)`;
        p.style.left    = (endX + jitter()) + 'px';
        p.style.top     = (endY + jitter()) + 'px';
        p.style.opacity = '0';
        p.style.transform = 'translate(-50%,-50%) scale(0)';
      }, delay);
      setTimeout(() => p.remove(), delay + 900);
    }
  }

  /* ══════════════════════════════════════════════════════════
     ADD TO CART  (instant — no setTimeout delay)
  ══════════════════════════════════════════════════════════ */
  function addToCart(data, cardEl) {
    cart.push({
      name:     data.name,
      category: data.category || 'Furniture',
      price:    data.price,
      image:    data.image || 'prod_chair.png'
    });
    saveCart();

    const imgWrap = cardEl ? cardEl.querySelector('.product-img-wrap') : null;
    if (imgWrap) {
      imgWrap.classList.add('adding');
      setTimeout(() => imgWrap.classList.remove('adding'), 650);
      launchParticles(imgWrap);
    }

    updateCartUI();
    openCart(); /* Open immediately — no delay */
  }

  /* Wire every .quick-add button */
  document.querySelectorAll('.quick-add').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      addToCart({
        name:     btn.dataset.name     || 'Item',
        category: btn.dataset.category || 'Furniture',
        price:    btn.dataset.price    || '£0',
        image:    btn.dataset.image    || ''
      }, btn.closest('.product-card'));
    });
  });

  /* Product page add-to-cart (plain btn, not truck) */
  const addBtn = document.querySelector('.product-add-btn');
  addBtn && addBtn.addEventListener('click', () => {
    addToCart({
      name:     addBtn.dataset.name     || 'Product',
      category: addBtn.dataset.category || 'Furniture',
      price:    addBtn.dataset.price    || '£0',
      image:    addBtn.dataset.image    || ''
    }, null);
    const imgWrap = document.querySelector('.gallery-main');
    if (imgWrap) launchParticles(imgWrap);
    updateCartUI();
    openCart();
  });

  /* Initialize cart count from localStorage */
  updateCartUI();

  /* ══════════════════════════════════════════════════════════
     WISHLIST
  ══════════════════════════════════════════════════════════ */
  const wishlistToast = document.getElementById('wishlistToast');
  let wishToastTimer;

  function showWishToast(msg) {
    if (!wishlistToast) return;
    wishlistToast.textContent = msg;
    wishlistToast.classList.add('show');
    clearTimeout(wishToastTimer);
    wishToastTimer = setTimeout(() => wishlistToast.classList.remove('show'), 2400);
  }

  function initWishlistButtons() {
    document.querySelectorAll('.product-wishlist').forEach(btn => {
      const name = btn.dataset.name || btn.closest('[data-name]')?.dataset.name || 'Item';
      /* Set initial active state */
      if (wishlist.includes(name)) btn.classList.add('active');
      btn.textContent = wishlist.includes(name) ? '♥' : '♡';

      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        if (wishlist.includes(name)) {
          wishlist = wishlist.filter(n => n !== name);
          btn.classList.remove('active');
          btn.textContent = '♡';
          showWishToast(`Removed "${name}" from wishlist`);
        } else {
          wishlist.push(name);
          btn.classList.add('active');
          btn.textContent = '♥';
          showWishToast(`Added "${name}" to wishlist ♥`);
        }
        saveWishlist();
      });
    });
  }
  initWishlistButtons();

  /* ══════════════════════════════════════════════════════════
     SEARCH OVERLAY
  ══════════════════════════════════════════════════════════ */
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput   = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  const searchClose   = document.getElementById('searchClose');
  const openSearchBtn = document.getElementById('openSearch');

  function openSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.add('open');
    setTimeout(() => searchInput && searchInput.focus(), 100);
  }
  function closeSearch() {
    searchOverlay && searchOverlay.classList.remove('open');
    if (searchInput) searchInput.value = '';
    if (searchResults) searchResults.innerHTML = '';
  }

  openSearchBtn && openSearchBtn.addEventListener('click', openSearch);
  searchClose   && searchClose.addEventListener('click', closeSearch);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeSearch();
      closeCheckout();
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      openSearch();
    }
  });

  searchOverlay && searchOverlay.addEventListener('click', e => {
    if (e.target === searchOverlay) closeSearch();
  });

  function renderSearchResults(query) {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    if (!q) { searchResults.innerHTML = ''; return; }

    const matches = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );

    if (matches.length === 0) {
      searchResults.innerHTML = `<div class="search-empty">No results for "<em>${query}</em>"</div>`;
    } else {
      searchResults.innerHTML = matches.map(p => `
        <a class="search-result-item" href="${p.url}">
          <div class="search-result-thumb"><img src="${p.image}" alt="${p.name}"/></div>
          <div>
            <div class="search-result-name">${p.name}</div>
            <div class="search-result-cat">${p.category}</div>
          </div>
          <span class="search-result-price">${p.price}</span>
        </a>`).join('');
    }
  }

  if (searchInput) {
    let searchTimer;
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => renderSearchResults(searchInput.value), 220);
    });
  }

  /* ══════════════════════════════════════════════════════════
     SHOP FILTERS (Apply & Clear)
  ══════════════════════════════════════════════════════════ */
  const applyBtn  = document.getElementById('applyFiltersBtn');
  const clearBtn  = document.getElementById('clearFiltersBtn');
  const shopGrid  = document.getElementById('shopGrid');
  const resultCnt = document.getElementById('shopResultsCount');
  const priceRng  = document.getElementById('priceRange');
  const priceVal  = document.getElementById('priceRangeVal');
  const sortSel   = document.getElementById('sortSelect');
  const gridBtn3  = document.getElementById('gridBtn3');
  const gridBtn2  = document.getElementById('gridBtn2');

  if (priceRng && priceVal) {
    priceRng.addEventListener('input', () => {
      const v = +priceRng.value;
      priceVal.textContent = v >= 12000 ? '£12,000+' : `£${v.toLocaleString('en-GB')}`;
    });
  }

  function applyFilters() {
    if (!shopGrid) return;
    const cards = shopGrid.querySelectorAll('.product-card');

    /* Gather checked rooms */
    const roomChecks = [...document.querySelectorAll('#filterRoom input:checked')].map(i => i.value);
    const catChecks  = [...document.querySelectorAll('#filterCat  input:checked')].map(i => i.value);
    const maxPrice   = priceRng ? +priceRng.value : 99999;

    let visible = 0;
    cards.forEach(card => {
      const cardCat   = (card.dataset.cat   || '').toLowerCase();
      const cardRoom  = (card.dataset.room  || '').toLowerCase();
      const cardPrice = +(card.dataset.price || 0);

      const roomOk = roomChecks.length === 0 || roomChecks.includes('all') || roomChecks.includes(cardRoom);
      const catOk  = catChecks.length  === 0 || catChecks.some(c => cardCat.includes(c));
      const priceOk = cardPrice <= maxPrice || maxPrice >= 12000;

      const show = roomOk && catOk && priceOk;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    /* Sort */
    if (sortSel && shopGrid) {
      const sortVal = sortSel.value;
      const cardsArr = [...shopGrid.querySelectorAll('.product-card:not([style*="none"])')];
      cardsArr.sort((a, b) => {
        const pa = +(a.dataset.price || 0);
        const pb = +(b.dataset.price || 0);
        if (sortVal === 'price-asc')  return pa - pb;
        if (sortVal === 'price-desc') return pb - pa;
        return 0;
      });
      cardsArr.forEach(c => shopGrid.appendChild(c));
    }

    if (resultCnt) {
      resultCnt.innerHTML = `Showing <strong>${visible}</strong> products`;
    }
  }

  function clearFilters() {
    document.querySelectorAll('#shopFilters input[type="checkbox"]').forEach(cb => {
      cb.checked = cb.value === 'all';
    });
    if (priceRng) { priceRng.value = 12000; priceVal && (priceVal.textContent = '£12,000+'); }
    applyFilters();
  }

  applyBtn && applyBtn.addEventListener('click', applyFilters);
  clearBtn && clearBtn.addEventListener('click', clearFilters);
  sortSel  && sortSel.addEventListener('change', applyFilters);

  /* Grid layout toggle */
  if (gridBtn3 && gridBtn2 && shopGrid) {
    gridBtn3.addEventListener('click', () => {
      shopGrid.style.gridTemplateColumns = 'repeat(3, 1fr)';
      gridBtn3.classList.add('active'); gridBtn2.classList.remove('active');
    });
    gridBtn2.addEventListener('click', () => {
      shopGrid.style.gridTemplateColumns = 'repeat(2, 1fr)';
      gridBtn2.classList.add('active'); gridBtn3.classList.remove('active');
    });
  }

  /* ══════════════════════════════════════════════════════════
     SCROLL REVEAL
  ══════════════════════════════════════════════════════════ */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = el.parentElement.querySelectorAll('.reveal');
      const idx = Array.from(siblings).indexOf(el);
      el.style.transitionDelay = (idx * 80) + 'ms';
      el.classList.add('visible');
      revealObs.unobserve(el);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  /* ══════════════════════════════════════════════════════════
     HERO PARALLAX
  ══════════════════════════════════════════════════════════ */
  const heroImgParallax = document.querySelector('.hero-media img');
  if (heroImgParallax) {
    let hTicking = false;
    window.addEventListener('scroll', () => {
      if (!hTicking) {
        requestAnimationFrame(() => {
          heroImgParallax.style.transform = `translateY(${window.scrollY * 0.28}px)`;
          hTicking = false;
        });
        hTicking = true;
      }
    }, { passive: true });
  }

  /* ══════════════════════════════════════════════════════════
     PRELOADER + 3D HERO ENTRANCE
  ══════════════════════════════════════════════════════════ */
  window.addEventListener('DOMContentLoaded', () => {

    /* ─── Letter-split hero headline (DOM-safe) ─── */
    const heroHeadline = document.querySelector('.hero-headline');
    if (heroHeadline) {
      let charIdx = 0;
      function wrapTextNode(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          const txt = node.textContent;
          if (!txt.trim()) return;
          const frag = document.createDocumentFragment();
          Array.from(txt).forEach(ch => {
            if (ch === ' ') { frag.appendChild(document.createTextNode(' ')); charIdx++; return; }
            const span = document.createElement('span');
            span.className = 'char';
            /* Delay relative to preloader finish (~2300ms) */
            span.style.setProperty('--delay', (2400 + charIdx * 38) + 'ms');
            span.textContent = ch;
            frag.appendChild(span);
            charIdx++;
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          Array.from(node.childNodes).forEach(wrapTextNode);
        }
      }
      Array.from(heroHeadline.childNodes).forEach(wrapTextNode);
    }
    
    /* ─── Generic SplitText Observer ─── */
    const splitTextObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          splitTextObserver.unobserve(entry.target);
          setTimeout(() => {
            if (window.handleAnimationComplete) window.handleAnimationComplete(entry.target);
            else console.log('All letters have animated!');
          }, 1250);
        }
      });
    }, { threshold: 0.1, rootMargin: "-100px" });

    document.querySelectorAll('.split-text').forEach(el => {
      let charIdx = 0;
      function splitChars(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          const txt = node.textContent;
          if (!txt.trim()) return;
          const frag = document.createDocumentFragment();
          Array.from(txt).forEach(ch => {
            if (ch === ' ') { frag.appendChild(document.createTextNode(' ')); charIdx++; return; }
            const span = document.createElement('span');
            span.className = 'char';
            span.style.transitionDelay = (50 + charIdx * 35) + 'ms';
            span.textContent = ch;
            frag.appendChild(span);
            charIdx++;
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          if (!node.classList.contains('char')) {
            Array.from(node.childNodes).forEach(splitChars);
          }
        }
      }
      if (!el.classList.contains('split-text-target')) {
        el.classList.add('split-text-target');
        Array.from(el.childNodes).forEach(splitChars);
        splitTextObserver.observe(el);
      }
    });

    /* ─── Preloader exit → 3D hero ─── */
    const preloader  = document.getElementById('page-preloader');
    const heroMediaEl = document.querySelector('.hero-media');
    // Only skip the 3D animation if directly jumping to an anchored section like Rooms
    const hasSeenPreloader = window.location.hash === '#ranges';

    if (preloader) {
      if (hasSeenPreloader) {
        // Skip preloader instantly
        preloader.style.display = 'none';
        if (heroMediaEl) heroMediaEl.classList.add('reveal-3d');
        // Reset text delay since we skipped
        document.querySelectorAll('.char').forEach((el, i) => {
          el.style.setProperty('--delay', (300 + i * 38) + 'ms');
        });
        document.querySelectorAll('.hero-content .reveal, .hero .reveal').forEach((el, i) => {
          setTimeout(() => el.classList.add('visible'), 300 + i * 150);
        });
      } else {
        // Show preloader
        setTimeout(() => {
          preloader.classList.add('exit');
          if (heroMediaEl) heroMediaEl.classList.add('reveal-3d');
          document.querySelectorAll('.hero-content .reveal, .hero .reveal').forEach((el, i) => {
            setTimeout(() => el.classList.add('visible'), 500 + i * 150);
          });
        }, 2300);
        preloader.addEventListener('animationend', (e) => {
          if (e.animationName === 'preloaderExit') {
            preloader.style.display = 'none';
          }
        });
      }
    } else {
      document.querySelectorAll('.hero-content .reveal, .hero .reveal').forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), 300 + i * 150);
      });
    }

    /* ─── GooeyNav indicator ─── */
    const gooeyNav  = document.getElementById('gooeyNav');
    const indicator = document.getElementById('gooeyIndicator');
    if (gooeyNav && indicator) {
      const setIndicator = li => {
        const r    = li.getBoundingClientRect();
        const navR = gooeyNav.getBoundingClientRect();
        indicator.style.left   = (r.left - navR.left) + 'px';
        indicator.style.top    = (r.top  - navR.top)  + 'px';
        indicator.style.width  = r.width  + 'px';
        indicator.style.height = r.height + 'px';
      };
      const activeItem = gooeyNav.querySelector('li.active');
      if (activeItem) setIndicator(activeItem);

      gooeyNav.querySelectorAll('li').forEach(li => {
        li.addEventListener('mouseenter', () => setIndicator(li));
      });
      gooeyNav.addEventListener('mouseleave', () => {
        const active = gooeyNav.querySelector('li.active');
        if (active) setIndicator(active);
      });
    }
  });

  /* ══════════════════════════════════════════════════════════
     CLICK SPARK EFFECT
  ══════════════════════════════════════════════════════════ */
  document.addEventListener('click', (e) => {
    // Avoid triggering on inputs or buttons if desired, or let it run on everything
    const sparkColor = '#B89B72'; // Using Meubel Gold for brand alignment
    const sparkSize = 5;
    const sparkRadius = 35;
    const sparkCount = 8;
    const duration = 500;

    const x = e.clientX;
    const y = e.clientY;

    for (let i = 0; i < sparkCount; i++) {
      const spark = document.createElement('div');
      spark.style.position = 'fixed';
      spark.style.width = sparkSize + 'px';
      spark.style.height = sparkSize + 'px';
      spark.style.backgroundColor = sparkColor;
      spark.style.borderRadius = '50%';
      spark.style.pointerEvents = 'none';
      spark.style.zIndex = '999999';
      spark.style.left = x + 'px';
      spark.style.top = y + 'px';
      
      document.body.appendChild(spark);

      const angle = (Math.PI * 2 * i) / sparkCount;
      const tx = Math.cos(angle) * sparkRadius;
      const ty = Math.sin(angle) * sparkRadius;

      spark.animate([
        { transform: `translate(-50%, -50%) scale(1)`, opacity: 1 },
        { transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(0)`, opacity: 0 }
      ], {
        duration: duration,
        easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
      });

      setTimeout(() => {
        if (spark.parentNode) spark.parentNode.removeChild(spark);
      }, duration - 10);
    }
  });

  /* ══════════════════════════════════════════════════════════
     PRODUCT PAGE — GALLERY
  ══════════════════════════════════════════════════════════ */
  const thumbs  = document.querySelectorAll('.gallery-thumb');
  const mainImg = document.querySelector('.gallery-main img');
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      if (mainImg) {
        mainImg.style.opacity = '0';
        mainImg.style.transform = 'scale(0.97)';
        setTimeout(() => {
          const src = thumb.querySelector('img')?.src;
          if (src) mainImg.src = src;
          mainImg.style.opacity = '1';
          mainImg.style.transform = 'scale(1)';
        }, 250);
      }
    });
  });
  if (mainImg) mainImg.style.transition = 'opacity 0.3s ease, transform 0.4s ease';

  /* ══════════════════════════════════════════════════════════
     PRODUCT PAGE — QTY & TABS
  ══════════════════════════════════════════════════════════ */
  const qtyNum  = document.querySelector('.qty-num');
  const qtyPlus = document.querySelector('.qty-plus');
  const qtyMin  = document.querySelector('.qty-minus');
  if (qtyNum && qtyPlus && qtyMin) {
    qtyPlus.addEventListener('click', () => qtyNum.value = Math.min(10, +qtyNum.value + 1));
    qtyMin.addEventListener('click',  () => qtyNum.value = Math.max(1,  +qtyNum.value - 1));
  }

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      btn.classList.add('active');
      const panel = document.getElementById(target);
      if (panel) panel.classList.remove('hidden');
    });
  });

  /* ══════════════════════════════════════════════════════════
     3D PRODUCT CARD TILT
  ══════════════════════════════════════════════════════════ */
  document.querySelectorAll('.product-img-wrap').forEach(wrap => {
    wrap.addEventListener('mousemove', e => {
      const r    = wrap.getBoundingClientRect();
      const xPct = (e.clientX - r.left) / r.width  - 0.5;
      const yPct = (e.clientY - r.top)  / r.height - 0.5;
      const rotX = -yPct * 10;
      const rotY =  xPct * 10;
      wrap.style.transform = `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.025)`;
      wrap.style.boxShadow = `${-rotY * 2}px ${rotX * 2}px 28px rgba(58,56,53,0.14)`;
    });
    wrap.addEventListener('mouseleave', () => {
      wrap.style.transform = '';
      wrap.style.boxShadow = '';
    });
  });

  /* ══════════════════════════════════════════════════════════
     TRUCK BUTTON (product page)
  ══════════════════════════════════════════════════════════ */
  const truckBtn = document.getElementById('truckOrderBtn');
  if (truckBtn) {
    let truckAnimating = false;
    truckBtn.addEventListener('click', () => {
      if (truckAnimating) return;
      truckAnimating = true;
      addToCart({
        name:     truckBtn.dataset.name     || 'Product',
        category: truckBtn.dataset.category || 'Furniture',
        price:    truckBtn.dataset.price    || '£0',
        image:    truckBtn.dataset.image    || ''
      }, null);
      const imgWrap = document.querySelector('.gallery-main');
      if (imgWrap) launchParticles(imgWrap);
      updateCartUI();

      truckBtn.classList.add('animate');
      setTimeout(() => {
        truckBtn.classList.remove('animate');
        truckBtn.classList.add('done');
        setTimeout(() => {
          openCart();
          setTimeout(() => {
            truckBtn.classList.remove('done');
            truckAnimating = false;
          }, 1500);
        }, 600);
      }, 1400);
    });
  }

  /* ══════════════════════════════════════════════════════════
     COLOR / MATERIAL SWATCHES
  ══════════════════════════════════════════════════════════ */
  document.querySelectorAll('.swatch').forEach(s => {
    s.addEventListener('click', () => {
      s.closest('.color-swatches').querySelectorAll('.swatch').forEach(x => x.classList.remove('active'));
      s.classList.add('active');
    });
  });
  document.querySelectorAll('.material-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      opt.closest('.material-opts').querySelectorAll('.material-opt').forEach(x => x.classList.remove('active'));
      opt.classList.add('active');
    });
  });

  /* ══════════════════════════════════════════════════════════
     CONTACT FORM
  ══════════════════════════════════════════════════════════ */
  const contactForm = document.getElementById('contactForm');
  contactForm && contactForm.addEventListener('submit', e => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    if (btn) { btn.textContent = '✓ Message Sent'; btn.style.background = 'var(--gold)'; }
  });

})();
