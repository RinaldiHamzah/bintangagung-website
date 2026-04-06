function getGuestCountFromQuickSearch(){
  let quickGuestSelect = document.getElementById('qs-guests');
  return quickGuestSelect ? Math.max(1, parseInt(quickGuestSelect.value || '2', 10) || 2) : 2;
}

function clearBookingMessages(){
  ['step1msg','step2msg','step3msg','step4msg'].forEach(id => {
    let el = document.getElementById(id);
    if(el) el.innerHTML = '';
  });
}

function resetBookingCompletion(){
  delete bk.completedRef;
  delete bk.confirmationDetails;
  delete bk.confirmationMeta;
}

function updateCheckoutConstraints(){
  let checkinField = document.getElementById('b-checkin');
  let checkoutField = document.getElementById('b-checkout');
  if(!checkinField || !checkoutField) return;

  let checkinValue = checkinField.value;
  if(!checkinValue) return;

  let nextDay = new Date(checkinValue + 'T00:00:00');
  nextDay.setDate(nextDay.getDate() + 1);
  let nextDayValue = nextDay.toISOString().split('T')[0];
  checkoutField.min = nextDayValue;

  if(!checkoutField.value || checkoutField.value <= checkinValue){
    checkoutField.value = nextDayValue;
  }
}

function syncGuestDraftFromFields(){
  let firstName = sanitizeSingleLine(document.getElementById('g-fname')?.value || '', 80);
  let lastName = sanitizeSingleLine(document.getElementById('g-lname')?.value || '', 80);
  let guestName = `${firstName} ${lastName}`.trim();
  bk.guestName = guestName;
  bk.email = sanitizeEmailInput(document.getElementById('g-email')?.value || '');
  bk.phone = sanitizePhoneInput(document.getElementById('g-phone')?.value || '');
  bk.nationality = sanitizeSingleLine(document.getElementById('g-nation')?.value || '', 80);
  bk.requests = sanitizeMultiLine(document.getElementById('g-requests')?.value || '', 500);
}

function syncGuestSelectors(totalGuests){
  let adultsSelect = document.getElementById('b-adults');
  let childrenSelect = document.getElementById('b-children');
  if(!adultsSelect || !childrenSelect) return;

  let safeGuestTotal = Math.min(4, Math.max(1, totalGuests || 2));
  adultsSelect.value = String(safeGuestTotal);
  childrenSelect.value = '0';
}

function populateGuestFieldsFromState(){
  let guestParts = (bk.guestName || '').split(' ');
  let firstName = guestParts.shift() || '';
  let lastName = guestParts.join(' ');
  let fieldMap = {
    'g-fname': firstName,
    'g-lname': lastName,
    'g-email': bk.email || '',
    'g-phone': bk.phone || '',
    'g-nation': bk.nationality || '',
    'g-requests': bk.requests || ''
  };

  Object.entries(fieldMap).forEach(([id, value]) => {
    let field = document.getElementById(id);
    if(field) field.value = value;
  });
}

function validateBookingDates(checkin, checkout){
  if(!checkin || !checkout){
    return { valid: false, message: t('choose_checkin_checkout_period') };
  }

  let start = new Date(checkin + 'T00:00:00');
  let end = new Date(checkout + 'T00:00:00');
  if(Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start){
    return { valid: false, message: t('checkout_after_checkin') };
  }

  return { valid: true };
}

function getSelectedRoom(){
  return rooms.find(room => room.id === bk.roomId);
}

function updateStepOneSummary(){
  let sumCheckin = document.getElementById('sum-ci');
  let sumCheckout = document.getElementById('sum-co');
  let sumNights = document.getElementById('sum-nights');
  let sumGuests = document.getElementById('sum-guests');
  if(sumCheckin) sumCheckin.textContent = bk.checkin ? fmtDate(bk.checkin) : '—';
  if(sumCheckout) sumCheckout.textContent = bk.checkout ? fmtDate(bk.checkout) : '—';
  if(sumNights) sumNights.textContent = bk.nights ? t('nights',{count:bk.nights}) : '—';
  if(sumGuests) sumGuests.textContent = t('guests_count',{count:bk.guests || 2});
}

