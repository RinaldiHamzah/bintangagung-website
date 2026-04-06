function escapeActionValue(value){
  return String(value)
    .replace(/&/g,'&amp;')
    .replace(/"/g,'&quot;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;');
}

function actionAttrs(action, params = {}){
  let attrs = [`data-action="${escapeActionValue(action)}"`];
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    let attrKey = key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    attrs.push(`data-${attrKey}="${escapeActionValue(value)}"`);
  });
  return attrs.join(' ');
}

function isNativeInteractive(element){
  return /^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(element.tagName);
}

function refreshActionAccessibility(root = document){
  root.querySelectorAll('[data-action]').forEach(element => {
    if (isNativeInteractive(element)) return;
    if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '0');
    if (!element.hasAttribute('role')) element.setAttribute('role', 'button');
  });
}

function handleActionClick(event){
  let trigger = event.target.closest('[data-action]');
  if(!trigger) return;

  let { action } = trigger.dataset;
  if(!action) return;

  if(trigger.tagName === 'A' || trigger.tagName === 'BUTTON') event.preventDefault();

  switch(action){
    case 'show-page': showPage(trigger.dataset.page); break;
    case 'navigate': window.location.href = trigger.dataset.href; break;
    case 'quick-search': quickSearch(); break;
    case 'submit-contact': submitContact(); break;
    case 'go-step2': goStep2(); break;
    case 'go-step4': goStep4(); break;
    case 'set-booking-step': setBookingStep(Number(trigger.dataset.step)); break;
    case 'select-pay-method': selectPayMethod(trigger.dataset.method); break;
    case 'select-bank': selectBank(trigger.dataset.bank); break;
    case 'select-ewallet': selectEwallet(trigger.dataset.ewallet); break;
    case 'process-payment': processPayment(); break;
    case 'print-confirm': printConfirm(); break;
    case 'admin-login': adminLogin(); break;
    case 'admin-section':
      adminSection(trigger.dataset.section);
      if(typeof closeAdminSidebar === 'function') closeAdminSidebar();
      break;
    case 'toggle-admin-sidebar':
      if(typeof toggleAdminSidebar === 'function') toggleAdminSidebar();
      break;
    case 'close-admin-sidebar':
      if(typeof closeAdminSidebar === 'function') closeAdminSidebar();
      break;
    case 'open-room-detail': openRoomDetail(Number(trigger.dataset.roomId)); break;
    case 'book-room': bookRoom(Number(trigger.dataset.roomId)); break;
    case 'select-room': selectRoom(Number(trigger.dataset.roomId)); break;
    case 'view-booking': viewBooking(trigger.dataset.ref); break;
    case 'edit-booking': showEditBookingForm(trigger.dataset.ref); break;
    case 'confirm-booking': confirmBk(trigger.dataset.ref); break;
    case 'cancel-booking': cancelBk(trigger.dataset.ref); break;
    case 'confirm-cancel-booking': confirmCancelBk(trigger.dataset.ref); break;
    case 'show-add-booking-form': showAddBookingForm(); break;
    case 'save-admin-booking': saveAdminBooking(); break;
    case 'save-booking-edit': saveBookingEdit(); break;
    case 'verify-payment': verifyPayment(trigger.dataset.ref); break;
    case 'print-receipt': printReceipt(trigger.dataset.ref); break;
    case 'show-add-room-form': showAddRoomForm(); break;
    case 'save-new-room': saveNewRoom(); break;
    case 'clear-add-room':
      document.getElementById('addRoomArea').innerHTML='';
      break;
    case 'edit-room': editRoom(Number(trigger.dataset.roomId)); break;
    case 'toggle-room': toggleRoom(Number(trigger.dataset.roomId)); break;
    case 'read-message': readMsg(Number(trigger.dataset.messageId)); break;
    case 'mark-read': markRead(Number(trigger.dataset.messageId)); break;
    case 'mark-all-read': markAllMessagesRead(); break;
    case 'close-admin-modal': closeAdminModal(); break;
    case 'save-room-edit': saveRoomEdit(); break;
    case 'export-subscribers': exportSubscribers(); break;
    case 'copy-subscriber': copySubscriber(trigger.dataset.email); break;
    case 'toggle-subscriber': toggleSubscriberStatus(Number(trigger.dataset.subscriberId)); break;
    case 'send-newsletter': sendNewsletter(trigger.dataset.email); break;
    case 'save-admin-password': saveAdminPassword(); break;
    case 'save-hotel-settings': saveHotelSettings(); break;
    case 'save-payment-settings': savePaymentSettings(); break;
    case 'save-communication-settings': saveCommunicationSettings(); break;
    case 'alert':
      if(typeof showAdminNotice === 'function') showAdminNotice(trigger.dataset.message);
      else alert(trigger.dataset.message);
      break;
    default: break;
  }
}

