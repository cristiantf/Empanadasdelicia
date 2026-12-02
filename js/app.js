/**
 * ============================================================================
 * EMPANADITAS DELICIAS - Lógica Principal de la Aplicación
 * Carrera de Desarrollo de Software · ISTAE · San Lorenzo, Ecuador
 * ============================================================================
 */

'use strict';

/**
 * CONFIGURACIÓN DEL EMPRENDIMIENTO
 * Reemplaza WHATSAPP_NUMBER con el número real en formato internacional sin "+"
 * Ejemplo para Ecuador: "593991234567"
 */
const CONFIG = {
  WHATSAPP_NUMBER: '593992265111', // Número oficial de WhatsApp (0992265111 - Ecuador)
  PRODUCTS: {
    pollo: {
      id: 'pollo',
      name: 'Empanada de pollo + cola incluida',
      shortNote: 'Incluye 1 bebida de cola por unidad',
      price: 1.00
    },
    carne: {
      id: 'carne',
      name: 'Empanada de carne',
      shortNote: 'Relleno de carne sazonada',
      price: 1.00
    },
    queso: {
      id: 'queso',
      name: 'Empanada de queso',
      shortNote: 'Relleno de queso',
      price: 0.75
    }
  },
  FAIR_DEFAULTS: {
    date: 'Jueves 3 de diciembre de 2026',
    hours: 'Desde las 2:00 p. m.',
    stand: 'Por confirmar'
  },
  // Agrega redes sociales reales aquí cuando estén disponibles:
  // Ejemplo: { name: 'Instagram', url: 'https://instagram.com/tu_cuenta', icon: 'bi-instagram' }
  SOCIAL_LINKS: []
};

/* Estado del carrito: cantidad por producto */
const cartState = {
  pollo: 0,
  carne: 0,
  queso: 0
};

/* Referencias del DOM */
const dom = {
  navCartBadge: document.getElementById('navCartBadge'),
  clearCartBtn: document.getElementById('clearCartBtn'),
  cartItemsContainer: document.getElementById('cartItemsContainer'),
  cartTotalQty: document.getElementById('cartTotalQty'),
  cartSubtotal: document.getElementById('cartSubtotal'),
  cartTotal: document.getElementById('cartTotal'),
  formSummaryText: document.getElementById('formSummaryText'),
  formItemsBreakdown: document.getElementById('formItemsBreakdown'),
  orderForm: document.getElementById('orderForm'),
  customerName: document.getElementById('customerName'),
  customerPhone: document.getElementById('customerPhone'),
  orderNotes: document.getElementById('orderNotes'),
  contactForm: document.getElementById('contactForm'),
  directWhatsappBtn: document.getElementById('directWhatsappBtn'),
  socialLinksList: document.getElementById('socialLinksList'),
  toastContainer: document.getElementById('toastContainer'),
  // Modal WhatsApp
  orderConfirmModalEl: document.getElementById('orderConfirmModal'),
  whatsappMessagePreview: document.getElementById('whatsappMessagePreview'),
  whatsappConfigAlert: document.getElementById('whatsappConfigAlert'),
  openWhatsappLink: document.getElementById('openWhatsappLink'),
  copyOrderMsgBtn: document.getElementById('copyOrderMsgBtn'),
  // Feria editable
  toggleEditFairBtn: document.getElementById('toggleEditFairBtn'),
  fairDisplayMode: document.getElementById('fairDisplayMode'),
  fairEditForm: document.getElementById('fairEditForm'),
  cancelEditFairBtn: document.getElementById('cancelEditFairBtn'),
  fairDateDisplay: document.getElementById('fairDateDisplay'),
  fairHoursDisplay: document.getElementById('fairHoursDisplay'),
  fairStandDisplay: document.getElementById('fairStandDisplay'),
  fairDateInput: document.getElementById('fairDateInput'),
  fairHoursInput: document.getElementById('fairHoursInput'),
  fairStandInput: document.getElementById('fairStandInput'),
  // QR
  qrcodeContainer: document.getElementById('qrcodeContainer'),
  downloadQrBtn: document.getElementById('downloadQrBtn')
};