function refreshBookingStepState(){
  if(bk.checkin && bk.checkout && bk.nights){
    renderAvailableRooms();
  }
  if(bk.roomId){
    updateSummaryBox();
  }
  updateStepOneSummary();
  populateGuestFieldsFromState();
}

function quickSearch(){
  let ci=document.getElementById('qs-checkin').value, co=document.getElementById('qs-checkout').value;
  showPage('booking');
  if(!ci||!co){showMsg('step1msg',t('choose_checkin_checkout'),'error');return;}
  if(new Date(co)<=new Date(ci)){showMsg('step1msg',t('checkout_after_checkin'),'error');return;}
  resetBookingCompletion();
  document.getElementById('b-checkin').value=ci; document.getElementById('b-checkout').value=co;
  let quickGuests = getGuestCountFromQuickSearch();
  bk.guests = quickGuests;
  syncGuestSelectors(quickGuests);
  updateCheckoutConstraints();
  goStep2();
}

function goStep2(){
  let ci=document.getElementById('b-checkin').value, co=document.getElementById('b-checkout').value;
  let dateValidation = validateBookingDates(ci, co);
  if(!dateValidation.valid){showMsg('step1msg',dateValidation.message,'error');return;}
  resetBookingCompletion();
  clearBookingMessages();
  let n=Math.round((new Date(co)-new Date(ci))/(864e5));
  bk.checkin=ci; bk.checkout=co; bk.nights=n;
  bk.guests=parseInt(document.getElementById('b-adults').value)+parseInt(document.getElementById('b-children').value);
  let selectedRoom = getSelectedRoom();
  if(selectedRoom && (!selectedRoom.available || bk.guests > selectedRoom.capacity)){
    bk.roomId = null;
    bk.roomName = '';
    bk.price = 0;
  }
  updateStepOneSummary();
  if(selectedRoom && selectedRoom.available && bk.guests <= selectedRoom.capacity){
    clearBookingMessages();
    populateGuestFieldsFromState();
    setBookingStep(3);
    updateSummaryBox();
    return;
  }
  setBookingStep(2);
  renderAvailableRooms();
}

function renderAvailableRooms(){
  let roomsWrap = document.getElementById('availableRooms');
  if(!roomsWrap) return;

  let stepMessage = document.getElementById('step2msg');
  let availableCount = 0;
  roomsWrap.innerHTML=rooms.map(r=>{
    let fitsGuestCount = (bk.guests || 1) <= r.capacity;
    let isSelectable = r.available && fitsGuestCount;
    if(isSelectable) availableCount += 1;
    let stateBadge = isSelectable
      ? `<span class="badge badge-green" style="position:absolute;top:12px;right:12px">${t('choose_room')}</span>`
      : fitsGuestCount
        ? `<span class="badge badge-red" style="position:absolute;top:12px;right:12px">${t('unavailable')}</span>`
        : `<span class="badge badge-yellow" style="position:absolute;top:12px;right:12px">${getCurrentLanguage()==='en' ? `Max ${r.capacity} guests` : `Maks. ${r.capacity} tamu`}</span>`;
    let capacityNote = !fitsGuestCount
      ? `<div style="font-size:11px;color:var(--yellow);margin-top:8px">${getCurrentLanguage()==='en' ? `This room can accommodate up to ${r.capacity} guests.` : `Kamar ini maksimal untuk ${r.capacity} tamu.`}</div>`
      : '';
    return `
    <div class="room-card" style="cursor:${isSelectable?'pointer':'not-allowed'};opacity:${isSelectable?1:0.6}" ${isSelectable?actionAttrs('select-room',{roomId:r.id}):''}>
      <div class="room-img"><div class="room-img-bg" style="background:linear-gradient(${r.color});height:100%;display:flex;align-items:center;justify-content:center;font-size:64px">${r.emoji}</div>
        ${stateBadge}
      </div>
      <div class="room-body"><div class="room-type">${getRoomField(r,'type')}</div><div class="room-name">${getRoomField(r,'name')}</div><div class="room-desc">${getRoomField(r,'desc').substring(0,80)}...</div>
      ${capacityNote}
      <div class="room-footer"><div class="room-price">${fmtPrice(r.price)} <span>${t('per_night')}</span></div><div style="font-size:11px;color:var(--text3)">👥 ${r.capacity} · 📐 ${r.size}m²</div></div></div>
    </div>`;
  }).join('');

  if(stepMessage){
    stepMessage.innerHTML = availableCount
      ? ''
      : `<div class="alert alert-error">${getCurrentLanguage()==='en' ? 'No available rooms match the selected dates and guest count yet. Please adjust your stay details.' : 'Belum ada kamar yang cocok dengan tanggal dan jumlah tamu yang dipilih. Silakan ubah detail menginap Anda.'}</div>`;
  }
}