function handleActionKeydown(event){
  if(event.key !== 'Enter' && event.key !== ' ') return;

  let trigger = event.target.closest('[data-action]');
  if(!trigger || isNativeInteractive(trigger)) return;

  event.preventDefault();
  trigger.click();
}

function startClock(){
  setInterval(()=>{
    let el=document.getElementById('adminClock');
    if(el) el.textContent=new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'})+' WIB';
  },1000);
}

// ═══════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════
function showPage(p){
  document.querySelectorAll('.page').forEach(el=>el.classList.remove('active'));
  document.querySelectorAll('.nav-links a').forEach(el=>el.classList.remove('active'));
  document.getElementById('page-'+p).classList.add('active');
  let nav=document.querySelector('[data-page="'+p+'"]');
  if(nav) nav.classList.add('active');
  window.scrollTo(0,0);
  if(p==='admin'){adminSection('dashboard');}
  if(p==='booking' && typeof refreshBookingStepState === 'function'){refreshBookingStepState();}
}

// ═══════════════════════════════════
// ROOM RENDERING
// ═══════════════════════════════════
function roomCard(r,fn){
  let roomType = getRoomField(r,'type');
  let roomName = getRoomField(r,'name');
  let roomDesc = getRoomField(r,'desc');
  let amenities = getRoomAmenities(r);
  let av=r.available?`<span class="badge badge-green" style="position:absolute;top:12px;right:12px">${t('available')}</span>`:`<span class="badge badge-red" style="position:absolute;top:12px;right:12px">${t('unavailable')}</span>`;
  let action=fn==='openRoomDetail'?'open-room-detail':'book-room';
  return `<div class="room-card" ${actionAttrs(action,{roomId:r.id})}>
    <div class="room-img"><div class="room-img-bg" style="background:linear-gradient(${r.color});height:100%;display:flex;align-items:center;justify-content:center;font-size:64px">${r.emoji}</div>${av}</div>
    <div class="room-body"><div class="room-type">${roomType}</div><div class="room-name">${roomName}</div><div class="room-desc">${roomDesc.substring(0,90)}...</div>
    <div class="room-amenities">${amenities.slice(0,4).map(a=>`<span class="amenity-tag">${a}</span>`).join('')}</div>
    <div class="room-footer"><div class="room-price">${fmtPrice(r.price)} <span>${t('per_night')}</span></div><div style="font-size:11px;color:var(--text3)">👥 ${r.capacity} · 📐 ${r.size}m²</div></div></div>
  </div>`;
}
function roomListItem(r){
  let roomType = getRoomField(r,'type');
  let roomName = getRoomField(r,'name');
  let roomDesc = getRoomField(r,'desc');
  let beds = getRoomField(r,'beds');
  let facilityItems=getRoomAmenities(r).slice(0,6).map(item=>`<li>${item}</li>`).join('');
  let statusBadge=r.available?`<span class="badge badge-green">${t('available')}</span>`:`<span class="badge badge-red">${t('unavailable')}</span>`;
  let actionButton=r.available
    ? `<button class="btn-gold" ${actionAttrs('book-room',{roomId:r.id})}>${t('book_this_room')}</button>`
    : `<button class="btn-gold" style="opacity:0.45;cursor:not-allowed" disabled>${t('unavailable')}</button>`;
  return `<article class="room-list-item">
    <div class="room-list-media">
      <div class="room-list-visual" style="background:linear-gradient(${r.color})">
        <div class="room-list-emoji">${r.emoji}</div>
      </div>
    </div>
    <div class="room-list-body">
      <div class="room-list-top">
        <div>
          <div class="room-type">${roomType}</div>
          <h2 class="room-list-title">${roomName}</h2>
        </div>
        ${statusBadge}
      </div>
      <p class="room-list-desc">${roomDesc}</p>
      <div class="room-list-meta">
        <span>👥 ${t('guests_count',{count:r.capacity})}</span>
        <span>📐 ${r.size} m²</span>
        <span>🛏️ ${beds}</span>
      </div>
      <ul class="room-list-features">${facilityItems}</ul>
      <div class="room-list-actions">
        <div>
          <div class="room-list-price-label">${t('from_price')}</div>
          <div class="room-price">${fmtPrice(r.price)} <span>${t('per_night')}</span></div>
        </div>
        <div class="room-list-buttons">
          <button class="btn-outline" ${actionAttrs('open-room-detail',{roomId:r.id})}>${getCurrentLanguage()==='en'?'View Details':'Lihat Detail'}</button>
          ${actionButton}
        </div>
      </div>
    </div>
  </article>`;
}
function renderFeaturedRooms(){document.getElementById('featuredRooms').innerHTML=rooms.slice(0,3).map(r=>roomCard(r,'openRoomDetail')).join('');}
function renderAllRooms(){document.getElementById('allRoomsGrid').innerHTML=rooms.map(roomListItem).join('');}