let orderModalInstance = null;

/**
 * Formatea un valor numérico a moneda USD con coma decimal ($1,00 USD)
 */
function formatUSD(amount) {
  return `$${amount.toFixed(2).replace('.', ',')} USD`;
}

/**
 * Muestra una notificación visual (Toast) en la esquina inferior derecha
 */
function showToast(message, type = 'success') {
  const iconMap = {
    success: 'bi-check-circle-fill text-success',
    warning: 'bi-exclamation-triangle-fill text-warning',
    danger: 'bi-x-circle-fill text-danger',
    info: 'bi-info-circle-fill text-info'
  };

  const toastEl = document.createElement('div');
  toastEl.className = 'toast align-items-center text-bg-dark border-0 shadow-lg';
  toastEl.setAttribute('role', 'alert');
  toastEl.setAttribute('aria-live', 'assertive');
  toastEl.setAttribute('aria-atomic', 'true');

  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body d-flex align-items-center gap-2">
        <i class="bi ${iconMap[type] || iconMap.info} fs-5"></i>
        <span>${message}</span>
      </div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>
    </div>
  `;

  dom.toastContainer.appendChild(toastEl);
  const toast = new bootstrap.Toast(toastEl, { delay: 3200 });
  toast.show();
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

/**
 * Calcula los totales del carrito multi-producto
 */
function getCartTotals() {
  let totalQty = 0;
  let totalAmount = 0;
  const items = [];

  Object.keys(CONFIG.PRODUCTS).forEach((key) => {
    const qty = cartState[key] || 0;
    if (qty > 0) {
      const product = CONFIG.PRODUCTS[key];
      const lineTotal = qty * product.price;
      totalQty += qty;
      totalAmount += lineTotal;
      items.push({ ...product, qty, lineTotal });
    }
  });

  return { totalQty, totalAmount, items };
}

/**
 * Actualiza toda la interfaz del carrito y el resumen del formulario
 */
function renderCart() {
  const { totalQty, totalAmount, items } = getCartTotals();
  const totalFormatted = formatUSD(totalAmount);

  dom.navCartBadge.textContent = totalQty;
  dom.cartTotalQty.textContent = `${totalQty} ${totalQty === 1 ? 'unidad' : 'unidades'}`;
  dom.cartSubtotal.textContent = totalFormatted;
  dom.cartTotal.textContent = totalFormatted;
  dom.formSummaryText.textContent = `${totalQty} ${totalQty === 1 ? 'unidad' : 'unidades'} — Total: ${totalFormatted}`;

  if (totalQty > 0) {
    dom.clearCartBtn.classList.remove('d-none');
    dom.formItemsBreakdown.innerHTML = items.map((item) => {
      const colaTag = item.id === 'pollo' ? ' <span class="badge bg-warning text-dark">Incluye cola</span>' : '';
      return `<div>• ${item.qty}x ${item.name} (${formatUSD(item.lineTotal)})${colaTag}</div>`;
    }).join('');
  } else {
    dom.clearCartBtn.classList.add('d-none');
    dom.formItemsBreakdown.textContent = 'Agrega al menos una empanada desde el catálogo o el carrito.';
  }

  if (items.length === 0) {
    dom.cartItemsContainer.innerHTML = `
      <div class="cart-empty-state">
        <i class="bi bi-bag-x fs-2 d-block mb-2 text-orange"></i>
        <p class="mb-1 fw-semibold">Tu carrito está vacío</p>
        <small>Haz clic en <strong>"Agregar"</strong> en cualquiera de nuestras 3 opciones.</small>
      </div>
    `;
    return;
  }

  dom.cartItemsContainer.innerHTML = `<div class="d-grid gap-2">${items.map((item) => `
    <div class="cart-item-row" data-item-id="${item.id}">
      <div class="flex-grow-1">
        <h4 class="h6 fw-bold mb-1">${item.name}</h4>
        <small class="text-muted d-block">
          ${formatUSD(item.price)} c/u · Subtotal: <strong>${formatUSD(item.lineTotal)}</strong>
        </small>
        <small class="text-orange fw-semibold">${item.shortNote}</small>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button type="button" class="btn btn-sm btn-outline-dark btn-qty-minus" data-product-id="${item.id}" aria-label="Disminuir cantidad">
          <i class="bi bi-dash"></i>
        </button>
        <span class="fw-bold px-2">${item.qty}</span>
        <button type="button" class="btn btn-sm btn-outline-dark btn-qty-plus" data-product-id="${item.id}" aria-label="Aumentar cantidad">
          <i class="bi bi-plus"></i>
        </button>
        <button type="button" class="btn btn-sm btn-outline-danger ms-2 btn-qty-remove" data-product-id="${item.id}" aria-label="Eliminar producto">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    </div>
  `).join('')}</div>`;

  dom.cartItemsContainer.querySelectorAll('.btn-qty-minus').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.productId;
      setProductQuantity(id, (cartState[id] || 0) - 1);
    });
  });

  dom.cartItemsContainer.querySelectorAll('.btn-qty-plus').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.productId;
      setProductQuantity(id, (cartState[id] || 0) + 1);
    });
  });

  dom.cartItemsContainer.querySelectorAll('.btn-qty-remove').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.productId;
      setProductQuantity(id, 0);
      showToast(`${CONFIG.PRODUCTS[id].name} eliminada del carrito.`, 'info');
    });
  });
}

/**
 * Establece la cantidad de un producto dentro de límites válidos
 */
function setProductQuantity(productId, newQty) {
  if (!CONFIG.PRODUCTS[productId]) return;
  const clamped = Math.max(0, Math.min(100, Number(newQty) || 0));
  cartState[productId] = clamped;
  renderCart();
}

/**
 * Vacía todos los productos del carrito
 */
function clearCart() {
  Object.keys(cartState).forEach((key) => {
    cartState[key] = 0;
  });
  renderCart();
}

/**
 * Construye la URL de WhatsApp respetando la variable de configuración
 */
function buildWhatsAppUrl(message) {
  const encoded = encodeURIComponent(message);
  const cleanNumber = CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '');
  if (cleanNumber) {
    return `https://wa.me/${cleanNumber}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

/**
 * Inicializa eventos del catálogo, carrito y formulario de pedidos
 */
function initOrderSystem() {
  if (dom.orderConfirmModalEl) {
    orderModalInstance = new bootstrap.Modal(dom.orderConfirmModalEl);
  }

  // Botones "Agregar al pedido" del catálogo y selector rápido del carrito
  document.querySelectorAll('.btn-add-product').forEach((btn) => {
    btn.addEventListener('click', () => {
      const productId = btn.dataset.productId;
      const product = CONFIG.PRODUCTS[productId];
      if (!product) return;

      setProductQuantity(productId, (cartState[productId] || 0) + 1);
      const extra = productId === 'pollo' ? ' (incluye bebida de cola)' : '';
      showToast(`¡${product.name} agregada al pedido!${extra}`, 'success');
    });
  });

  dom.clearCartBtn.addEventListener('click', () => {
    clearCart();
    showToast('Carrito vaciado.', 'info');
  });

  // Envío del formulario de pedido
  dom.orderForm.addEventListener('submit', (event) => {
    event.preventDefault();
    dom.orderForm.classList.add('was-validated');

    const { totalQty, totalAmount, items } = getCartTotals();

    if (totalQty < 1) {
      showToast('Agrega al menos una empanada al carrito para continuar.', 'warning');
      return;
    }

    if (!dom.orderForm.checkValidity()) {
      showToast('Por favor, completa correctamente tu nombre y número de contacto.', 'warning');
      return;
    }

    const name = dom.customerName.value.trim();
    const phone = dom.customerPhone.value.trim();
    const total = formatUSD(totalAmount);
    const notes = dom.orderNotes.value.trim() || 'Ninguna';
    const paymentSelect = document.getElementById('paymentMethod');
    const payment = paymentSelect ? paymentSelect.value : 'Efectivo';
    const paymentNote = payment.startsWith('Deuna') ? ' (adjunto comprobante)' : '';

    const itemsLines = items.map((item) => {
      const colaInfo = item.id === 'pollo' ? ' [Incluye 1 cola por unidad]' : '';
      return `- ${item.qty}x ${item.name} (${formatUSD(item.price)} c/u) = ${formatUSD(item.lineTotal)}${colaInfo}`;
    });

    const message = [
      '*NUEVO PEDIDO - EMPANADITAS DELICIAS*',
      '----------------------------------',
      `*Cliente:* ${name}`,
      `*Contacto:* ${phone}`,
      '*Detalle del pedido:*',
      ...itemsLines,
      `*Total de unidades:* ${totalQty}`,
      `*Total a pagar:* ${total}`,
      `*Forma de pago:* ${payment}${paymentNote}`,
      `*Observaciones:* ${notes}`,
      '----------------------------------',
      'Enviado desde la web oficial · ISTAE San Lorenzo'
    ].join('\n');

    dom.whatsappMessagePreview.textContent = message;
    dom.openWhatsappLink.href = buildWhatsAppUrl(message);

    if (!CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '')) {
      dom.whatsappConfigAlert.classList.remove('d-none');
    } else {
      dom.whatsappConfigAlert.classList.add('d-none');
    }

    orderModalInstance.show();
    showToast('Resumen de pedido generado correctamente.', 'success');
  });

  // Copiar mensaje generado
  dom.copyOrderMsgBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(dom.whatsappMessagePreview.textContent);
      showToast('Mensaje copiado al portapapeles.', 'success');
    } catch {
      showToast('No se pudo copiar automáticamente. Selecciona el texto manualmente.', 'warning');
    }
  });
}