function selectRoom(id){
  let r=rooms.find(x=>x.id===id); if(!r||!r.available) return;
  if((bk.guests || 1) > r.capacity){
    showMsg('step2msg',getCurrentLanguage()==='en' ? `This room is limited to ${r.capacity} guests.` : `Kamar ini maksimal untuk ${r.capacity} tamu.`,'error');
    return;
  }
  bk.roomId=id; bk.roomName=getRoomField(r,'name'); bk.price=r.price;
  clearBookingMessages();
  populateGuestFieldsFromState();
  setBookingStep(3);
  updateSummaryBox();
}

function goStep4(){
  let firstNameField = document.getElementById('g-fname');
  let lastNameField = document.getElementById('g-lname');
  let emailField = document.getElementById('g-email');
  let phoneField = document.getElementById('g-phone');
  let nationalityField = document.getElementById('g-nation');
  let requestsField = document.getElementById('g-requests');
  let fn=sanitizeSingleLine(firstNameField?.value || '', 80);
  let ln=sanitizeSingleLine(lastNameField?.value || '', 80);
  let em=sanitizeEmailInput(emailField?.value || '');
  let ph=sanitizePhoneInput(phoneField?.value || '');
  let nationality=sanitizeSingleLine(nationalityField?.value || '', 80);
  let requests=sanitizeMultiLine(requestsField?.value || '', 500);
  if(firstNameField) firstNameField.value = fn;
  if(lastNameField) lastNameField.value = ln;
  if(emailField) emailField.value = em;
  if(phoneField) phoneField.value = ph;
  if(nationalityField) nationalityField.value = nationality;
  if(requestsField) requestsField.value = requests;
  if(!fn||!ln||!em||!ph){showMsg('step3msg',t('complete_required_marked'),'error');return;}
  if(!isValidEmail(em)){showMsg('step3msg',t('invalid_email'),'error');return;}
  if(!isValidPhone(ph)){showMsg('step3msg',getCurrentLanguage()==='en'?'Phone number is too short.':'Nomor telepon tidak valid.','error');return;}
  clearBookingMessages();
  bk.guestName=fn+' '+ln; bk.email=em; bk.phone=ph;
  bk.nationality=nationality;
  bk.requests=requests;
  setBookingStep(4);
  updateSummaryBox();
}

function isValidCardExpiry(value){
  if(!/^\d{2}\/\d{2}$/.test(value)) return false;
  let [mm, yy] = value.split('/').map(Number);
  if(mm < 1 || mm > 12) return false;
  let now = new Date();
  let currentYear = now.getFullYear() % 100;
  let currentMonth = now.getMonth() + 1;
  return yy > currentYear || (yy === currentYear && mm >= currentMonth);
}

function processPayment(){
  let selectedRoom = getSelectedRoom();
  if(!selectedRoom){
    setBookingStep(2);
    showMsg('step2msg',getCurrentLanguage()==='en'?'Please choose a room first.':'Pilih kamar terlebih dahulu.','error');
    return;
  }
  if(!bk.checkin || !bk.checkout || !bk.nights){
    setBookingStep(1);
    showMsg('step1msg',t('choose_checkin_checkout_period'),'error');
    return;
  }
  if(!bk.guestName || !bk.email || !bk.phone){
    setBookingStep(3);
    showMsg('step3msg',getCurrentLanguage()==='en'?'Please complete guest information first.':'Lengkapi data tamu terlebih dahulu.','error');
    return;
  }
  if(bk.payMethod==='card'){
    let nm=document.getElementById('cc-name').value.trim();
    let num=document.getElementById('cc-num').value.replace(/\s/g,'');
    let exp=document.getElementById('cc-exp').value.trim();
    let cvv=document.getElementById('cc-cvv').value.trim();
    if(!nm||!num||!exp||!cvv){showMsg('step4msg',t('complete_card_info'),'error');return;}
    if(num.length<15){showMsg('step4msg',t('invalid_card_number'),'error');return;}
    if(!isValidCardExpiry(exp)){showMsg('step4msg',t('invalid_expiry'),'error');return;}
    if(cvv.replace(/\D/g,'').length < 3){showMsg('step4msg',getCurrentLanguage()==='en'?'Invalid CVV code.':'Kode CVV tidak valid.','error');return;}
  }
  clearBookingMessages();
  showProcessing();
}

