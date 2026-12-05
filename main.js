/**
 * HandFood Totem — main.js
 * Touchless self-service kiosk using MediaPipe Hands + Web Speech API.
 * English-only. No external UI frameworks beyond Tailwind CDN.
 */

// ══════════════════════════════════════════
// PRODUCT DATA
// ══════════════════════════════════════════
const PRODUCTS = [
  { name: 'Big Burger',    img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80&auto=format&fit=crop', price: 8.90 },
  { name: 'Bacon Deluxe',       img: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&q=80&auto=format&fit=crop', price: 9.90 },
  { name: 'French Fries', img: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&q=80&auto=format&fit=crop', price: 4.90 },
  { name: 'Classic Soda L',     img: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80&auto=format&fit=crop', price: 2.90 },
  { name: 'Caramel Sundae',     img: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&q=80&auto=format&fit=crop', price: 3.90 },
  { name: 'Golden Nuggets',  img: 'https://images.unsplash.com/photo-1585325701956-60dd9c8553bc?w=400&q=80&auto=format&fit=crop', price: 6.90 },
];

// ══════════════════════════════════════════
// DOM REFERENCES
// ══════════════════════════════════════════
const $ = (id) => document.getElementById(id);

const DOM = {
  vid:            $('vid'),
  cursor:         $('cursor'),
  log:            $('log'),
  productGrid:    $('product-grid'),
  obsBar:         $('obs-bar'),
  obsInput:       $('obs-input'),
  btnMic:         $('btn-mic'),
  cartCount:      $('cart-count'),
  cartTotal:      $('cart-total'),
  btnFinalize:    $('btn-finalize'),
  menuCategories: $('menu-categories'),
  receiptPanel:   $('receipt-panel'),
  receiptBody:    $('receipt-body'),
  btnNewOrder:    $('btn-new-order'),
  modalOverlay:   $('modal-overlay'),
  modalContent:   $('modal-content'),
  modalTitle:     $('modal-title'),
  modalMessage:   $('modal-message'),
  btnModalCancel: $('btn-modal-cancel'),
  btnModalConfirm:$('btn-modal-confirm'),
  statusDot:      $('status-dot'),
  statusText:     $('status-text'),
};

// ══════════════════════════════════════════
// UTILITIES
// ══════════════════════════════════════════
function log(msg) {
  const time = new Date().toLocaleTimeString('en-US', {
    hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  const entry = document.createElement('div');
  entry.textContent = `[${time}] ${msg}`;
  DOM.log.prepend(entry);
  while (DOM.log.childNodes.length > 12) DOM.log.lastChild.remove();
}

// ══════════════════════════════════════════
// CUSTOM MODAL (replaces alert/confirm)
// ══════════════════════════════════════════
let modalCallback = null;

function showModal(title, message, isConfirm = false, onConfirm = null) {
  DOM.modalTitle.textContent = title;
  DOM.modalMessage.textContent = message;
  DOM.btnModalCancel.style.display = isConfirm ? 'block' : 'none';
  DOM.btnModalConfirm.textContent = isConfirm ? 'Confirm' : 'OK';
  modalCallback = onConfirm;

  DOM.modalOverlay.classList.remove('hidden');
  DOM.modalOverlay.classList.add('flex');
  requestAnimationFrame(() => {
    DOM.modalContent.classList.replace('scale-95', 'scale-100');
  });
}

function hideModal() {
  DOM.modalContent.classList.replace('scale-100', 'scale-95');
  setTimeout(() => {
    DOM.modalOverlay.classList.replace('flex', 'hidden');
  }, 150);
}

DOM.btnModalCancel.addEventListener('click', hideModal);
DOM.btnModalConfirm.addEventListener('click', () => {
  if (modalCallback) modalCallback();
  hideModal();
});

// ══════════════════════════════════════════
// CART STATE (persisted in localStorage)
// ══════════════════════════════════════════
let cart = JSON.parse(localStorage.getItem('handfood_cart') || '[]');

function saveCart() {
  localStorage.setItem('handfood_cart', JSON.stringify(cart));
}

function findItem(name) {
  return cart.find(i => i.name === name);
}

function addToCart(name, price) {
  const existing = findItem(name);
  if (existing) {
    existing.qty++;
  } else {
    const obs = DOM.obsInput.value.trim();
    cart.push({ name, price, qty: 1, obs });
    DOM.obsInput.value = '';
    speechTranscript = '';
  }
  saveCart();
  renderUI();
  log(`+ ${name}`);
}

function removeFromCart(name) {
  cart = cart.filter(i => i.name !== name);
  saveCart();
  renderUI();
  log(`- ${name}`);
}

function changeQty(name, delta) {
  const item = findItem(name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) return removeFromCart(name);
  saveCart();
  renderUI();
}

// ══════════════════════════════════════════
// RENDER
// ══════════════════════════════════════════
function renderProducts() {
  DOM.productGrid.innerHTML = PRODUCTS.map(p => {
    const inCart = findItem(p.name);
    const qty = inCart?.qty || 0;
    const selected = qty > 0;

    return `
      <div class="group relative bg-white border-2 ${selected ? 'border-brand shadow-2xl ring-2 ring-brand/20' : 'border-gray-100 hover:border-brand/50'} rounded-3xl p-4 cursor-pointer transition-all hover:shadow-xl overflow-hidden"
           data-name="${p.name}" data-price="${p.price}">
        <div class="h-36 bg-gray-50 rounded-2xl overflow-hidden mb-3 transition-transform group-hover:scale-[1.03]">
          <img src="${p.img}" class="w-full h-full object-cover" alt="${p.name}" loading="lazy">
        </div>
        <h3 class="font-black text-gray-900 text-base leading-tight mb-1 px-1">${p.name}</h3>
        <p class="text-danger font-black text-lg tracking-tighter px-1">$ ${p.price.toFixed(2)}</p>
        ${selected ? `
          <div class="absolute inset-x-0 bottom-0 bg-brand flex items-center justify-between px-6 py-3 rounded-b-3xl">
            <button class="qty-btn w-9 h-9 rounded-xl bg-white text-gray-900 flex items-center justify-center font-black text-xl hover:bg-gray-100 transition active:scale-90 shadow-sm" data-action="dec" data-name="${p.name}">&minus;</button>
            <span class="text-gray-900 font-black text-xl">${qty}</span>
            <button class="qty-btn w-9 h-9 rounded-xl bg-white text-gray-900 flex items-center justify-center font-black text-xl hover:bg-gray-100 transition active:scale-90 shadow-sm" data-action="inc" data-name="${p.name}">+</button>
          </div>
        ` : ''}
      </div>
    `;
  }).join('');
}

function renderSummary() {
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const totalVal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  DOM.cartCount.textContent = totalQty;
  DOM.cartTotal.textContent = `$ ${totalVal.toFixed(2)}`;

  DOM.obsBar.classList.toggle('hidden', totalQty === 0);
  DOM.obsBar.classList.toggle('flex', totalQty > 0);
}

function renderUI() {
  renderProducts();
  renderSummary();
}

// ══════════════════════════════════════════
// EVENT DELEGATION: Product Grid
// ══════════════════════════════════════════
DOM.productGrid.addEventListener('click', (e) => {
  const qtyBtn = e.target.closest('.qty-btn');
  if (qtyBtn) {
    e.stopPropagation();
    changeQty(qtyBtn.dataset.name, qtyBtn.dataset.action === 'inc' ? 1 : -1);
    return;
  }

  const card = e.target.closest('[data-name]');
  if (!card) return;

  const { name, price } = card.dataset;
  if (findItem(name)) {
    showModal('Remove Item', `Remove "${name}" from order?`, true, () => removeFromCart(name));
  } else {
    addToCart(name, parseFloat(price));
  }
});

// ══════════════════════════════════════════
// CHECKOUT / NEW ORDER
// ══════════════════════════════════════════
DOM.btnFinalize.addEventListener('click', () => {
  if (!cart.length) {
    showModal('Empty Cart', 'Add items before finalizing.', false);
    return;
  }

  const orderNum = Math.floor(Math.random() * 900) + 100;
  DOM.menuCategories.classList.add('hidden');
  DOM.receiptPanel.classList.remove('hidden');
  DOM.receiptPanel.classList.add('flex');

  let html = `
    <p class="text-center text-gray-400 text-[10px] font-black tracking-widest mb-1 uppercase">Order</p>
    <p class="text-center text-4xl font-black mb-4 text-gray-900 tracking-tighter">#${orderNum}</p>
    <div class="border-b border-dashed border-gray-300 mb-4"></div>
  `;

  html += cart.map(i => `
    <div class="mb-3 pb-3 border-b border-gray-100">
      <div class="flex justify-between text-sm font-black text-gray-800">
        <span>${i.qty} x ${i.name}</span>
        <span class="text-danger">$ ${(i.price * i.qty).toFixed(2)}</span>
      </div>
      ${i.obs ? `<p class="text-[10px] text-gray-500 italic mt-1">${i.obs}</p>` : ''}
    </div>
  `).join('');

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  html += `
    <div class="flex justify-between font-black text-lg mt-3 text-gray-900">
      <span>TOTAL</span>
      <span>$ ${total.toFixed(2)}</span>
    </div>
  `;

  DOM.receiptBody.innerHTML = html;
  log(`ORDER #${orderNum} FINALIZED`);
});

DOM.btnNewOrder.addEventListener('click', () => {
  DOM.menuCategories.classList.remove('hidden');
  DOM.receiptPanel.classList.add('hidden');
  DOM.receiptPanel.classList.remove('flex');
  cart = [];
  saveCart();
  renderUI();
  log('NEW ORDER');
});

// ══════════════════════════════════════════
// WEB SPEECH API (voice notes)
// ══════════════════════════════════════════
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isListening = false;
let speechTranscript = '';

function initSpeech() {
  if (!SpeechRecognition) return;
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  recognition.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) speechTranscript += e.results[i][0].transcript + ' ';
      else interim += e.results[i][0].transcript;
    }
    DOM.obsInput.value = speechTranscript + interim;
  };

  recognition.onstart = () => { isListening = true;  DOM.btnMic.classList.add('active'); };
  recognition.onend   = () => { isListening = false; DOM.btnMic.classList.remove('active'); };
  recognition.onerror = ()  => { isListening = false; DOM.btnMic.classList.remove('active'); log('MIC ERROR'); };
}

DOM.btnMic.addEventListener('click', () => {
  if (!recognition) return;
  try { isListening ? recognition.stop() : recognition.start(); } catch (_) {}
});

// ══════════════════════════════════════════
// HAND TRACKING (MediaPipe Hands)
// ══════════════════════════════════════════
let isPinching = false;
let smoothX = 0, smoothY = 0;
let lastClickTime = 0;

function onResults(results) {
  if (!results.multiHandLandmarks?.length) return;

  const lm = results.multiHandLandmarks[0];
  const tip = lm[8];  // index finger tip
  const thb = lm[4];  // thumb tip

  const targetX = (1 - tip.x) * window.innerWidth;
  const targetY = tip.y * window.innerHeight;
  smoothX += (targetX - smoothX) * 0.3;
  smoothY += (targetY - smoothY) * 0.3;

  DOM.cursor.style.left = `${smoothX}px`;
  DOM.cursor.style.top  = `${smoothY}px`;

  const dist = Math.hypot(tip.x - thb.x, tip.y - thb.y);

  // Pinch detection with hysteresis + debounce
  if (dist < 0.04 && !isPinching) {
    isPinching = true;
    const now = Date.now();
    if (now - lastClickTime > 500) {
      lastClickTime = now;
      performClick(smoothX, smoothY);
    }
  } else if (dist >= 0.06) {
    isPinching = false;
  }
}

function performClick(x, y) {
  // Cursor feedback
  DOM.cursor.classList.add('clicking');
  setTimeout(() => DOM.cursor.classList.remove('clicking'), 200);

  // Ripple effect
  const ripple = document.createElement('div');
  ripple.className = 'ripple';
  ripple.style.left = `${x}px`;
  ripple.style.top  = `${y}px`;
  document.body.appendChild(ripple);
  setTimeout(() => ripple.remove(), 500);

  // Hit test — only trigger on interactive elements
  const el = document.elementFromPoint(x, y);
  if (!el) return;

  const target = el.closest('button, [data-name], #btn-mic');
  if (!target) return;

  target.classList.add('clicked-effect');
  setTimeout(() => target.classList.remove('clicked-effect'), 350);

  target.click();
  log('GESTURE CLICK');
}

// ══════════════════════════════════════════
// INIT
// ══════════════════════════════════════════
const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`
});
hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.8,
  minTrackingConfidence: 0.7,
});
hands.onResults(onResults);

let camera = null;

function startCamera() {
  if (camera) return;
  camera = new Camera(DOM.vid, {
    onFrame: async () => await hands.send({ image: DOM.vid }),
    width: 640,
    height: 480,
  });
  camera.start().then(() => {
    DOM.statusDot.classList.replace('bg-gray-300', 'bg-green-500');
    DOM.statusDot.classList.add('animate-pulse');
    DOM.statusText.textContent = 'Touchless Active';
    log('CAMERA READY');
  });
}

// Boot
renderUI();
initSpeech();
startCamera();
log('SYSTEM READY');