/**
 * Inicializa la sección editable de la Feria Gastronómica (persistida en localStorage)
 */
function initFairSection() {
  const STORAGE_KEY = 'empanaditas_fair_info';

  function loadFairData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return { ...CONFIG.FAIR_DEFAULTS, ...(saved || {}) };
    } catch {
      return { ...CONFIG.FAIR_DEFAULTS };
    }
  }

  function applyFairData(data) {
    dom.fairDateDisplay.textContent = data.date || CONFIG.FAIR_DEFAULTS.date;
    dom.fairHoursDisplay.textContent = data.hours || CONFIG.FAIR_DEFAULTS.hours;
    dom.fairStandDisplay.textContent = data.stand || CONFIG.FAIR_DEFAULTS.stand;

    dom.fairDateInput.value = data.date === CONFIG.FAIR_DEFAULTS.date ? '' : data.date;
    dom.fairHoursInput.value = data.hours === CONFIG.FAIR_DEFAULTS.hours ? '' : data.hours;
    dom.fairStandInput.value = data.stand === CONFIG.FAIR_DEFAULTS.stand ? '' : data.stand;
  }

  const currentData = loadFairData();
  applyFairData(currentData);

  dom.toggleEditFairBtn.addEventListener('click', () => {
    dom.fairDisplayMode.classList.add('d-none');
    dom.fairEditForm.classList.remove('d-none');
  });

  dom.cancelEditFairBtn.addEventListener('click', () => {
    dom.fairEditForm.classList.add('d-none');
    dom.fairDisplayMode.classList.remove('d-none');
  });

  dom.fairEditForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const updated = {
      date: dom.fairDateInput.value.trim() || CONFIG.FAIR_DEFAULTS.date,
      hours: dom.fairHoursInput.value.trim() || CONFIG.FAIR_DEFAULTS.hours,
      stand: dom.fairStandInput.value.trim() || CONFIG.FAIR_DEFAULTS.stand
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    applyFairData(updated);
    dom.fairEditForm.classList.add('d-none');
    dom.fairDisplayMode.classList.remove('d-none');
    showToast('Información de la feria actualizada.', 'success');
  });
}