function openRoomDetail(id){
  let r=rooms.find(x=>x.id===id); if(!r) return;
  let roomType = getRoomField(r,'type');
  let roomName = getRoomField(r,'name');
  let beds = getRoomField(r,'beds');
  let roomDesc = getRoomField(r,'desc');
  let amenities = getRoomAmenities(r);
  document.getElementById('roomDetailContent').innerHTML=`
    <div class="room-detail-hero" style="background:linear-gradient(${r.color})">
      <div style="position:absolute;inset:0;background:rgba(0,0,0,0.45)"></div>
      <div style="position:relative;z-index:2">
        <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:var(--gold);margin-bottom:8px">${roomType}</div>
        <h1 style="font-family:var(--ff-display);font-size:clamp(36px,5vw,64px);color:white;font-weight:300;margin-bottom:12px">${roomName}</h1>
        <div style="display:flex;gap:20px;color:rgba(255,255,255,0.65);font-size:13px"><span>👥 ${t('up_to_guests',{count:r.capacity})}</span><span>📐 ${r.size} m²</span><span>🛏️ ${beds}</span></div>
      </div>
    </div>
    <div class="room-detail-body">
      <div>
        <h3 style="font-family:var(--ff-display);font-size:28px;font-weight:400;margin-bottom:16px">${t('room_summary')}</h3>
        <p style="color:var(--text2);line-height:1.8;margin-bottom:28px">${roomDesc}</p>
        <h4 style="font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:0.12em;color:var(--text3);margin-bottom:16px">${t('room_facilities')}</h4>
        <ul class="amenity-list">${amenities.map(a=>`<li>${a}</li>`).join('')}</ul>
        <button class="btn-outline" style="color:var(--dark);border-color:rgba(0,0,0,0.15)" ${actionAttrs('show-page',{page:'rooms'})}>${t('back_to_rooms')}</button>
      </div>
      <div class="price-box">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.15em;color:var(--text3);margin-bottom:6px">${t('from_price')}</div>
        <div class="price-big">${fmtPrice(r.price)} <span>${t('per_night')}</span></div>
        <div style="font-size:12px;color:var(--text3);margin-bottom:20px">${t('breakfast_for_two')}</div>
        ${r.available?`<button class="full-btn" ${actionAttrs('book-room',{roomId:r.id})}>${t('book_this_room')}</button>`:`<button class="full-btn" style="opacity:0.4;cursor:not-allowed" disabled>${t('currently_unavailable')}</button>`}
        <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--cream-dark);font-size:12px;color:var(--text3);line-height:1.9">✓ ${t('free_cancel_48h')}<br>✓ ${t('breakfast_for_two')}<br>✓ ${t('free_wifi')}<br>✓ ${t('no_hidden_fees')}</div>
      </div>
    </div>`;
  showPage('room-detail');
}

function bookRoom(id){
  let r=rooms.find(x=>x.id===id); if(!r) return;
  if(typeof resetBookingCompletion === 'function') resetBookingCompletion();
  bk.roomId=id; bk.roomName=getRoomField(r,'name'); bk.price=r.price;
  showPage('booking');
  setBookingStep(1);
  if(typeof updateStepOneSummary === 'function') updateStepOneSummary();
}

// Card input formatters
function formatCard(el){
  let v=el.value.replace(/\D/g,'').substring(0,16);
  el.value=v.replace(/(.{4})/g,'$1 ').trim();
}
function formatExpiry(el){
  let v=el.value.replace(/\D/g,'').substring(0,4);
  if(v.length>=2) v=v.substring(0,2)+'/'+v.substring(2);
  el.value=v;
}

function printConfirm(){window.print();}

// ═══════════════════════════════════
// CONTACT
// ═══════════════════════════════════
function submitContact(){
  let emailField = document.getElementById('c-email');
  let em = sanitizeEmailInput(emailField.value);
  emailField.value = em;
  if(!em){showMsg('contactAlert',t('complete_required_fields'),'error');return;}
  if(!isValidEmail(em)){showMsg('contactAlert',t('invalid_email'),'error');return;}
  let alreadySubscribed=subscribers.some(subscriber=>subscriber.email.toLowerCase()===em.toLowerCase());
  if(!alreadySubscribed){
    subscribers.unshift({
      id: Date.now(),
      email: em,
      date: new Date().toISOString().split('T')[0],
      source: 'website',
      status: 'active'
    });
    if(typeof persistAppState === 'function') persistAppState();
  }
  showMsg('contactAlert',t('subscribe_success'),'success');
  emailField.value='';
}
