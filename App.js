/* ============================================================
   SRC BASH CELEBRATION — shared behaviour
   ============================================================ */

/* ---------- Event constants ---------- */
const EVENT_DATE = new Date('2026-08-08T19:00:00'); // Fri 8 Aug 2026, 7PM
const TICKET_PRICES = { regular: 60, vip: 120, table: 800 }; // GHS
const TICKET_LABELS = { regular: 'Regular', vip: 'VIP', table: 'Table for 6 (VVIP)' };

/* ---------- Mobile nav ---------- */
(function navToggle(){
  const burger = document.querySelector('.burger');
  const links = document.querySelector('.nav-links');
  if(!burger || !links) return;
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
})();

/* ---------- Countdown ---------- */
(function countdown(){
  const els = {
    d: document.querySelector('[data-cd="days"]'),
    h: document.querySelector('[data-cd="hours"]'),
    m: document.querySelector('[data-cd="mins"]'),
    s: document.querySelector('[data-cd="secs"]'),
  };
  if(!els.d) return;
  function tick(){
    const diff = EVENT_DATE.getTime() - Date.now();
    if(diff <= 0){
      els.d.textContent = els.h.textContent = els.m.textContent = els.s.textContent = '00';
      return;
    }
    const s = Math.floor(diff/1000);
    els.d.textContent = String(Math.floor(s/86400)).padStart(2,'0');
    els.h.textContent = String(Math.floor((s%86400)/3600)).padStart(2,'0');
    els.m.textContent = String(Math.floor((s%3600)/60)).padStart(2,'0');
    els.s.textContent = String(s%60).padStart(2,'0');
  }
  tick();
  setInterval(tick, 1000);
})();

/* ---------- Generic field validation helpers ---------- */
function setFieldError(field, message){
  field.classList.add('invalid');
  const err = field.querySelector('.error-text');
  if(err) err.textContent = message;
}
function clearFieldError(field){
  field.classList.remove('invalid');
}
function validateRequired(field, input){
  if(!input.value || !input.value.trim()){
    setFieldError(field, 'This field is required.');
    return false;
  }
  clearFieldError(field);
  return true;
}
function validateEmail(field, input){
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if(!re.test(input.value.trim())){
    setFieldError(field, 'Enter a valid email address.');
    return false;
  }
  clearFieldError(field);
  return true;
}
function validatePhone(field, input){
  const digits = input.value.replace(/\D/g,'');
  if(digits.length < 9){
    setFieldError(field, 'Enter a valid phone number.');
    return false;
  }
  clearFieldError(field);
  return true;
}