/**
 * Genera el Código QR para acceso rápido durante la feria
 */
function initQRCode() {
  if (!dom.qrcodeContainer || typeof QRCode === 'undefined') return;

  const pageUrl = window.location.href;
  new QRCode(dom.qrcodeContainer, {
    text: pageUrl,
    width: 170,
    height: 170,
    colorDark: '#121212',
    colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.H
  });

  dom.downloadQrBtn.addEventListener('click', () => {
    const canvas = dom.qrcodeContainer.querySelector('canvas');
    const img = dom.qrcodeContainer.querySelector('img');
    const dataUrl = canvas ? canvas.toDataURL('image/png') : img?.src;

    if (!dataUrl) {
      showToast('No se pudo generar la descarga del código QR.', 'warning');
      return;
    }

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'qr-empanaditas-delicias.png';
    link.click();
    showToast('Código QR descargado.', 'success');
  });
}

/**
 * Inicializa la sección de Contacto y Redes Sociales
 */
function initContactSection() {
  // Renderizar redes sociales solo si hay enlaces reales configurados
  if (CONFIG.SOCIAL_LINKS.length > 0) {
    dom.socialLinksList.innerHTML = CONFIG.SOCIAL_LINKS.map((social) => `
      <a href="${social.url}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-dark">
        <i class="bi ${social.icon} me-1"></i>${social.name}
      </a>
    `).join('');
  } else {
    dom.socialLinksList.innerHTML = `
      <span class="small text-muted fst-italic">
        Redes sociales disponibles próximamente (configurables en <code>js/app.js</code>).
      </span>
    `;
  }

  dom.directWhatsappBtn.addEventListener('click', () => {
    const msg = '¡Hola! Quisiera más información sobre Empanaditas Delicias (ISTAE San Lorenzo).';
    if (!CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '')) {
      showToast('Configura el número de WhatsApp en js/app.js para contacto directo.', 'warning');
    }
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  });

  dom.contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    dom.contactForm.classList.add('was-validated');

    if (!dom.contactForm.checkValidity()) {
      showToast('Por favor, completa todos los campos del formulario de contacto.', 'warning');
      return;
    }

    const name = document.getElementById('contactName').value.trim();
    const contact = document.getElementById('contactPhone').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    showToast(`¡Gracias ${name}! Tu consulta ha sido preparada correctamente.`, 'success');

    // Si hay número de WhatsApp configurado, también ofrecemos abrir el chat con la consulta
    if (CONFIG.WHATSAPP_NUMBER.replace(/\D/g, '')) {
      const waText = `Consulta web de ${name} (${contact}): ${message}`;
      window.open(buildWhatsAppUrl(waText), '_blank', 'noopener,noreferrer');
    }

    dom.contactForm.reset();
    dom.contactForm.classList.remove('was-validated');
  });
}

/**
 * Animaciones suaves al desplazarse por la página
 */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach((el) => observer.observe(el));
}

/**
 * Cierra automáticamente el menú móvil al hacer clic en un enlace
 */
function initMobileNavAutoClose() {
  const navbarCollapse = document.getElementById('navbarContent');
  const navLinks = navbarCollapse.querySelectorAll('.nav-link');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (navbarCollapse.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(navbarCollapse).hide();
      }
    });
  });
}

/* Inicialización general */
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  initOrderSystem();
  initFairSection();
  initQRCode();
  initContactSection();
  initScrollReveal();
  initMobileNavAutoClose();
});