function showProcessing(){
  let ov=document.getElementById('processingOverlay');
  let txt=document.getElementById('processingText');
  ov.style.display='flex';
  let steps=[
    {t:t('processing_gateway'),d:600},
    {t:t('verifying_payment'),d:700},
    {t:t('securing_transaction'),d:700},
    {t:t('confirming_booking'),d:600},
    {t:t('sending_email'),d:500},
  ];
  let i=0, delay=0;
  steps.forEach(s=>{
    setTimeout(()=>{txt.textContent=s.t;},delay);
    delay+=s.d;
  });
  setTimeout(()=>{
    ov.style.display='none';
    completeBooking();
  }, delay+400);
}

function buildConfirmationDetails(subtotal, tax, total, payLabel){
  let selectedRoom = getSelectedRoom();
  let roomName = selectedRoom ? getRoomField(selectedRoom,'name') : (bk.roomName || '—');
  return `
    <div class="confirm-section-title">${getCurrentLanguage()==='en'?'Guest Details':'Detail Tamu'}</div>
    <div class="confirm-row"><span>${t('guest_name')}</span><span>${bk.guestName||t('new_guest')}</span></div>
    <div class="confirm-row"><span>Email</span><span>${bk.email||''}</span></div>
    <div class="confirm-row"><span>${getCurrentLanguage()==='en'?'Phone':'Telepon'}</span><span>${bk.phone||'-'}</span></div>
    <div class="confirm-row"><span>${getCurrentLanguage()==='en'?'Nationality':'Kewarganegaraan'}</span><span>${bk.nationality||'-'}</span></div>
    <div class="confirm-section-title">${getCurrentLanguage()==='en'?'Stay Details':'Detail Menginap'}</div>
    <div class="confirm-row"><span>${t('room')}</span><span>${roomName}</span></div>
    <div class="confirm-row"><span>${t('checkin')}</span><span>${fmtDate(bk.checkin)}</span></div>
    <div class="confirm-row"><span>${t('checkout')}</span><span>${fmtDate(bk.checkout)}</span></div>
    <div class="confirm-row"><span>${t('duration')}</span><span>${t('nights',{count:bk.nights})}</span></div>
    <div class="confirm-section-title">${getCurrentLanguage()==='en'?'Payment Summary':'Ringkasan Pembayaran'}</div>
    <div class="confirm-row"><span>${t('subtotal')}</span><span>${fmtPrice(subtotal)}</span></div>
    <div class="confirm-row"><span>${t('tax')}</span><span>${fmtPrice(tax)}</span></div>
    <div class="confirm-row"><span>${t('payment_method')}</span><span>${payLabel}</span></div>
    ${bk.requests?`<div class="confirm-row"><span>${getCurrentLanguage()==='en'?'Special Requests':'Permintaan Khusus'}</span><span>${bk.requests}</span></div>`:''}
    <div class="confirm-row" style="font-weight:600;font-size:15px"><span>${t('total_paid')}</span><span style="color:var(--green)">✓ ${fmtPrice(total)}</span></div>`;
}