/* ---------- Ticket form ---------- */
(function ticketForm(){
  const form = document.getElementById('ticket-form');
  if(!form) return;

  const tiers = form.querySelectorAll('.tier');
  const qtyInput = form.querySelector('#quantity');
  const subtotalEl = form.querySelector('[data-sum="subtotal"]');
  const feeEl = form.querySelector('[data-sum="fee"]');
  const totalEl = form.querySelector('[data-sum="total"]');
  const status = document.getElementById('ticket-status');
  const successPanel = document.getElementById('ticket-success');
  const stub = document.getElementById('stub');

  function selectedTier(){
    const checked = form.querySelector('input[name="tier"]:checked');
    return checked ? checked.value : null;
  }

  function updateSummary(){
    const tier = selectedTier() || 'regular';
    const qty = Math.max(1, parseInt(qtyInput.value || '1', 10));
    const unit = TICKET_PRICES[tier];
    const subtotal = unit * qty;
    const fee = Math.round(subtotal * 0.05);
    const total = subtotal + fee;
    subtotalEl.textContent = `GHS ${subtotal.toFixed(2)}`;
    feeEl.textContent = `GHS ${fee.toFixed(2)}`;
    totalEl.textContent = `GHS ${total.toFixed(2)}`;
  }

  tiers.forEach(t => {
    t.addEventListener('click', () => {
      tiers.forEach(x => x.classList.remove('selected'));
      t.classList.add('selected');
      t.querySelector('input[type="radio"]').checked = true;
      updateSummary();
    });
  });
  if(qtyInput) qtyInput.addEventListener('input', updateSummary);
  updateSummary();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.className = 'form-status';
    status.textContent = '';

    let valid = true;
    const nameField = form.querySelector('#name-field');
    const emailField = form.querySelector('#email-field');
    const phoneField = form.querySelector('#phone-field');
    const nameInput = form.querySelector('#full-name');
    const emailInput = form.querySelector('#email');
    const phoneInput = form.querySelector('#phone');

    if(!validateRequired(nameField, nameInput)) valid = false;
    if(!validateRequired(emailField, emailInput)) valid = false;
    else if(!validateEmail(emailField, emailInput)) valid = false;
    if(!validateRequired(phoneField, phoneInput)) valid = false;
    else if(!validatePhone(phoneField, phoneInput)) valid = false;
    if(!selectedTier()){
      status.className = 'form-status err';
      status.textContent = 'Please choose a ticket type before continuing.';
      valid = false;
    }

    if(!valid){
      if(status.textContent === ''){
        status.className = 'form-status err';
        status.textContent = 'Please fix the highlighted fields and try again.';
      }
      return;
    }

    const tier = selectedTier();
    const qty = Math.max(1, parseInt(qtyInput.value || '1', 10));
    const total = document.querySelector('[data-sum="total"]').textContent;
    const ref = 'SRCB-' + Math.random().toString(36).slice(2,8).toUpperCase();

    stub.innerHTML = `
      <div class="row"><span>Reference</span><b>${ref}</b></div>
      <div class="row"><span>Name</span><span>${nameInput.value.trim()}</span></div>
      <div class="row"><span>Ticket</span><span>${TICKET_LABELS[tier]}</span></div>
      <div class="row"><span>Quantity</span><span>${qty}</span></div>
      <div class="row"><span>Amount due</span><span>${total}</span></div>
      <div class="row"><span>Status</span><span>Pending payment confirmation</span></div>
    `;
    successPanel.style.display = 'block';
    form.style.display = 'none';
    successPanel.scrollIntoView({ behavior:'smooth', block:'start' });
  });
})();

/* ---------- Contact form ---------- */
(function contactForm(){
  const form = document.getElementById('contact-form');
  if(!form) return;
  const status = document.getElementById('contact-status');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    const nameField = form.querySelector('#c-name-field');
    const emailField = form.querySelector('#c-email-field');
    const msgField = form.querySelector('#c-message-field');
    const nameInput = form.querySelector('#c-name');
    const emailInput = form.querySelector('#c-email');
    const msgInput = form.querySelector('#c-message');

    if(!validateRequired(nameField, nameInput)) valid = false;
    if(!validateRequired(emailField, emailInput)) valid = false;
    else if(!validateEmail(emailField, emailInput)) valid = false;
    if(!validateRequired(msgField, msgInput)) valid = false;

    if(!valid){
      status.className = 'form-status err';
      status.textContent = 'Please fix the highlighted fields and try again.';
      return;
    }

    status.className = 'form-status ok';
    status.textContent = `Thanks ${nameInput.value.trim().split(' ')[0]} — your message has been noted. The UPSA SRC team will get back to you shortly.`;
    form.reset();
  });
})();

/* ---------- Gallery lightbox ---------- */
(function gallery(){
  const items = document.querySelectorAll('.gitem');
  const box = document.getElementById('lightbox');
  if(!items.length || !box) return;
  const img = box.querySelector('img');

  items.forEach(item => {
    item.addEventListener('click', () => {
      img.src = item.querySelector('img').src;
      img.alt = item.querySelector('img').alt;
      box.classList.add('open');
    });
  });
  box.addEventListener('click', (e) => {
    if(e.target === box || e.target.classList.contains('lightbox-close')) box.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape') box.classList.remove('open');
  });
})();