
  // Nav scroll state
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll(); window.addEventListener('scroll', onScroll, {passive:true});

  // Mobile menu
  const menuBtn = document.getElementById('menuBtn');
  const navlinks = document.getElementById('navlinks');
  menuBtn.addEventListener('click', () => navlinks.classList.toggle('open'));
  navlinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navlinks.classList.remove('open')));

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
  }, {threshold:0.14, rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.reveal').forEach((el,i) => {
    el.style.transitionDelay = (Math.min(i%5,4)*70)+'ms';
    io.observe(el);
  });

  // FAQ accordion
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    q.addEventListener('click', () => {
      const open = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(o => {o.classList.remove('open'); o.querySelector('.faq-a').style.maxHeight=null;});
      if(!open){ item.classList.add('open'); a.style.maxHeight = a.scrollHeight+'px'; }
    });
  });

  // Loop signature interaction
  const steps = Array.from(document.querySelectorAll('.loop-step'));
  const ring = document.getElementById('loopRing');
  const kEl = document.getElementById('loopK');
  const sEl = document.getElementById('loopS');
  const prog = document.getElementById('loopProgress');
  const labels = ['Choose','Remind','Replace','Return','Reward'];
  const circ = 251.3;
  let dots = [];
  if(ring){
    // place dots around ring
    const R = 40, cx=50, cy=50;
    steps.forEach((_,i) => {
      const ang = (-90 + i*(360/steps.length)) * Math.PI/180;
      const x = cx + R*Math.cos(ang), y = cy + R*Math.sin(ang);
      const d = document.createElement('div');
      d.className='loop-dot'+(i===0?' active':'');
      d.textContent = String(i+1);
      d.style.left = x+'%'; d.style.top = y+'%';
      d.dataset.i = i;
      d.addEventListener('click',()=>setActive(i));
      ring.appendChild(d);
      dots.push(d);
    });
  }
  function setActive(i){
    steps.forEach((s,j)=>s.classList.toggle('active', i===j));
    dots.forEach((d,j)=>d.classList.toggle('active', i===j));
    if(kEl){ kEl.textContent = String(i+1).padStart(2,'0'); sEl.textContent = labels[i]; }
    if(prog){ prog.style.strokeDashoffset = circ - (circ*((i+1)/steps.length)); }
  }
  steps.forEach(s => s.addEventListener('click', ()=>setActive(+s.dataset.i)));
  if(prog) prog.style.strokeDashoffset = circ - circ*(1/steps.length);

  // Auto-advance loop while in view
  let loopTimer=null, cur=0;
  const howSec = document.getElementById('how');
  if(howSec && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const loopIo = new IntersectionObserver((es)=>{
      es.forEach(e=>{
        if(e.isIntersecting){ loopTimer = setInterval(()=>{cur=(cur+1)%steps.length; setActive(cur);}, 2600); }
        else if(loopTimer){ clearInterval(loopTimer); loopTimer=null; }
      });
    }, {threshold:0.4});
    loopIo.observe(howSec);
    steps.forEach(s=>s.addEventListener('click',()=>{cur=+s.dataset.i;}));
    dots.forEach(d=>d.addEventListener('click',()=>{cur=+d.dataset.i;}));
  }

  // ---------- Waitlist -> Google Forms ----------
  const WAITLIST = {
    formActionUrl: "",
    fields: { name:"", email:"", city:"" }
  };
  async function sendToGoogle(data){
    if(!WAITLIST.formActionUrl) return;
    const body = new URLSearchParams();
    Object.entries(WAITLIST.fields).forEach(([k,id])=>{ if(id && data[k]) body.append(id, data[k]); });
    if([...body.keys()].length === 0) return;
    await fetch(WAITLIST.formActionUrl, { method:"POST", mode:"no-cors", body });
  }
  document.querySelectorAll('[data-form]').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const email = form.querySelector('[data-field="email"]');
      const btn = form.querySelector('button');
      const note = form.parentElement.querySelector('.form-note');
      if(!email.value || !email.validity.valid){ email.focus(); return; }
      const data = {};
      form.querySelectorAll('[data-field]').forEach(i => data[i.dataset.field] = i.value.trim());
      const original = btn.textContent;
      btn.disabled = true; btn.textContent = "Adding you...";
      try {
        await sendToGoogle(data);
        btn.textContent = "You're on the list \u2713";
        btn.style.background = 'var(--sage)'; btn.style.color = '#fff';
        form.querySelectorAll('input').forEach(i => { i.value=''; i.disabled=true; });
        email.placeholder = 'Thanks - see you at launch!';
      } catch(err){
        btn.disabled = false; btn.textContent = original;
        if(note) note.innerHTML = '<span class="form-error">Something went wrong - please try again.</span>';
      }
    });
  });


  const ICON_BY_ID = {"toothbrush": "<svg viewBox=\"0 0 120 120\" fill=\"none\" stroke=\"#2F4736\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M34 80 L72 42\"/><path d=\"M68 38 a9 9 0 0 1 13 13 l-5 5 -13 -13 z\" fill=\"rgba(150,156,110,.3)\"/><path d=\"M62 32 l5 -7 M71 39 l6 -6 M79 48 l7 -5\"/></svg>", "comb": "<svg viewBox=\"0 0 120 120\" fill=\"none\" stroke=\"#2F4736\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"26\" y=\"42\" width=\"68\" height=\"18\" rx=\"4\" fill=\"rgba(150,156,110,.28)\"/><path d=\"M33 60 v20 M43 60 v20 M53 60 v20 M63 60 v20 M73 60 v20 M83 60 v20\"/></svg>", "loofah": "<svg viewBox=\"0 0 120 120\" fill=\"none\" stroke=\"#2F4736\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"60\" cy=\"60\" r=\"30\" fill=\"rgba(150,156,110,.22)\"/><path d=\"M60 30 a30 30 0 0 1 21 51\"/><path d=\"M60 42 a18 18 0 0 1 13 31\"/><path d=\"M60 52 a8 8 0 1 0 6 3\"/></svg>", "shampoo-bar": "<svg viewBox=\"0 0 120 120\" fill=\"none\" stroke=\"#2F4736\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"36\" y=\"46\" width=\"48\" height=\"36\" rx=\"11\" fill=\"rgba(150,156,110,.28)\"/><path d=\"M60 30 q9 10 0 18 q-9 -8 0 -18 z\" fill=\"rgba(193,158,104,.45)\"/><path d=\"M46 62 h28\"/></svg>", "soap-bar": "<svg viewBox=\"0 0 120 120\" fill=\"none\" stroke=\"#2F4736\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"30\" y=\"46\" width=\"60\" height=\"34\" rx=\"13\" fill=\"rgba(150,156,110,.28)\"/><circle cx=\"50\" cy=\"60\" r=\"5\" fill=\"#fff\"/><circle cx=\"64\" cy=\"66\" r=\"3.5\" fill=\"#fff\"/><circle cx=\"70\" cy=\"56\" r=\"2.5\" fill=\"#fff\"/></svg>", "diapers": "<svg viewBox=\"0 0 120 120\" fill=\"none\" stroke=\"#2F4736\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M28 46 h64 q-4 26 -32 34 q-28 -8 -32 -34 z\" fill=\"rgba(150,156,110,.28)\"/><path d=\"M28 46 q32 16 64 0\"/><path d=\"M52 66 h16\"/></svg>", "cloth-pads": "<svg viewBox=\"0 0 120 120\" fill=\"none\" stroke=\"#2F4736\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M45 38 q15 -7 30 0 q11 22 0 44 q-15 7 -30 0 q-11 -22 0 -44 z\" fill=\"rgba(150,156,110,.28)\"/><path d=\"M43 56 q-11 2 -11 9 q0 7 11 7 M77 56 q11 2 11 9 q0 7 -11 7\"/></svg>"};

  // ======================= SHOP / CART =======================
  // ---- SETUP: paste your Orders Google Form values (see README section 4) ----
  const ORDERS = {
    formActionUrl: "",   // your Orders form .../formResponse url
    fields: {
      name:"", phone:"", email:"", address:"", city:"", pincode:"", order:"", total:""
    }
  };
  // ---- SETUP: your WhatsApp business number in international format, digits only ----
  // e.g. "919876543210"  (91 = India). Leave "" to hide WhatsApp buttons.
  const WA_NUMBER = "";

  const inr = n => '\u20B9' + Number(n||0).toLocaleString('en-IN');
  const CART_KEY = 'regen_cart';

  function getCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch(e){ return []; } }
  function saveCart(c){ try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch(e){} updateCartCount(); }
  function clearCart(){ try { localStorage.removeItem(CART_KEY); } catch(e){} updateCartCount(); }
  function cartCount(){ return getCart().reduce((n,i)=>n+i.qty,0); }
  function cartTotal(){ return getCart().reduce((s,i)=>s+i.price*i.qty,0); }
  function keyOf(i){ return i.id + '|' + (i.variant||''); }

  function updateCartCount(){
    const n = cartCount();
    document.querySelectorAll('[data-cart-count]').forEach(el=>{
      el.textContent = n; el.style.display = n>0 ? 'flex' : 'none';
    });
  }

  function addToCart(item){
    const c = getCart();
    const ex = c.find(i => keyOf(i) === keyOf(item));
    if(ex) ex.qty += item.qty; else c.push(item);
    saveCart(c);
  }
  function setQty(idx, delta){
    const c = getCart(); if(!c[idx]) return;
    c[idx].qty += delta;
    if(c[idx].qty <= 0) c.splice(idx,1);
    saveCart(c); renderCart();
  }
  function removeItem(idx){ const c=getCart(); c.splice(idx,1); saveCart(c); renderCart(); }

  // ---- product page: add-to-cart buttons ----
  document.querySelectorAll('.add-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const card = btn.closest('.product-card');
      const sel = card ? card.querySelector('[data-variant-select]') : null;
      let variant = '', unit = btn.dataset.unit || '';
      if(sel){ variant = sel.value; unit = sel.selectedOptions[0].dataset.unit || unit; }
      addToCart({ id:btn.dataset.id, name:btn.dataset.name, price:+btn.dataset.price, unit, variant, qty:1 });
      const t = btn.textContent; btn.textContent = 'Added \u2713'; btn.disabled = true;
      setTimeout(()=>{ btn.textContent = t; btn.disabled = false; }, 1200);
    });
  });

  // ---- WhatsApp helpers ----
  function waFromCart(){
    if(!WA_NUMBER) return '';
    const c = getCart(); if(!c.length) return '';
    const lines = ["Hi REGEN! I'd like to order:", ""];
    c.forEach(i => lines.push("- " + i.qty + "x " + i.name + (i.variant? " ("+i.variant+")":"") + " = " + inr(i.price*i.qty)));
    lines.push("", "Total: " + inr(cartTotal()));
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join("\n"));
  }
  function waFromOrder(o){
    if(!WA_NUMBER) return '';
    const lines = ["Hi REGEN! Confirming my order " + o.ref + ":", ""];
    o.items.forEach(i => lines.push("- " + i.qty + "x " + i.name + (i.variant? " ("+i.variant+")":"") + " = " + inr(i.price*i.qty)));
    lines.push("", "Total: " + inr(o.total), "",
      "Name: " + o.name, "Phone: " + o.phone,
      "Address: " + o.address + ", " + o.city + " - " + o.pincode);
    if(o.email) lines.push("Email: " + o.email);
    if(o.notes) lines.push("Notes: " + o.notes);
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join("\n"));
  }

  // ---- cart page render ----
  function renderCart(){
    const root = document.getElementById('cart-root'); if(!root) return;
    const cart = getCart();
    if(!cart.length){
      root.innerHTML =
        '<div class="empty-cart">' +
          '<div class="why-ico"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.4 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L23 7H6"/></svg></div>' +
          '<h3>Your cart is empty</h3>' +
          '<p>Browse our eco-friendly essentials and add something you love.</p>' +
          '<a href="products.html" class="btn btn-primary">Go to shop</a>' +
        '</div>';
      return;
    }
    const rows = cart.map((it,idx)=>{
      const icon = ICON_BY_ID[it.id] || '';
      const meta = [it.variant, it.unit].filter(Boolean).join(' \u00B7 ');
      return '<div class="cart-row">' +
        '<div class="cart-thumb">'+icon+'</div>' +
        '<div><div class="ci-name">'+it.name+'</div>' +
        '<div class="ci-meta">'+meta+'</div>' +
        '<button class="ci-remove" data-remove="'+idx+'">Remove</button></div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end">' +
          '<div class="qty"><button data-dec="'+idx+'" aria-label="Decrease">\u2212</button><span>'+it.qty+'</span><button data-inc="'+idx+'" aria-label="Increase">+</button></div>' +
          '<div class="ci-line">'+inr(it.price*it.qty)+'</div>' +
        '</div></div>';
    }).join('');

    const waCart = waFromCart();
    const waBtn = waCart ? '<a class="btn wa-btn" href="'+waCart+'" target="_blank" rel="noopener">Order on WhatsApp instead</a>' : '';

    const form =
      '<div class="checkout-form">' +
        '<label>Full name *</label><input id="co-name" type="text" autocomplete="name" placeholder="Your name">' +
        '<label>Phone number *</label><input id="co-phone" type="tel" autocomplete="tel" placeholder="10-digit mobile">' +
        '<label>Email</label><input id="co-email" type="email" autocomplete="email" placeholder="you@email.com">' +
        '<label>Delivery address *</label><textarea id="co-address" autocomplete="street-address" placeholder="House / street / area"></textarea>' +
        '<div class="field-2"><div><label>City *</label><input id="co-city" list="in-cities" placeholder="City"></div>' +
        '<div><label>Pincode *</label><input id="co-pincode" inputmode="numeric" placeholder="6-digit"></div></div>' +
        '<label>Notes (optional)</label><textarea id="co-notes" placeholder="Anything we should know?"></textarea>' +
        '<div class="co-actions">' +
          '<button id="place-order-btn" class="btn btn-primary">Place order \u2013 '+inr(cartTotal())+'</button>' +
          waBtn +
        '</div>' +
        '<p class="co-note">No online payment now \u2013 we\u2019ll confirm your order, delivery and payment (cash on delivery available) directly.</p>' +
      '</div>';

    root.innerHTML =
      '<div class="cart-wrap">' +
        '<div class="cart-items">'+rows+'</div>' +
        '<aside class="summary">' +
          '<h3>Order summary</h3>' +
          '<div class="sum-row"><span>Items</span><span>'+cartCount()+'</span></div>' +
          '<div class="sum-row"><span>Subtotal</span><span>'+inr(cartTotal())+'</span></div>' +
          '<div class="sum-row"><span>Delivery</span><span>Confirmed on order</span></div>' +
          '<div class="sum-total"><span>Total</span><span>'+inr(cartTotal())+'</span></div>' +
          form +
        '</aside>' +
      '</div>';

    root.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click',()=>setQty(+b.dataset.inc,1)));
    root.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click',()=>setQty(+b.dataset.dec,-1)));
    root.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>removeItem(+b.dataset.remove)));
    const po = document.getElementById('place-order-btn');
    if(po) po.addEventListener('click', placeOrder);
  }

  async function sendOrderToGoogle(order, summary){
    if(!ORDERS.formActionUrl) return;
    const map = { name:order.name, phone:order.phone, email:order.email, address:order.address,
                  city:order.city, pincode:order.pincode, order:summary, total:inr(order.total) };
    const body = new URLSearchParams();
    Object.entries(ORDERS.fields).forEach(([k,id])=>{ if(id && map[k]) body.append(id, map[k]); });
    if([...body.keys()].length === 0) return;
    await fetch(ORDERS.formActionUrl, { method:"POST", mode:"no-cors", body });
  }

  function placeOrder(){
    const cart = getCart(); if(!cart.length) return;
    const g = id => document.getElementById(id);
    const fields = {
      name:g('co-name'), phone:g('co-phone'), email:g('co-email'),
      address:g('co-address'), city:g('co-city'), pincode:g('co-pincode'), notes:g('co-notes')
    };
    Object.values(fields).forEach(el=>el && el.classList.remove('invalid'));
    const required = ['name','phone','address','city','pincode'];
    for(const k of required){
      if(!fields[k].value.trim()){ fields[k].classList.add('invalid'); fields[k].focus(); return; }
    }
    const v = k => fields[k].value.trim();
    const now = new Date();
    const ref = 'REGEN-' + now.toISOString().slice(2,10).replace(/-/g,'') + '-' + Math.floor(1000+Math.random()*9000);
    const summary = cart.map(i => i.qty + 'x ' + i.name + (i.variant? ' ('+i.variant+')':'') + ' = ' + inr(i.price*i.qty)).join('\n');
    const order = { ref, name:v('name'), phone:v('phone'), email:v('email'), address:v('address'),
                    city:v('city'), pincode:v('pincode'), notes:v('notes'),
                    items:cart, total:cartTotal(), placedAt:now.toISOString() };
    const btn = g('place-order-btn'); btn.disabled = true; btn.textContent = 'Placing order...';
    sendOrderToGoogle(order, summary).catch(()=>{}).finally(()=>{
      try { localStorage.setItem('regen_last_order', JSON.stringify(order)); } catch(e){}
      clearCart();
      window.location.href = 'order-confirmation.html';
    });
  }

  // ---- confirmation page render ----
  function renderConfirmation(){
    const root = document.getElementById('confirm-root'); if(!root) return;
    let order = null; try { order = JSON.parse(localStorage.getItem('regen_last_order')); } catch(e){}
    if(!order){
      root.innerHTML =
        '<div class="confirm-card"><div class="confirm-badge"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.4 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L23 7H6"/></svg></div>' +
        '<h2>No recent order</h2><p>Looks like there\u2019s no order to show yet.</p>' +
        '<a href="products.html" class="btn btn-primary">Go to shop</a></div>';
      return;
    }
    const lines = order.items.map(i =>
      '<div class="ol-row"><span>'+i.qty+'\u00D7 '+i.name+(i.variant? ' ('+i.variant+')':'')+'</span><span>'+inr(i.price*i.qty)+'</span></div>'
    ).join('');
    const first = (order.name||'').split(' ')[0] || 'there';
    const wa = waFromOrder(order);
    const waBtn = wa ? '<a class="btn wa-btn" href="'+wa+'" target="_blank" rel="noopener">Confirm on WhatsApp</a>' : '';
    root.innerHTML =
      '<div class="confirm-card">' +
        '<div class="confirm-badge"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div>' +
        '<span class="eyebrow" style="justify-content:center">Order received</span>' +
        '<h2>Thank you, '+first+'!</h2>' +
        '<p>We\u2019ve noted your order and our team will reach out on '+order.phone+' to confirm the details, delivery and payment (cash on delivery available).</p>' +
        '<div class="order-ref">Order ref: '+order.ref+'</div>' +
        '<div class="order-lines">'+lines+
          '<div class="ol-total"><span>Total</span><span>'+inr(order.total)+'</span></div>' +
          '<div class="ol-ship">Deliver to: '+order.address+', '+order.city+' \u2013 '+order.pincode+'</div>' +
        '</div>' +
        '<div class="confirm-actions">'+waBtn+'<a href="products.html" class="btn btn-ghost">Continue shopping</a></div>' +
      '</div>';
  }

  updateCartCount();
  renderCart();
  renderConfirmation();

  // ===== ENRICH v1 =====
  (function(){
    const nums = document.querySelectorAll('[data-count]');
    if(!nums.length) return;
    const fmt = n => n.toLocaleString('en-IN');
    const run = el => {
      const target = +el.dataset.count, pre = el.dataset.prefix||'', suf = el.dataset.suffix||'';
      const dur = 1100, t0 = performance.now();
      const step = t => { const p = Math.min((t-t0)/dur,1); const e = 1-Math.pow(1-p,3);
        el.textContent = pre + fmt(Math.round(target*e)) + suf; if(p<1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    if(!('IntersectionObserver' in window)){ nums.forEach(run); return; }
    const io = new IntersectionObserver((es)=>{ es.forEach(e=>{ if(e.isIntersecting){ run(e.target); io.unobserve(e.target);} }); },{threshold:.6});
    nums.forEach(n=>io.observe(n));
  })();
  (function(){
    // ---- SETUP: paste a YouTube/Vimeo EMBED url to turn on the brand video (see README) ----
    const VIDEO_URL = "";
    const frame = document.getElementById('brand-video'); if(!frame || !VIDEO_URL) return;
    frame.innerHTML = '<iframe src="'+VIDEO_URL+'" title="REGEN story" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" allowfullscreen></iframe>';
  })();