function completeBooking(){
  let r=rooms.find(x=>x.id===bk.roomId)||rooms[0];
  let subtotal=r.price*bk.nights;
  let tax=Math.round(subtotal*0.11);
  let total=subtotal+tax;
  let ref='HBA-'+Math.floor(100000+Math.random()*900000);
  let payLabel=getPaymentMethodLabel(bk.payMethod, bk.payMethod==='transfer' ? bk.selectedBank : bk.selectedEwallet);
  let roomName=getRoomField(r,'name');
  let confirmationDetails=buildConfirmationDetails(subtotal, tax, total, payLabel);
  document.getElementById('confirmRef').textContent=t('booking_ref_prefix')+ref;
  let issuedAt = document.getElementById('confirmIssuedAt');
  if(issuedAt){
    issuedAt.textContent = `${getCurrentLanguage()==='en'?'Issued':'Diterbitkan'}: ${new Date().toLocaleString(getLocaleCode(), {
      day:'2-digit',
      month:'short',
      year:'numeric',
      hour:'2-digit',
      minute:'2-digit'
    })}`;
  }
  document.getElementById('confirmDetails').innerHTML=confirmationDetails;
  bk.completedRef = ref;
  bk.confirmationMeta = { subtotal, tax, total, issuedAt: new Date().toISOString() };
  // Add to bookings list
  bookingData.unshift({
    ref,
    guest:sanitizeSingleLine(bk.guestName||t('new_guest'),120),
    room:roomName,
    checkin:bk.checkin,
    checkout:bk.checkout,
    nights:bk.nights,
    subtotal,
    tax,
    total,
    status:'confirmed',
    payMethod:payLabel,
    payStatus:'paid',
    email:sanitizeEmailInput(bk.email||''),
    phone:sanitizePhoneInput(bk.phone||''),
    nationality:sanitizeSingleLine(bk.nationality||'',80),
    requests:sanitizeMultiLine(bk.requests||'',500),
    createdAt:new Date().toISOString()
  });
  if(typeof persistAppState === 'function') persistAppState();
  setBookingStep(5);
}

function setBookingStep(n){
  let targetStep = n;
  if(targetStep > 1 && (!bk.checkin || !bk.checkout || !bk.nights)) targetStep = 1;
  if(targetStep > 2 && !bk.roomId) targetStep = 2;
  if(targetStep > 3 && (!bk.guestName || !bk.email || !bk.phone)) targetStep = 3;
  if(targetStep > 4 && !bk.completedRef) targetStep = 4;

  clearBookingMessages();
  for(let i=1;i<=5;i++){
    document.getElementById('bookingStep'+i).style.display=(i===targetStep)?'block':'none';
    let s=document.getElementById('s'+i);
    s.classList.remove('active','done');
    if(i<targetStep) s.classList.add('done');
    if(i===targetStep) s.classList.add('active');
  }
  if(targetStep >= 2) renderAvailableRooms();
  if(targetStep >= 3) updateSummaryBox();
  if(targetStep >= 3) populateGuestFieldsFromState();
  updateStepOneSummary();
}

function updateSummaryBox(){
  let r=rooms.find(x=>x.id===bk.roomId); if(!r) return;
  let sub=r.price*(bk.nights||1), tax=Math.round(sub*0.11), tot=sub+tax;
  let html=`
    <div class="order-row"><span>${t('room')}</span><strong>${getRoomField(r,'name')}</strong></div>
    <div class="order-row"><span>${t('checkin')}</span><strong>${fmtDate(bk.checkin)||'—'}</strong></div>
    <div class="order-row"><span>${t('checkout')}</span><strong>${fmtDate(bk.checkout)||'—'}</strong></div>
    <div class="order-row"><span>${t('duration')}</span><strong>${t('nights',{count:bk.nights||1})}</strong></div>
    <div class="order-row"><span>${getCurrentLanguage()==='en'?'Rate / night':'Tarif/malam'}</span><strong>${fmtPrice(r.price)}</strong></div>
    <div class="order-row"><span>${t('subtotal')}</span><strong>${fmtPrice(sub)}</strong></div>
    <div class="order-row"><span>${t('tax')}</span><strong>${fmtPrice(tax)}</strong></div>
    <div class="order-total"><span>${getCurrentLanguage()==='en'?'Total':'Total'}</span><strong>${fmtPrice(tot)}</strong></div>`;
  ['summaryBox3','summaryBox4'].forEach(id=>{let el=document.getElementById(id);if(el)el.innerHTML=html;});
}

function refreshBookingLocale(){
  refreshBookingStepState();
  if(bk.completedRef && bk.confirmationMeta){
    let confirmRef = document.getElementById('confirmRef');
    let confirmDetails = document.getElementById('confirmDetails');
    let issuedAt = document.getElementById('confirmIssuedAt');
    let payLabel=getPaymentMethodLabel(bk.payMethod, bk.payMethod==='transfer' ? bk.selectedBank : bk.selectedEwallet);
    if(confirmRef) confirmRef.textContent = t('booking_ref_prefix') + bk.completedRef;
    if(issuedAt) issuedAt.textContent = `${getCurrentLanguage()==='en'?'Issued':'Diterbitkan'}: ${new Date(bk.confirmationMeta.issuedAt).toLocaleString(getLocaleCode(), {
      day:'2-digit',
      month:'short',
      year:'numeric',
      hour:'2-digit',
      minute:'2-digit'
    })}`;
    if(confirmDetails) confirmDetails.innerHTML = buildConfirmationDetails(
      bk.confirmationMeta.subtotal,
      bk.confirmationMeta.tax,
      bk.confirmationMeta.total,
      payLabel
    );
  }
}

// Payment method selection
function selectPayMethod(m){
  bk.payMethod=m;
  ['card','transfer','ewallet'].forEach(x=>{
    document.getElementById('pm-'+x).classList.toggle('selected',x===m);
    document.getElementById('payment-'+x).style.display=(x===m)?'block':'none';
  });
}

function selectBank(b){
  bk.selectedBank=b;
  document.querySelectorAll('[id^=bank-]').forEach(el=>el.classList.remove('selected'));
  document.getElementById('bank-'+b).classList.add('selected');
}

function selectEwallet(e){
  bk.selectedEwallet=e;
  document.querySelectorAll('[id^=ew-]').forEach(el=>el.classList.remove('selected'));
  document.getElementById('ew-'+e).classList.add('selected');
}

function handleBookingFieldChange(event){
  let target = event.target;
  if(!target) return;

  switch(target.id){
    case 'b-checkin':
      updateCheckoutConstraints();
      bk.checkin = target.value || '';
      bk.checkout = document.getElementById('b-checkout')?.value || '';
      bk.nights = (bk.checkin && bk.checkout && new Date(bk.checkout) > new Date(bk.checkin))
        ? Math.round((new Date(bk.checkout) - new Date(bk.checkin)) / 864e5)
        : 0;
      updateStepOneSummary();
      break;
    case 'b-checkout':
      bk.checkin = document.getElementById('b-checkin')?.value || '';
      bk.checkout = target.value || '';
      bk.nights = (bk.checkin && bk.checkout && new Date(bk.checkout) > new Date(bk.checkin))
        ? Math.round((new Date(bk.checkout) - new Date(bk.checkin)) / 864e5)
        : 0;
      updateStepOneSummary();
      break;
    case 'b-adults':
    case 'b-children':
      bk.guests = (parseInt(document.getElementById('b-adults')?.value || '0',10) || 0)
        + (parseInt(document.getElementById('b-children')?.value || '0',10) || 0);
      updateStepOneSummary();
      if(document.getElementById('bookingStep2')?.style.display !== 'none'){
        renderAvailableRooms();
      }
      break;
    case 'g-fname':
    case 'g-lname':
    case 'g-email':
    case 'g-phone':
    case 'g-nation':
    case 'g-requests':
      syncGuestDraftFromFields();
      break;
    case 'cc-num':
      formatCard(target);
      break;
    case 'cc-exp':
      formatExpiry(target);
      break;
    case 'cc-cvv':
      target.value = target.value.replace(/\D/g,'').substring(0,4);
      break;
    default:
      break;
  }
}

function initBookingFlow(){
  updateCheckoutConstraints();
  bk.checkin = document.getElementById('b-checkin')?.value || bk.checkin || '';
  bk.checkout = document.getElementById('b-checkout')?.value || bk.checkout || '';
  if(bk.checkin && bk.checkout && new Date(bk.checkout) > new Date(bk.checkin)){
    bk.nights = Math.round((new Date(bk.checkout) - new Date(bk.checkin)) / 864e5);
  }
  bk.guests = (parseInt(document.getElementById('b-adults')?.value || '0',10) || 0)
    + (parseInt(document.getElementById('b-children')?.value || '0',10) || 0) || bk.guests || 2;
  updateStepOneSummary();
  document.addEventListener('input', handleBookingFieldChange);
  document.addEventListener('change', handleBookingFieldChange);
}
