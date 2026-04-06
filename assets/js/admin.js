const adminAuthStorageKey = 'bintang-agung-admin-auth-state-v1';
const maxAdminLoginAttempts = 5;
const adminLockDurationMs = 5 * 60 * 1000;

function getAdminAuthState(){
  try{
    let raw = localStorage.getItem(adminAuthStorageKey);
    if(!raw) return { failedAttempts: 0, lockedUntil: 0 };
    let parsed = JSON.parse(raw);
    return {
      failedAttempts: Math.max(0, parseInt(parsed.failedAttempts, 10) || 0),
      lockedUntil: Math.max(0, parseInt(parsed.lockedUntil, 10) || 0)
    };
  }catch{
    return { failedAttempts: 0, lockedUntil: 0 };
  }
}

function setAdminAuthState(state){
  try{
    localStorage.setItem(adminAuthStorageKey, JSON.stringify({
      failedAttempts: Math.max(0, parseInt(state.failedAttempts, 10) || 0),
      lockedUntil: Math.max(0, parseInt(state.lockedUntil, 10) || 0)
    }));
  }catch{
    // ignore storage issues
  }
}

function clearAdminAuthState(){
  setAdminAuthState({ failedAttempts: 0, lockedUntil: 0 });
}

function adminLogin(){
  let u=sanitizeSingleLine(document.getElementById('adm-user')?.value || '', 60);
  let p=String(document.getElementById('adm-pass')?.value || '');
  let now = Date.now();
  let authState = getAdminAuthState();

  if(authState.lockedUntil > now){
    let remainingSeconds = Math.max(1, Math.ceil((authState.lockedUntil - now) / 1000));
    showMsg('loginAlert',`Terlalu banyak percobaan login. Coba lagi dalam ${remainingSeconds} detik.`,'error');
    return;
  }

  if(u===adminAccount.username&&p===adminAccount.password){
    clearAdminAuthState();
    showPage('admin');
    if(adminAccount.password === 'admin123'){
      showAdminNotice('Keamanan: password default masih aktif. Segera ubah password di menu Pengaturan > Keamanan Akun.', 'Peringatan Keamanan');
    }
    return;
  }

  let failedAttempts = authState.failedAttempts + 1;
  if(failedAttempts >= maxAdminLoginAttempts){
    setAdminAuthState({ failedAttempts: 0, lockedUntil: now + adminLockDurationMs });
    showMsg('loginAlert','Akun dikunci sementara selama 5 menit karena terlalu banyak percobaan login.','error');
    return;
  }

  setAdminAuthState({ failedAttempts, lockedUntil: 0 });
  showMsg('loginAlert',`Username atau password salah. Percobaan tersisa: ${maxAdminLoginAttempts - failedAttempts}.`,'error');
}

// ═══════════════════════════════════
// ADMIN SECTIONS
// ═══════════════════════════════════
const sectionTitles={dashboard:'Ringkasan Dashboard',bookings:'Manajemen Booking',payments:'Manajemen Pembayaran',rooms:'Manajemen Kamar',customers:'Manajemen Pelanggan',gallery:'Manajemen Galeri',subscribers:'Langganan Email',settings:'Pengaturan Sistem'};
const bookingStatusLabel={confirmed:'Dikonfirmasi',pending:'Menunggu',cancelled:'Dibatalkan'};
const paymentStatusLabel={paid:'Lunas',pending:'Menunggu',awaiting:'Menunggu Verifikasi',refunded:'Dikembalikan'};
const adminUiState={currentSection:'dashboard',bookingSearch:'',bookingStatus:'all',roomFilter:'all',customerSearch:'',subscriberFilter:'all',subscriberSearch:'',editingRoomId:null,editingBookingRef:null};

function generateBookingReference(){
  return 'HBA-' + Math.floor(100000 + Math.random() * 900000);
}

function getBookingRoomOptions(selectedRoomId = ''){
  return rooms.map(room => `<option value="${room.id}"${String(selectedRoomId)===String(room.id)?' selected':''}>${room.type} • ${room.name} • ${fmtPrice(room.price)}${room.available?'':' • Terisi'}</option>`).join('');
}

function getBookingStatusBadge(status){
  return `badge-${status==='confirmed'?'green':status==='pending'?'yellow':'red'}`;
}

function getPaymentStatusBadge(status){
  return `badge-${status==='paid'?'green':status==='pending'||status==='awaiting'?'yellow':status==='refunded'?'blue':'red'}`;
}

function renderAdminSectionLead(eyebrow, title, description, stats = []){
  return `
    <div class="admin-section-lead">
      <div>
        <div class="admin-section-eyebrow">${eyebrow}</div>
        <h3 class="admin-section-title">${title}</h3>
        <p class="admin-section-desc">${description}</p>
      </div>
      <div class="admin-kpi-strip">
        ${stats.map(stat=>`<div class="admin-kpi-chip"><span>${stat.label}</span><strong>${stat.value}</strong></div>`).join('')}
      </div>
    </div>`;
}

function getAdminDraftRoom(){
  let roomId = document.getElementById('ab-room')?.value || '';
  return rooms.find(item => String(item.id) === String(roomId)) || rooms[0];
}

function getAdminBookingDraftValues(){
  let room = getAdminDraftRoom();
  let checkin = document.getElementById('ab-checkin')?.value || '';
  let checkout = document.getElementById('ab-checkout')?.value || '';
  let nights = (checkin && checkout && new Date(checkout) > new Date(checkin))
    ? Math.round((new Date(checkout) - new Date(checkin)) / 864e5)
    : 0;
  let subtotal = room ? room.price * nights : 0;
  let tax = Math.round(subtotal * 0.11);
  let total = subtotal + tax;
  return { room, checkin, checkout, nights, subtotal, tax, total };
}

function syncAdminBookingDates(){
  let checkinField = document.getElementById('ab-checkin');
  let checkoutField = document.getElementById('ab-checkout');
  if(!checkinField || !checkoutField || !checkinField.value) return;
  let nextDay = new Date(checkinField.value + 'T00:00:00');
  nextDay.setDate(nextDay.getDate() + 1);
  let minCheckout = nextDay.toISOString().split('T')[0];
  checkoutField.min = minCheckout;
  if(!checkoutField.value || checkoutField.value <= checkinField.value){
    checkoutField.value = minCheckout;
  }
}

function updateAdminBookingDraft(){
  let refField = document.getElementById('ab-ref');
  let summary = document.getElementById('adminBookingSummary');
  let roomHint = document.getElementById('adminBookingRoomHint');
  let formMessage = document.getElementById('adminBookingFormMsg');
  if(!summary) return;

  if(refField && !refField.value){
    refField.value = generateBookingReference();
  }

  syncAdminBookingDates();
  let { room, checkin, checkout, nights, subtotal, tax, total } = getAdminBookingDraftValues();
  if(roomHint){
    roomHint.textContent = room.available
      ? `Status kamar saat ini: Tersedia`
      : `Status kamar saat ini: Terisi, booking manual akan dicatat oleh admin.`;
  }
  if(formMessage && formMessage.innerHTML){
    formMessage.innerHTML = '';
  }
  summary.innerHTML = `
    <div class="admin-detail-item"><span>Kamar</span><strong>${room.name}</strong></div>
    <div class="admin-detail-item"><span>Check-in</span><strong>${checkin || '-'}</strong></div>
    <div class="admin-detail-item"><span>Check-out</span><strong>${checkout || '-'}</strong></div>
    <div class="admin-detail-item"><span>Jumlah Malam</span><strong>${nights ? `${nights} malam` : '-'}</strong></div>
    <div class="admin-detail-item"><span>Tarif / Malam</span><strong>${fmtPrice(room.price)}</strong></div>
    <div class="admin-detail-item"><span>Subtotal</span><strong>${fmtPrice(subtotal)}</strong></div>
    <div class="admin-detail-item"><span>Pajak 11%</span><strong>${fmtPrice(tax)}</strong></div>
    <div class="admin-detail-item full" style="grid-column:1/-1"><span>Total Booking</span><strong>${fmtPrice(total)}</strong></div>
  `;
}

function refreshAdminCounts(){
  let pendingBadge=document.getElementById('pendingBadge');
  if(pendingBadge) pendingBadge.textContent=bookingData.filter(x=>x.status==='pending').length;
  let subscriberBadge=document.getElementById('subscriberBadge');
  if(subscriberBadge) subscriberBadge.textContent=subscribers.length;
}

function rerenderAdminSection(){
  adminSection(adminUiState.currentSection);
}

function saveAdminState(){
  if(typeof persistAppState === 'function') persistAppState();
  refreshAdminCounts();
}

function openAdminModal(title, content){
  let modal=document.getElementById('adminModal');
  let modalTitle=document.getElementById('adminModalTitle');
  let modalBody=document.getElementById('adminModalBody');
  if(!modal||!modalTitle||!modalBody) return;
  modalTitle.textContent=title;
  modalBody.innerHTML=content;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden','false');
}

function closeAdminModal(){
  let modal=document.getElementById('adminModal');
  let modalBody=document.getElementById('adminModalBody');
  if(!modal||!modalBody) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden','true');
  modalBody.innerHTML='';
  adminUiState.editingRoomId=null;
  adminUiState.editingBookingRef=null;
}

function toggleAdminSidebar(forceOpen){
  let layout=document.querySelector('.admin-layout');
  if(!layout) return;
  let shouldOpen=typeof forceOpen==='boolean'?forceOpen:!layout.classList.contains('sidebar-open');
  layout.classList.toggle('sidebar-open', shouldOpen);
  document.body.classList.toggle('admin-sidebar-open', shouldOpen);
}

function closeAdminSidebar(){
  toggleAdminSidebar(false);
}

function showAdminNotice(message, title = 'Informasi'){
  openAdminModal(title, `
    <div class="admin-detail-grid">
      <div class="admin-detail-item full" style="grid-column:1/-1"><span>Informasi</span><strong>${message}</strong></div>
    </div>
    <div class="admin-modal-actions">
      <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Tutup</button>
    </div>
  `);
}

function adminSection(s){
  adminUiState.currentSection=s;
  document.querySelectorAll('.admin-nav-item').forEach(el=>el.classList.remove('active'));
  let nav=document.getElementById('anav-'+s); if(nav) nav.classList.add('active');
  document.getElementById('adminPageTitle').textContent=sectionTitles[s]||s;
  document.getElementById('adminBreadcrumb').innerHTML='Admin › <span>'+sectionTitles[s]+'</span>';
  let c=document.getElementById('adminContent');
  const fns={dashboard:renderDash,bookings:renderBookings,payments:renderPayments,rooms:renderRooms,customers:renderCustomers,gallery:renderGallery,subscribers:renderSubscribers,settings:renderSettings};
  if(fns[s]) c.innerHTML=fns[s]();
  refreshAdminCounts();
}

// ── DASHBOARD ──
function renderDash(){
  let confirmed=bookingData.filter(b=>b.status==='confirmed').length;
  let pending=bookingData.filter(b=>b.status==='pending').length;
  let subscriberCount=subscribers.length;
  let today=new Date().toISOString().split('T')[0];
  let todaySubscribers=subscribers.filter(subscriber=>subscriber.date===today).length;
  let revenue=bookingData.filter(b=>b.payStatus==='paid').reduce((s,b)=>s+b.total,0);
  let months=['Jan','Feb','Mar','Apr','May','Jun'];
  let vals=[14200000,18500000,22100000,17300000,25600000,revenue];
  let maxV=Math.max(...vals);
  let bars=months.map((m,i)=>{
    let pct=Math.round((vals[i]/maxV)*100);
    let col=i===5?'var(--gold)':'var(--dark3)';
    return `<div class="chart-bar-col">
      <div class="chart-val">${i===5?fmtM(vals[i]):fmtM(vals[i])}</div>
      <div class="chart-bar" style="height:${pct}%;background:${col};min-height:8px"></div>
      <div class="chart-label">${m}</div>
    </div>`;
  }).join('');
  return `
  <div class="dashboard-lead">
    <div class="dashboard-hero">
      <h3>Ringkasan Operasional Hari Ini</h3>
      <p>Gunakan dashboard ini untuk memantau booking, pembayaran, status kamar, dan pertumbuhan langganan email dari website publik yang sekarang aktif.</p>
      <div class="dashboard-hero-actions">
        <button class="btn-gold" style="padding:10px 18px;font-size:12px" ${actionAttrs('admin-section',{section:'bookings'})}>Lihat Booking</button>
        <button class="btn-outline" style="color:white;border-color:rgba(255,255,255,0.2);padding:10px 18px;font-size:12px" ${actionAttrs('admin-section',{section:'subscribers'})}>Langganan Email</button>
      </div>
    </div>
    <div class="admin-panel-mini">
      <h4>Prioritas Cepat</h4>
      <div class="admin-mini-list">
        <div class="admin-mini-item"><span>Booking menunggu</span><strong>${pending}</strong></div>
        <div class="admin-mini-item"><span>Booking terkonfirmasi</span><strong>${confirmed}</strong></div>
        <div class="admin-mini-item"><span>Subscriber hari ini</span><strong>${todaySubscribers}</strong></div>
        <div class="admin-mini-item"><span>Kamar tersedia</span><strong>${rooms.filter(r=>r.available).length}</strong></div>
      </div>
    </div>
  </div>
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-card-accent" style="background:var(--gold)"></div><div class="stat-icon-bg">📋</div><div class="stat-label">Total Booking</div><div class="stat-value">${bookingData.length}</div><div class="stat-change up">↑ +3 minggu ini</div></div>
    <div class="stat-card"><div class="stat-card-accent" style="background:#16a34a"></div><div class="stat-icon-bg">💰</div><div class="stat-label">Total Pendapatan</div><div class="stat-value">${fmtM(revenue)}</div><div class="stat-change up">↑ +12% vs bulan lalu</div></div>
    <div class="stat-card"><div class="stat-card-accent" style="background:#2563eb"></div><div class="stat-icon-bg">🏨</div><div class="stat-label">Tingkat Hunian</div><div class="stat-value">78%</div><div class="stat-change up">↑ +5% bulan ini</div></div>
    <div class="stat-card"><div class="stat-card-accent" style="background:#ca8a04"></div><div class="stat-icon-bg">✉️</div><div class="stat-label">Langganan Email</div><div class="stat-value">${subscriberCount}</div><div class="stat-change neutral">${todaySubscribers} subscriber baru hari ini</div></div>
  </div>
  <div class="admin-split admin-split-main">
    <div class="admin-card">
      <div class="admin-card-header"><span class="admin-card-title">Pendapatan Bulanan (Rp)</span><span class="badge badge-green">Live</span></div>
      <div style="padding:20px">
        <div class="chart-bar-wrap">${bars}</div>
      </div>
    </div>
    <div class="admin-card">
      <div class="admin-card-header"><span class="admin-card-title">Status Kamar</span></div>
      <div style="padding:16px">
        ${rooms.map(r=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--cream-dark);font-size:12px">
          <span>${r.emoji} ${r.name}</span><span class="${r.available?'badge badge-green':'badge badge-red'}">${r.available?'Tersedia':'Terisi'}</span>
        </div>`).join('')}
      </div>
    </div>
  </div>
  <div class="admin-split admin-split-equal">
    <div class="admin-card">
      <div class="admin-card-header"><span class="admin-card-title">Booking Terbaru</span><button ${actionAttrs('admin-section',{section:'bookings'})} class="action-btn action-btn-default">Lihat Semua</button></div>
      <table class="admin-table">
        <thead><tr><th>Tamu</th><th>Kamar</th><th>Status</th><th>Total</th></tr></thead>
        <tbody>${bookingData.slice(0,5).map(b=>`<tr>
          <td><strong>${b.guest}</strong><div style="font-size:11px;color:var(--text3)">${b.ref}</div></td>
          <td>${b.room}</td>
          <td><span class="badge badge-${b.status==='confirmed'?'green':b.status==='pending'?'yellow':'red'}">${bookingStatusLabel[b.status]||b.status}</span></td>
          <td style="font-weight:500">${fmtPrice(b.total)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="admin-card">
      <div class="admin-card-header"><span class="admin-card-title">Langganan Email Terbaru</span><button ${actionAttrs('admin-section',{section:'subscribers'})} class="action-btn action-btn-default">Lihat Semua</button></div>
      <div style="padding:0 16px">
        ${subscribers.slice(0,5).map(subscriber=>`<div style="padding:12px 0;border-bottom:1px solid var(--cream-dark);display:flex;gap:10px;align-items:flex-start">
          <div style="width:8px;height:8px;border-radius:50%;background:var(--gold);margin-top:5px;flex-shrink:0"></div>
          <div style="flex:1;min-width:0">
            <div style="font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${subscriber.email}</div>
            <div style="color:var(--text3);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Sumber: ${subscriber.source} · Status: ${subscriber.status==='active'?'Aktif':'Nonaktif'}</div>
          </div>
          <div style="font-size:10px;color:var(--text3);white-space:nowrap">${subscriber.date}</div>
        </div>`).join('')}
      </div>
    </div>
  </div>`;
}

// ── BOOKINGS ──
function renderBookings(){
  let filtered=bookingData.filter(b=>{
    let matchesSearch=!adminUiState.bookingSearch||`${b.ref} ${b.guest} ${b.email} ${b.room}`.toLowerCase().includes(adminUiState.bookingSearch.toLowerCase());
    let matchesStatus=adminUiState.bookingStatus==='all'||b.status===adminUiState.bookingStatus;
    return matchesSearch&&matchesStatus;
  });
  let statBtns=`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">
    <span class="badge badge-green">✓ Dikonfirmasi: ${bookingData.filter(b=>b.status==='confirmed').length}</span>
    <span class="badge badge-yellow">⏳ Menunggu: ${bookingData.filter(b=>b.status==='pending').length}</span>
    <span class="badge badge-red">✗ Dibatalkan: ${bookingData.filter(b=>b.status==='cancelled').length}</span>
  </div>`;
  let rows=filtered.map(b=>`<tr>
    <td style="font-weight:600;color:var(--gold);font-size:12px">${b.ref}</td>
    <td><div style="font-weight:500">${b.guest}</div><div style="font-size:11px;color:var(--text3)">${b.email}</div></td>
    <td>${b.room}</td>
    <td>${b.checkin}</td>
    <td>${b.checkout}</td>
    <td style="text-align:center">${b.nights}</td>
    <td style="font-weight:500">${fmtPrice(b.total)}</td>
    <td><span class="badge ${getBookingStatusBadge(b.status)}">${bookingStatusLabel[b.status]||b.status}</span></td>
    <td><span class="badge ${getPaymentStatusBadge(b.payStatus)}">${paymentStatusLabel[b.payStatus]||b.payStatus}</span></td>
    <td>
      <div class="admin-actions-compact">
        <button class="action-btn action-btn-default action-btn-compact" ${actionAttrs('view-booking',{ref:b.ref})}>👁 Detail</button>
        <button class="action-btn action-btn-blue action-btn-compact" ${actionAttrs('edit-booking',{ref:b.ref})}>✏️ Edit</button>
        ${b.status==='pending'?`<button class="action-btn action-btn-green action-btn-compact" ${actionAttrs('confirm-booking',{ref:b.ref})}>✓ Konfirmasi</button>`:''}
        ${b.status!=='cancelled'?`<button class="action-btn action-btn-red action-btn-compact" ${actionAttrs('cancel-booking',{ref:b.ref})}>✗ Batal</button>`:''}
      </div>
    </td>
  </tr>`).join('')||`<tr><td colspan="10" style="text-align:center;color:var(--text3);padding:24px">Tidak ada data booking yang cocok dengan filter.</td></tr>`;
  return `
  ${renderAdminSectionLead(
    'Reservasi',
    'Kontrol Reservasi Harian',
    'Pantau booking masuk, cek status pembayaran, dan lakukan perubahan data tamu tanpa harus meninggalkan dashboard.',
    [
      {label:'Total',value:bookingData.length},
      {label:'Menunggu',value:bookingData.filter(b=>b.status==='pending').length},
      {label:'Terverifikasi',value:bookingData.filter(b=>b.payStatus==='paid').length}
    ]
  )}
  <div class="admin-toolbar">
    <div class="admin-toolbar-group">
      <input class="admin-input" id="bookingSearchInput" style="max-width:220px" placeholder="🔍 Cari booking..." value="${adminUiState.bookingSearch}">
      <select class="admin-input" id="bookingStatusFilter" style="max-width:170px">
        <option value="all"${adminUiState.bookingStatus==='all'?' selected':''}>Semua Status</option>
        <option value="confirmed"${adminUiState.bookingStatus==='confirmed'?' selected':''}>Dikonfirmasi</option>
        <option value="pending"${adminUiState.bookingStatus==='pending'?' selected':''}>Menunggu</option>
        <option value="cancelled"${adminUiState.bookingStatus==='cancelled'?' selected':''}>Dibatalkan</option>
      </select>
    </div>
    <button class="btn-gold" style="padding:9px 18px;font-size:12px" ${actionAttrs('show-add-booking-form')}>+ Booking Manual</button>
  </div>
  <div style="font-size:12px;color:var(--text3);margin-bottom:10px">Menampilkan <strong style="color:var(--dark)">${filtered.length}</strong> dari ${bookingData.length} booking</div>
  ${statBtns}
  <div class="admin-card admin-card-table admin-card-bookings">
    <table class="admin-table admin-table-bookings">
      <thead><tr><th>Referensi</th><th>Tamu</th><th>Kamar</th><th>Check-in</th><th>Check-out</th><th>Malam</th><th>Total</th><th>Status</th><th>Pembayaran</th><th>Aksi</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

function viewBooking(ref){
  let b=bookingData.find(x=>x.ref===ref); if(!b) return;
  openAdminModal(`Booking ${b.ref}`, `
    <div class="admin-detail-grid">
      <div class="admin-detail-item"><span>Nama Tamu</span><strong>${b.guest}</strong></div>
      <div class="admin-detail-item"><span>Email</span><strong>${b.email}</strong></div>
      <div class="admin-detail-item"><span>Telepon</span><strong>${b.phone||'-'}</strong></div>
      <div class="admin-detail-item"><span>Kewarganegaraan</span><strong>${b.nationality||'-'}</strong></div>
      <div class="admin-detail-item"><span>Kamar</span><strong>${b.room}</strong></div>
      <div class="admin-detail-item"><span>Check-in</span><strong>${b.checkin}</strong></div>
      <div class="admin-detail-item"><span>Check-out</span><strong>${b.checkout}</strong></div>
      <div class="admin-detail-item"><span>Jumlah Malam</span><strong>${b.nights} malam</strong></div>
      <div class="admin-detail-item"><span>Metode Bayar</span><strong>${b.payMethod}</strong></div>
      <div class="admin-detail-item"><span>Status Booking</span><strong>${bookingStatusLabel[b.status]||b.status}</strong></div>
      <div class="admin-detail-item"><span>Status Pembayaran</span><strong>${paymentStatusLabel[b.payStatus]||b.payStatus}</strong></div>
      <div class="admin-detail-item"><span>Subtotal</span><strong>${fmtPrice(b.subtotal)}</strong></div>
      <div class="admin-detail-item"><span>Pajak</span><strong>${fmtPrice(b.tax)}</strong></div>
      <div class="admin-detail-item full" style="grid-column:1/-1"><span>Permintaan Khusus</span><strong>${b.requests||'-'}</strong></div>
      <div class="admin-detail-item full" style="grid-column:1/-1"><span>Total</span><strong>${fmtPrice(b.total)}</strong></div>
    </div>
    <div class="admin-modal-actions">
      <button class="action-btn action-btn-blue" ${actionAttrs('edit-booking',{ref:b.ref})}>✏️ Edit Booking</button>
      ${b.status==='pending'?`<button class="action-btn action-btn-green" ${actionAttrs('confirm-booking',{ref:b.ref})}>✓ Konfirmasi</button>`:''}
      ${b.status!=='cancelled'?`<button class="action-btn action-btn-red" ${actionAttrs('cancel-booking',{ref:b.ref})}>✗ Batalkan</button>`:''}
      <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Tutup</button>
    </div>
  `);
}

function confirmBk(ref){
  let b=bookingData.find(x=>x.ref===ref); if(!b) return;
  b.status='confirmed'; b.payStatus='paid';
  saveAdminState();
  closeAdminModal();
  rerenderAdminSection();
}

function cancelBk(ref){
  let b=bookingData.find(x=>x.ref===ref); if(!b) return;
  openAdminModal(`Batalkan ${b.ref}`, `
    <div class="admin-detail-grid">
      <div class="admin-detail-item"><span>Tamu</span><strong>${b.guest}</strong></div>
      <div class="admin-detail-item"><span>Kamar</span><strong>${b.room}</strong></div>
      <div class="admin-detail-item"><span>Check-in</span><strong>${b.checkin}</strong></div>
      <div class="admin-detail-item"><span>Total</span><strong>${fmtPrice(b.total)}</strong></div>
      <div class="admin-detail-item full" style="grid-column:1/-1"><span>Konfirmasi</span><strong>Booking ini akan diubah menjadi dibatalkan dan status pembayaran menjadi dikembalikan.</strong></div>
    </div>
    <div class="admin-modal-actions">
      <button class="action-btn action-btn-red" ${actionAttrs('confirm-cancel-booking',{ref:b.ref})}>Ya, Batalkan Booking</button>
      <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Tutup</button>
    </div>
  `);
}

function confirmCancelBk(ref){
  let b=bookingData.find(x=>x.ref===ref); if(!b) return;
  b.status='cancelled'; b.payStatus='refunded';
  saveAdminState();
  closeAdminModal();
  rerenderAdminSection();
}

function showAddBookingForm(){
  let today=new Date();
  let tomorrow=new Date(today);
  tomorrow.setDate(today.getDate()+1);
  let checkin=today.toISOString().split('T')[0];
  let checkout=tomorrow.toISOString().split('T')[0];
  openAdminModal('Tambah Booking Manual', `
    <div class="admin-booking-modal">
      <div class="admin-booking-form">
        <div class="admin-booking-section">
          <div class="admin-booking-section-title">Informasi Booking</div>
          <div id="adminBookingFormMsg"></div>
          <div class="admin-form-grid">
            <div class="admin-field"><label class="admin-label">Referensi</label><input class="admin-input" id="ab-ref" readonly></div>
            <div class="admin-field"><label class="admin-label">Nama Tamu</label><input class="admin-input" id="ab-guest-name" placeholder="Budi Santoso"></div>
            <div class="admin-field"><label class="admin-label">Email</label><input class="admin-input" id="ab-email" type="email" placeholder="budi@email.com"></div>
            <div class="admin-field"><label class="admin-label">Telepon</label><input class="admin-input" id="ab-phone" placeholder="0812 3456 7890"></div>
            <div class="admin-field"><label class="admin-label">Kewarganegaraan</label><input class="admin-input" id="ab-nationality" placeholder="Indonesia"></div>
            <div class="admin-field"><label class="admin-label">Kamar</label><select class="admin-input" id="ab-room">${getBookingRoomOptions(rooms[0]?.id || '')}</select><div class="admin-inline-help" id="adminBookingRoomHint"></div></div>
            <div class="admin-field"><label class="admin-label">Check-in</label><input class="admin-input" id="ab-checkin" type="date" value="${checkin}"></div>
            <div class="admin-field"><label class="admin-label">Check-out</label><input class="admin-input" id="ab-checkout" type="date" value="${checkout}"></div>
            <div class="admin-field"><label class="admin-label">Metode Bayar</label><select class="admin-input" id="ab-pay-method"><option>Kartu Kredit</option><option>Transfer Bank</option><option>GoPay</option><option>OVO</option><option>DANA</option><option>ShopeePay</option></select></div>
            <div class="admin-field"><label class="admin-label">Status Booking</label><select class="admin-input" id="ab-booking-status"><option value="pending">Menunggu</option><option value="confirmed">Dikonfirmasi</option><option value="cancelled">Dibatalkan</option></select></div>
            <div class="admin-field"><label class="admin-label">Status Pembayaran</label><select class="admin-input" id="ab-payment-status"><option value="pending">Menunggu</option><option value="awaiting">Menunggu Verifikasi</option><option value="paid">Lunas</option><option value="refunded">Dikembalikan</option></select></div>
            <div class="admin-field full"><label class="admin-label">Permintaan Khusus</label><textarea class="admin-input" id="ab-requests" rows="3" placeholder="Catatan khusus tamu..."></textarea></div>
          </div>
        </div>
      </div>
      <div class="admin-booking-summary">
        <div class="admin-booking-section-title">Ringkasan Otomatis</div>
        <div class="admin-detail-grid" id="adminBookingSummary"></div>
      </div>
    </div>
    <div class="admin-modal-actions">
      <button class="btn-gold" style="padding:10px 18px;font-size:12px" ${actionAttrs('save-admin-booking')}>Simpan Booking</button>
      <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Batal</button>
    </div>
  `);
  updateAdminBookingDraft();
}

function saveAdminBooking(){
  let guest=sanitizeSingleLine(document.getElementById('ab-guest-name')?.value || '', 120);
  let email=sanitizeEmailInput(document.getElementById('ab-email')?.value || '');
  let phone=sanitizePhoneInput(document.getElementById('ab-phone')?.value || '');
  let nationality=sanitizeSingleLine(document.getElementById('ab-nationality')?.value || '', 80);
  let checkin=document.getElementById('ab-checkin')?.value || '';
  let checkout=document.getElementById('ab-checkout')?.value || '';
  let bookingStatus=sanitizeSingleLine(document.getElementById('ab-booking-status')?.value || 'pending', 20) || 'pending';
  let paymentStatus=sanitizeSingleLine(document.getElementById('ab-payment-status')?.value || 'pending', 20) || 'pending';
  let payMethod=sanitizeSingleLine(document.getElementById('ab-pay-method')?.value || 'Transfer Bank', 40) || 'Transfer Bank';
  let requests=sanitizeMultiLine(document.getElementById('ab-requests')?.value || '', 500);
  let ref=sanitizeSingleLine(document.getElementById('ab-ref')?.value || '', 20);
  if(!/^HBA-\d{5,9}$/i.test(ref)){
    ref = generateBookingReference();
  }
  let { room, nights, subtotal, tax, total } = getAdminBookingDraftValues();
  if(!guest || !email || !phone || !checkin || !checkout){
    showMsg('adminBookingFormMsg','Lengkapi semua data booking yang wajib diisi.','error');
    return;
  }
  if(!isValidEmail(email)){
    showMsg('adminBookingFormMsg','Format email tamu tidak valid.','error');
    return;
  }
  if(!isValidPhone(phone)){
    showMsg('adminBookingFormMsg','Nomor telepon tamu tidak valid.','error');
    return;
  }
  if(new Date(checkout) <= new Date(checkin)){
    showMsg('adminBookingFormMsg','Tanggal check-out harus setelah check-in.','error');
    return;
  }
  bookingData.unshift({
    ref,
    guest,
    room: room.name,
    checkin,
    checkout,
    nights,
    subtotal,
    tax,
    total,
    status: bookingStatus,
    payMethod,
    payStatus: paymentStatus,
    email,
    phone,
    nationality,
    requests,
    createdAt: new Date().toISOString()
  });
  saveAdminState();
  closeAdminModal();
  adminSection('bookings');
}

function showEditBookingForm(ref){
  let booking=bookingData.find(item=>item.ref===ref); if(!booking) return;
  adminUiState.editingBookingRef=ref;
  openAdminModal(`Edit Booking ${booking.ref}`, `
    <div class="admin-booking-modal">
      <div class="admin-booking-form">
        <div class="admin-booking-section">
          <div class="admin-booking-section-title">Perbarui Booking</div>
          <div id="adminBookingFormMsg"></div>
          <div class="admin-form-grid">
            <div class="admin-field"><label class="admin-label">Referensi</label><input class="admin-input" id="ab-ref" readonly value="${booking.ref}"></div>
            <div class="admin-field"><label class="admin-label">Nama Tamu</label><input class="admin-input" id="ab-guest-name" value="${booking.guest}"></div>
            <div class="admin-field"><label class="admin-label">Email</label><input class="admin-input" id="ab-email" type="email" value="${booking.email||''}"></div>
            <div class="admin-field"><label class="admin-label">Telepon</label><input class="admin-input" id="ab-phone" value="${booking.phone||''}"></div>
            <div class="admin-field"><label class="admin-label">Kewarganegaraan</label><input class="admin-input" id="ab-nationality" value="${booking.nationality||''}"></div>
            <div class="admin-field"><label class="admin-label">Kamar</label><select class="admin-input" id="ab-room">${getBookingRoomOptions((rooms.find(room=>room.name===booking.room)||rooms[0])?.id || '')}</select><div class="admin-inline-help" id="adminBookingRoomHint"></div></div>
            <div class="admin-field"><label class="admin-label">Check-in</label><input class="admin-input" id="ab-checkin" type="date" value="${booking.checkin}"></div>
            <div class="admin-field"><label class="admin-label">Check-out</label><input class="admin-input" id="ab-checkout" type="date" value="${booking.checkout}"></div>
            <div class="admin-field"><label class="admin-label">Metode Bayar</label><select class="admin-input" id="ab-pay-method">
              ${['Kartu Kredit','Transfer Bank','GoPay','OVO','DANA','ShopeePay'].map(method=>`<option${booking.payMethod===method?' selected':''}>${method}</option>`).join('')}
            </select></div>
            <div class="admin-field"><label class="admin-label">Status Booking</label><select class="admin-input" id="ab-booking-status">
              <option value="pending"${booking.status==='pending'?' selected':''}>Menunggu</option>
              <option value="confirmed"${booking.status==='confirmed'?' selected':''}>Dikonfirmasi</option>
              <option value="cancelled"${booking.status==='cancelled'?' selected':''}>Dibatalkan</option>
            </select></div>
            <div class="admin-field"><label class="admin-label">Status Pembayaran</label><select class="admin-input" id="ab-payment-status">
              <option value="pending"${booking.payStatus==='pending'?' selected':''}>Menunggu</option>
              <option value="awaiting"${booking.payStatus==='awaiting'?' selected':''}>Menunggu Verifikasi</option>
              <option value="paid"${booking.payStatus==='paid'?' selected':''}>Lunas</option>
              <option value="refunded"${booking.payStatus==='refunded'?' selected':''}>Dikembalikan</option>
            </select></div>
            <div class="admin-field full"><label class="admin-label">Permintaan Khusus</label><textarea class="admin-input" id="ab-requests" rows="3">${booking.requests||''}</textarea></div>
          </div>
        </div>
      </div>
      <div class="admin-booking-summary">
        <div class="admin-booking-section-title">Ringkasan Otomatis</div>
        <div class="admin-detail-grid" id="adminBookingSummary"></div>
      </div>
    </div>
    <div class="admin-modal-actions">
      <button class="btn-gold" style="padding:10px 18px;font-size:12px" ${actionAttrs('save-booking-edit')}>Simpan Perubahan</button>
      <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Batal</button>
    </div>
  `);
  updateAdminBookingDraft();
}

function saveBookingEdit(){
  let booking=bookingData.find(item=>item.ref===adminUiState.editingBookingRef); if(!booking) return;
  let guest=sanitizeSingleLine(document.getElementById('ab-guest-name')?.value || '', 120);
  let email=sanitizeEmailInput(document.getElementById('ab-email')?.value || '');
  let phone=sanitizePhoneInput(document.getElementById('ab-phone')?.value || '');
  let nationality=sanitizeSingleLine(document.getElementById('ab-nationality')?.value || '', 80);
  let checkin=document.getElementById('ab-checkin')?.value || '';
  let checkout=document.getElementById('ab-checkout')?.value || '';
  let bookingStatus=sanitizeSingleLine(document.getElementById('ab-booking-status')?.value || 'pending', 20) || 'pending';
  let paymentStatus=sanitizeSingleLine(document.getElementById('ab-payment-status')?.value || 'pending', 20) || 'pending';
  let payMethod=sanitizeSingleLine(document.getElementById('ab-pay-method')?.value || 'Transfer Bank', 40) || 'Transfer Bank';
  let requests=sanitizeMultiLine(document.getElementById('ab-requests')?.value || '', 500);
  let { room, nights, subtotal, tax, total } = getAdminBookingDraftValues();
  if(!guest || !email || !phone || !checkin || !checkout){
    showMsg('adminBookingFormMsg','Lengkapi semua data booking yang wajib diisi.','error');
    return;
  }
  if(!isValidEmail(email)){
    showMsg('adminBookingFormMsg','Format email tamu tidak valid.','error');
    return;
  }
  if(!isValidPhone(phone)){
    showMsg('adminBookingFormMsg','Nomor telepon tamu tidak valid.','error');
    return;
  }
  if(new Date(checkout) <= new Date(checkin)){
    showMsg('adminBookingFormMsg','Tanggal check-out harus setelah check-in.','error');
    return;
  }
  booking.guest=guest;
  booking.email=email;
  booking.phone=phone;
  booking.nationality=nationality;
  booking.room=room.name;
  booking.checkin=checkin;
  booking.checkout=checkout;
  booking.nights=nights;
  booking.subtotal=subtotal;
  booking.tax=tax;
  booking.total=total;
  booking.status=bookingStatus;
  booking.payStatus=paymentStatus;
  booking.payMethod=payMethod;
  booking.requests=requests;
  saveAdminState();
  closeAdminModal();
  adminSection('bookings');
}

// ── PAYMENTS ──
function renderPayments(){
  let paid=bookingData.filter(b=>b.payStatus==='paid');
  let pending=bookingData.filter(b=>b.payStatus==='pending'||b.payStatus==='awaiting');
  let totalPaid=paid.reduce((s,b)=>s+b.total,0);
  let totalPending=pending.reduce((s,b)=>s+b.total,0);
  let methodStats={};
  bookingData.filter(b=>b.payStatus==='paid').forEach(b=>{
    let m=b.payMethod||'Lainnya';
    methodStats[m]=(methodStats[m]||0)+b.total;
  });
  return `
  ${renderAdminSectionLead(
    'Pembayaran',
    'Arus Pembayaran dan Verifikasi',
    'Kelola transaksi tamu, verifikasi pembayaran tertunda, dan pantau distribusi metode pembayaran dari satu tempat.',
    [
      {label:'Lunas',value:paid.length},
      {label:'Pending',value:pending.length},
      {label:'Revenue',value:fmtM(totalPaid)}
    ]
  )}
  <div class="stats-grid">
    <div class="stat-card"><div class="stat-card-accent" style="background:var(--green)"></div><div class="stat-label">Total Terbayar</div><div class="stat-value" style="font-size:24px">${fmtPrice(totalPaid)}</div><div class="stat-change up">✓ ${paid.length} transaksi</div></div>
    <div class="stat-card"><div class="stat-card-accent" style="background:var(--yellow)"></div><div class="stat-label">Menunggu Pembayaran</div><div class="stat-value" style="font-size:24px">${fmtPrice(totalPending)}</div><div class="stat-change neutral">${pending.length} transaksi menunggu</div></div>
    <div class="stat-card"><div class="stat-card-accent" style="background:var(--red)"></div><div class="stat-label">Total Refund</div><div class="stat-value" style="font-size:24px">${fmtPrice(bookingData.filter(b=>b.payStatus==='refunded').reduce((s,b)=>s+b.total,0))}</div><div class="stat-change down">${bookingData.filter(b=>b.payStatus==='refunded').length} transaksi</div></div>
    <div class="stat-card"><div class="stat-card-accent" style="background:var(--blue)"></div><div class="stat-label">Total Transaksi</div><div class="stat-value">${bookingData.length}</div><div class="stat-change neutral">Semua status</div></div>
  </div>
  <div class="admin-split admin-split-payments">
    <div class="admin-card admin-card-table admin-card-payments">
      <div class="admin-card-header"><span class="admin-card-title">Log Transaksi Pembayaran</span></div>
      <table class="admin-table admin-table-payments">
        <thead><tr><th>Ref</th><th>Tamu</th><th>Metode</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>${bookingData.map(b=>`<tr>
          <td style="font-weight:600;color:var(--gold);font-size:11px">${b.ref}</td>
          <td>${b.guest}</td>
          <td><span style="font-size:12px">💳</span> ${b.payMethod||'—'}</td>
          <td style="font-weight:500">${fmtPrice(b.total)}</td>
          <td><span class="badge ${getPaymentStatusBadge(b.payStatus)}">${paymentStatusLabel[b.payStatus]||b.payStatus}</span></td>
          <td><div class="admin-actions-compact">
            <button class="action-btn action-btn-default action-btn-compact" ${actionAttrs('view-booking',{ref:b.ref})}>Detail</button>
            ${b.payStatus==='awaiting'||b.payStatus==='pending'?`<button class="action-btn action-btn-green action-btn-compact" ${actionAttrs('verify-payment',{ref:b.ref})}>Verifikasi</button>`:''}
            ${b.payStatus==='paid'?`<button class="action-btn action-btn-default action-btn-compact" ${actionAttrs('print-receipt',{ref:b.ref})}>🖨️ Receipt</button>`:''}
          </div></td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="admin-card">
      <div class="admin-card-header"><span class="admin-card-title">Metode Pembayaran</span></div>
      <div style="padding:16px">
        ${Object.entries(methodStats).map(([m,v])=>`<div style="margin-bottom:14px">
          <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:4px"><span>${m}</span><strong>${fmtPrice(v)}</strong></div>
          <div style="height:6px;background:var(--cream-dark);border-radius:3px"><div style="height:100%;width:${totalPaid?Math.round((v/totalPaid)*100):0}%;background:var(--gold);border-radius:3px"></div></div>
        </div>`).join('')}
        <div style="border-top:1px solid var(--cream-dark);padding-top:12px;margin-top:8px">
          <div style="font-size:11px;color:var(--text3);margin-bottom:8px;text-transform:uppercase;letter-spacing:0.1em">Pengaturan Gateway</div>
          <div style="font-size:12px;color:var(--text2)">
            <div style="display:flex;justify-content:space-between;padding:6px 0"><span>Midtrans</span><span class="badge badge-green">Aktif</span></div>
            <div style="display:flex;justify-content:space-between;padding:6px 0"><span>Stripe</span><span class="badge badge-green">Aktif</span></div>
            <div style="display:flex;justify-content:space-between;padding:6px 0"><span>PayPal</span><span class="badge badge-gray">Nonaktif</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

// ── ROOMS ──
function renderRooms(){
  let filteredRooms=rooms.filter(r=>{
    if(adminUiState.roomFilter==='all') return true;
    if(adminUiState.roomFilter==='available') return r.available;
    if(adminUiState.roomFilter==='occupied') return !r.available;
    return true;
  });
  return `
  ${renderAdminSectionLead(
    'Inventori',
    'Status Kamar dan Inventori',
    'Pantau ketersediaan kamar, perbarui detail unit, dan jaga konsistensi informasi kamar di website publik.',
    [
      {label:'Total',value:rooms.length},
      {label:'Tersedia',value:rooms.filter(r=>r.available).length},
      {label:'Terisi',value:rooms.filter(r=>!r.available).length}
    ]
  )}
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:12px">
    <div class="stats-grid" style="flex:1;margin:0">
      <div class="stat-card"><div class="stat-label">Total Kamar</div><div class="stat-value">${rooms.length}</div></div>
      <div class="stat-card"><div class="stat-label">Tersedia</div><div class="stat-value" style="color:var(--green)">${rooms.filter(r=>r.available).length}</div></div>
      <div class="stat-card"><div class="stat-label">Terisi</div><div class="stat-value" style="color:var(--red)">${rooms.filter(r=>!r.available).length}</div></div>
      <div class="stat-card"><div class="stat-label">Tingkat Hunian</div><div class="stat-value">${Math.round((rooms.filter(r=>!r.available).length/rooms.length)*100)}%</div></div>
    </div>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:12px;flex-wrap:wrap">
    <select class="admin-input" id="roomFilterSelect" style="max-width:180px">
      <option value="all"${adminUiState.roomFilter==='all'?' selected':''}>Semua Kamar</option>
      <option value="available"${adminUiState.roomFilter==='available'?' selected':''}>Hanya Tersedia</option>
      <option value="occupied"${adminUiState.roomFilter==='occupied'?' selected':''}>Hanya Terisi</option>
    </select>
    <button class="btn-gold" style="padding:9px 18px;font-size:12px" ${actionAttrs('show-add-room-form')}>+ Tambah Kamar</button>
  </div>
  <div id="addRoomArea"></div>
  <div class="admin-card">
    <table class="admin-table">
      <thead><tr><th>Kamar</th><th>Tipe</th><th>Kapasitas</th><th>Ukuran</th><th>Harga/Malam</th><th>Status</th><th>Aksi</th></tr></thead>
      <tbody>${filteredRooms.map(r=>`<tr>
        <td><div style="display:flex;align-items:center;gap:10px"><span style="font-size:24px">${r.emoji}</span><div><strong>${r.name}</strong><div style="font-size:11px;color:var(--text3)">${r.beds}</div></div></div></td>
        <td>${r.type}</td>
        <td>${r.capacity} tamu</td>
        <td>${r.size} m²</td>
        <td style="font-weight:600">${fmtPrice(r.price)}</td>
        <td><span class="badge badge-${r.available?'green':'red'}">${r.available?'Tersedia':'Terisi'}</span></td>
        <td><div style="display:flex;gap:4px;flex-wrap:wrap">
          <button class="action-btn action-btn-default" ${actionAttrs('edit-room',{roomId:r.id})}>✏️ Edit</button>
          <button class="action-btn action-btn-blue" ${actionAttrs('alert',{message:`Galeri kamar ${r.name} akan dihubungkan ke manajemen media.`})}>🖼️ Foto</button>
          <button class="action-btn action-btn-gold" ${actionAttrs('toggle-room',{roomId:r.id})}>${r.available?'🔒 Set Terisi':'🔓 Set Tersedia'}</button>
        </div></td>
      </tr>`).join('')||`<tr><td colspan="7" style="text-align:center;color:var(--text3);padding:24px">Tidak ada kamar yang cocok dengan filter.</td></tr>`}</tbody>
    </table>
  </div>`;
}

function verifyPayment(ref){
  let booking=bookingData.find(item=>item.ref===ref); if(!booking) return;
  booking.payStatus='paid';
  if(booking.status==='pending') booking.status='confirmed';
  saveAdminState();
  rerenderAdminSection();
  openAdminModal(`Pembayaran ${booking.ref}`, `
    <div class="admin-detail-grid">
      <div class="admin-detail-item"><span>Tamu</span><strong>${booking.guest}</strong></div>
      <div class="admin-detail-item"><span>Metode</span><strong>${booking.payMethod}</strong></div>
      <div class="admin-detail-item"><span>Status Baru</span><strong>${paymentStatusLabel[booking.payStatus]}</strong></div>
      <div class="admin-detail-item"><span>Total</span><strong>${fmtPrice(booking.total)}</strong></div>
    </div>
    <div class="admin-modal-actions">
      <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Tutup</button>
    </div>
  `);
}

function printReceipt(ref){
  let booking=bookingData.find(item=>item.ref===ref); if(!booking) return;
  openAdminModal(`Receipt ${booking.ref}`, `
    <div class="admin-detail-grid">
      <div class="admin-detail-item"><span>Referensi</span><strong>${booking.ref}</strong></div>
      <div class="admin-detail-item"><span>Tamu</span><strong>${booking.guest}</strong></div>
      <div class="admin-detail-item"><span>Kamar</span><strong>${booking.room}</strong></div>
      <div class="admin-detail-item"><span>Metode Bayar</span><strong>${booking.payMethod}</strong></div>
      <div class="admin-detail-item"><span>Subtotal</span><strong>${fmtPrice(booking.subtotal)}</strong></div>
      <div class="admin-detail-item"><span>Pajak</span><strong>${fmtPrice(booking.tax)}</strong></div>
      <div class="admin-detail-item full" style="grid-column:1/-1"><span>Total Pembayaran</span><strong>${fmtPrice(booking.total)}</strong></div>
    </div>
    <div class="admin-modal-actions">
      <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Tutup</button>
    </div>
  `);
}

function toggleRoom(id){
  let r=rooms.find(x=>x.id===id); if(!r) return;
  r.available=!r.available;
  saveAdminState();
  rerenderAdminSection();
}

function showAddRoomForm(){
  document.getElementById('addRoomArea').innerHTML=`
  <div class="admin-form-section" style="margin-bottom:16px">
    <div class="admin-form-title">➕ Tambah Kamar Baru</div>
    <div id="addRoomMsg"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px">
      <div class="admin-field"><label class="admin-label">Nama Kamar</label><input class="admin-input" id="nr-name" placeholder="Nama kamar"></div>
      <div class="admin-field"><label class="admin-label">Tipe</label><select class="admin-input" id="nr-type"><option>Kamar Standar</option><option>Kamar Deluxe</option><option>Kamar Keluarga</option><option>Suite Presidensial</option></select></div>
      <div class="admin-field"><label class="admin-label">Harga/Malam (Rp)</label><input class="admin-input" id="nr-price" type="number" placeholder="850000"></div>
      <div class="admin-field"><label class="admin-label">Kapasitas</label><select class="admin-input" id="nr-cap"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>6</option></select></div>
      <div class="admin-field"><label class="admin-label">Ukuran (m²)</label><input class="admin-input" id="nr-size" type="number" placeholder="28"></div>
      <div class="admin-field"><label class="admin-label">Tipe Kasur</label><input class="admin-input" id="nr-beds" placeholder="1 Kasur King"></div>
    </div>
    <div class="admin-field"><label class="admin-label">Deskripsi</label><textarea class="admin-input" id="nr-desc" rows="2" placeholder="Deskripsi kamar..."></textarea></div>
    <div style="display:flex;gap:8px;margin-top:12px">
      <button class="btn-gold" style="padding:9px 18px;font-size:12px" ${actionAttrs('save-new-room')}>💾 Simpan Kamar</button>
      <button class="action-btn action-btn-default" ${actionAttrs('clear-add-room')}>Batal</button>
    </div>
  </div>`;
}

function saveNewRoom(){
  let nm=sanitizeSingleLine(document.getElementById('nr-name').value, 120);
  let priceValue=parseInt(document.getElementById('nr-price').value,10);
  if(!nm){showMsg('addRoomMsg','Nama kamar wajib diisi.','error');return;}
  if(Number.isNaN(priceValue) || priceValue <= 0){showMsg('addRoomMsg','Harga kamar harus lebih dari 0.','error');return;}
  let roomType = sanitizeSingleLine(document.getElementById('nr-type').value, 80) || 'Kamar Standar';
  let beds = sanitizeSingleLine(document.getElementById('nr-beds').value || '1 Kasur King', 100) || '1 Kasur King';
  let desc = sanitizeMultiLine(document.getElementById('nr-desc').value || 'Kamar nyaman dengan fasilitas lengkap.', 600) || 'Kamar nyaman dengan fasilitas lengkap.';
  let newR={
    id:rooms.length+1,type:roomType,
    typeEn:roomType,
    name:nm,price:priceValue,
    nameEn:nm,
    capacity:parseInt(document.getElementById('nr-cap').value)||2,
    size:parseInt(document.getElementById('nr-size').value)||28,
    beds:beds,
    bedsEn:beds,
    desc:desc,
    descEn:desc,
    amenities:['Wi-Fi Gratis','AC','Smart TV','Mini bar'],
    amenitiesEn:['Free Wi-Fi','Air Conditioning','Smart TV','Mini Bar'],
    available:true,emoji:'🛏️',color:'135deg,#2C2520,#5D4E37'
  };
  rooms.push(newR);
  saveAdminState();
  rerenderAdminSection();
}

function editRoom(id){
  let r=rooms.find(x=>x.id===id); if(!r) return;
  adminUiState.editingRoomId=id;
  openAdminModal(`Edit ${r.name}`, `
    <div class="admin-form-grid">
      <div class="admin-field full"><div id="editRoomMsg"></div></div>
      <div class="admin-field"><label class="admin-label">Nama Kamar</label><input class="admin-input" id="edit-room-name" value="${r.name}"></div>
      <div class="admin-field"><label class="admin-label">Tipe</label><input class="admin-input" id="edit-room-type" value="${r.type}"></div>
      <div class="admin-field"><label class="admin-label">Harga / Malam</label><input class="admin-input" id="edit-room-price" type="number" value="${r.price}"></div>
      <div class="admin-field"><label class="admin-label">Kapasitas</label><input class="admin-input" id="edit-room-capacity" type="number" value="${r.capacity}"></div>
      <div class="admin-field"><label class="admin-label">Ukuran (m²)</label><input class="admin-input" id="edit-room-size" type="number" value="${r.size}"></div>
      <div class="admin-field"><label class="admin-label">Tipe Kasur</label><input class="admin-input" id="edit-room-beds" value="${r.beds}"></div>
      <div class="admin-field full"><label class="admin-label">Deskripsi</label><textarea class="admin-input" id="edit-room-desc" rows="4">${r.desc}</textarea></div>
      <div class="admin-field full"><label class="admin-label">Fasilitas (pisahkan dengan koma)</label><textarea class="admin-input" id="edit-room-amenities" rows="3">${r.amenities.join(', ')}</textarea></div>
    </div>
    <div class="admin-modal-actions">
      <button class="btn-gold" style="padding:10px 18px;font-size:12px" ${actionAttrs('save-room-edit')}>Simpan Perubahan</button>
      <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Batal</button>
    </div>
  `);
}

function saveRoomEdit(){
  let r=rooms.find(x=>x.id===adminUiState.editingRoomId); if(!r) return;
  let name=sanitizeSingleLine(document.getElementById('edit-room-name')?.value || '', 120);
  let type=sanitizeSingleLine(document.getElementById('edit-room-type')?.value || '', 80);
  let price=parseInt(document.getElementById('edit-room-price')?.value || '',10);
  let capacity=parseInt(document.getElementById('edit-room-capacity')?.value || '',10);
  let size=parseInt(document.getElementById('edit-room-size')?.value || '',10);
  let beds=sanitizeSingleLine(document.getElementById('edit-room-beds')?.value || '', 100);
  let desc=sanitizeMultiLine(document.getElementById('edit-room-desc')?.value || '', 700);
  let amenities=(document.getElementById('edit-room-amenities')?.value || '')
    .split(',')
    .map(item=>sanitizeSingleLine(item, 60))
    .filter(Boolean);
  if(!name || !type || Number.isNaN(price)){
    showMsg('editRoomMsg','Nama, tipe, dan harga kamar wajib diisi.','error');
    return;
  }
  r.name=name;
  r.nameEn=r.nameEn||name;
  r.type=type;
  r.typeEn=r.typeEn||type;
  r.price=price;
  r.capacity=Number.isNaN(capacity)?r.capacity:capacity;
  r.size=Number.isNaN(size)?r.size:size;
  r.beds=beds||r.beds;
  r.bedsEn=r.bedsEn||r.beds;
  r.desc=desc||r.desc;
  r.descEn=r.descEn||r.desc;
  if(amenities.length) r.amenities=amenities;
  if(!r.amenitiesEn) r.amenitiesEn=[...r.amenities];
  saveAdminState();
  closeAdminModal();
  rerenderAdminSection();
}

// ── CUSTOMERS ──
function renderCustomers(){
  let guests=[...new Map(bookingData.map(b=>[b.guest,{name:b.guest,email:b.email,phone:b.phone,stays:bookingData.filter(x=>x.guest===b.guest).length,total:bookingData.filter(x=>x.guest===b.guest).reduce((s,x)=>s+x.total,0)}])).values()];
  let filteredGuests=guests.filter(g=>!adminUiState.customerSearch||`${g.name} ${g.email} ${g.phone||''}`.toLowerCase().includes(adminUiState.customerSearch.toLowerCase()));
  return `
  <div style="display:flex;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:12px">
    <input class="admin-input" id="customerSearchInput" style="max-width:240px" placeholder="🔍 Cari tamu..." value="${adminUiState.customerSearch}">
    <button class="btn-gold" style="padding:9px 18px;font-size:12px" ${actionAttrs('alert',{message:'Export data tamu ke Excel/CSV'})}>📥 Export Data</button>
  </div>
  <div style="font-size:12px;color:var(--text3);margin-bottom:10px">Menampilkan <strong style="color:var(--dark)">${filteredGuests.length}</strong> tamu</div>
  <div class="admin-card">
    <table class="admin-table">
      <thead><tr><th>Tamu</th><th>Email</th><th>Telepon</th><th>Total Menginap</th><th>Total Pengeluaran</th><th>Kategori</th><th>Aksi</th></tr></thead>
      <tbody>${filteredGuests.map(g=>{
        let cat=g.stays>=3?'VIP':g.stays>=2?'Pelanggan Lama':'Baru';
        let catClass=g.stays>=3?'badge-gold':g.stays>=2?'badge-blue':'badge-gray';
        return `<tr>
          <td><div style="display:flex;align-items:center;gap:10px">
            <div style="width:36px;height:36px;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:var(--dark)">${g.name.split(' ').map(w=>w[0]).join('').substring(0,2)}</div>
            <strong>${g.name}</strong>
          </div></td>
          <td style="color:var(--text2)">${g.email}</td>
          <td style="color:var(--text2)">${g.phone||'—'}</td>
          <td><span class="badge badge-blue">${g.stays} menginap</span></td>
          <td style="font-weight:600">${fmtPrice(g.total)}</td>
          <td><span class="badge ${catClass}">${cat}</span></td>
          <td><div style="display:flex;gap:4px">
            <button class="action-btn action-btn-default" ${actionAttrs('alert',{message:`Riwayat booking: ${g.name}`})}>Riwayat</button>
            <button class="action-btn action-btn-blue" ${actionAttrs('alert',{message:`Kirim email ke: ${g.email}`})}>✉️ Email</button>
          </div></td>
        </tr>`;
      }).join('')||`<tr><td colspan="7" style="text-align:center;color:var(--text3);padding:24px">Tidak ada tamu yang cocok dengan pencarian.</td></tr>`}</tbody>
    </table>
  </div>`;
}

// ── GALLERY ──
function renderGallery(){
  let items=['🏨 Tampak Depan Hotel','🏊 Area Fasilitas','🛏️ Kamar Deluxe','🌿 Taman Tropis','🍽️ Area Makan','💆 Area Relaksasi','🎭 Aula Acara','🌅 Teras Sore'];
  return `
  <div style="display:flex;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:12px">
    <div style="font-size:13px;color:var(--text2)">${items.length} gambar · Drag & drop untuk mengatur ulang</div>
    <button class="btn-gold" style="padding:9px 18px;font-size:12px" ${actionAttrs('alert',{message:'Upload gambar baru (JPG, PNG, WebP)'})}>📷 Upload Gambar</button>
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px">
    ${items.map((item,i)=>`
      <div style="background:var(--white);border-radius:var(--r);border:1px solid rgba(0,0,0,0.06);overflow:hidden">
        <div style="height:140px;background:linear-gradient(135deg,var(--dark2),var(--dark3));display:flex;align-items:center;justify-content:center;font-size:44px;position:relative">
          ${item.split(' ')[0]}
          <div style="position:absolute;top:6px;right:6px;background:rgba(0,0,0,0.5);color:white;font-size:9px;padding:2px 6px;border-radius:4px">#${i+1}</div>
        </div>
        <div style="padding:10px 12px">
          <div style="font-size:12px;font-weight:500;margin-bottom:8px">${item.substring(2+item.indexOf(' '))}</div>
          <div style="display:flex;gap:4px">
            <button class="action-btn action-btn-default" style="flex:1;justify-content:center" ${actionAttrs('alert',{message:'Edit gambar'})}>✏️</button>
            <button class="action-btn action-btn-gold" style="flex:1;justify-content:center" ${actionAttrs('alert',{message:'Atur sebagai thumbnail'})}>⭐</button>
            <button class="action-btn action-btn-red" style="flex:1;justify-content:center" ${actionAttrs('alert',{message:'Hapus gambar?'})}>🗑️</button>
          </div>
        </div>
      </div>`).join('')}
    <div style="background:var(--cream-dark);border-radius:var(--r);border:2px dashed rgba(0,0,0,0.12);min-height:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;gap:8px" ${actionAttrs('alert',{message:'Upload gambar baru'})}>
      <div style="font-size:28px;color:var(--text3)">+</div>
      <div style="font-size:12px;color:var(--text3);text-align:center;padding:0 16px">Upload Gambar Baru<br><span style="font-size:10px">JPG, PNG, WebP · Max 5MB</span></div>
    </div>
  </div>`;
}

// ── SUBSCRIBERS ──
function renderSubscribers(){
  let filteredSubscribers=subscribers.filter(subscriber=>{
    let matchesSearch=!adminUiState.subscriberSearch||`${subscriber.email} ${subscriber.source} ${subscriber.status}`.toLowerCase().includes(adminUiState.subscriberSearch.toLowerCase());
    let matchesFilter=adminUiState.subscriberFilter==='all'||subscriber.status===adminUiState.subscriberFilter;
    return matchesSearch&&matchesFilter;
  });
  return `
  ${renderAdminSectionLead(
    'Audience',
    'Langganan Email Website',
    'Kelola daftar subscriber, lihat asal pendaftaran, dan siapkan komunikasi promosi dari website publik.',
    [
      {label:'Total',value:subscribers.length},
      {label:'Aktif',value:subscribers.filter(subscriber=>subscriber.status==='active').length},
      {label:'Nonaktif',value:subscribers.filter(subscriber=>subscriber.status==='inactive').length}
    ]
  )}
  <div class="admin-toolbar">
    <div class="admin-toolbar-group">
      <input class="admin-input" id="subscriberSearchInput" style="max-width:220px" placeholder="🔍 Cari email..." value="${adminUiState.subscriberSearch}">
      <select class="admin-input" id="subscriberFilterSelect" style="max-width:180px">
        <option value="all"${adminUiState.subscriberFilter==='all'?' selected':''}>Semua Status</option>
        <option value="active"${adminUiState.subscriberFilter==='active'?' selected':''}>Aktif</option>
        <option value="inactive"${adminUiState.subscriberFilter==='inactive'?' selected':''}>Nonaktif</option>
      </select>
    </div>
    <button class="action-btn action-btn-default" ${actionAttrs('export-subscribers')}>📥 Export Subscriber</button>
  </div>
  <div style="font-size:12px;color:var(--text3);margin-bottom:10px">Menampilkan <strong style="color:var(--dark)">${filteredSubscribers.length}</strong> subscriber · total ${subscribers.length} email aktif website</div>
  <div class="admin-card">
    <table class="admin-table">
      <thead><tr><th>Email</th><th>Sumber</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr></thead>
      <tbody>${filteredSubscribers.map(subscriber=>`<tr>
        <td><div style="font-weight:600">${subscriber.email}</div><div style="font-size:11px;color:var(--text3)">Langganan website publik</div></td>
        <td style="text-transform:capitalize">${subscriber.source}</td>
        <td style="font-size:12px;color:var(--text3);white-space:nowrap">${subscriber.date}</td>
        <td><span class="badge ${subscriber.status==='active'?'badge-green':'badge-gray'}">${subscriber.status==='active'?'Aktif':'Nonaktif'}</span></td>
        <td><div style="display:flex;gap:4px">
          <button class="action-btn action-btn-blue" ${actionAttrs('send-newsletter',{email:subscriber.email})}>✉️ Kirim</button>
          <button class="action-btn action-btn-default" ${actionAttrs('copy-subscriber',{email:subscriber.email})}>📋 Salin</button>
          <button class="action-btn action-btn-gold" ${actionAttrs('toggle-subscriber',{subscriberId:subscriber.id})}>${subscriber.status==='active'?'Nonaktifkan':'Aktifkan'}</button>
        </div></td>
      </tr>`).join('')||`<tr><td colspan="5" style="text-align:center;color:var(--text3);padding:24px">Tidak ada subscriber yang cocok dengan filter.</td></tr>`}</tbody>
    </table>
  </div>`;
}

function exportSubscribers(){
  let csvLines=['Email,Sumber,Tanggal,Status', ...subscribers.map(subscriber => `${subscriber.email},${subscriber.source},${subscriber.date},${subscriber.status}`)];
  openAdminModal('Export Subscriber', `
    <div class="admin-field">
      <label class="admin-label">CSV Subscriber</label>
      <textarea class="admin-input" rows="12" readonly>${csvLines.join('\n')}</textarea>
    </div>
    <div class="admin-modal-actions">
      <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Tutup</button>
    </div>
  `);
}

function copySubscriber(email){
  if(navigator.clipboard?.writeText){
    navigator.clipboard.writeText(email).then(()=>{
      openAdminModal('Email Disalin', `
        <div class="admin-detail-item"><span>Email</span><strong>${email}</strong></div>
        <div class="admin-modal-actions">
          <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Tutup</button>
        </div>
      `);
    }).catch(()=>showAdminNotice(`Salin email secara manual: ${email}`,'Salin Email'));
    return;
  }
  showAdminNotice(`Salin email secara manual: ${email}`,'Salin Email');
}

function toggleSubscriberStatus(id){
  let subscriber=subscribers.find(item=>item.id===id); if(!subscriber) return;
  subscriber.status=subscriber.status==='active'?'inactive':'active';
  saveAdminState();
  rerenderAdminSection();
}

function sendNewsletter(email){
  openAdminModal('Kirim Newsletter', `
    <div class="admin-detail-grid">
      <div class="admin-detail-item full" style="grid-column:1/-1"><span>Penerima</span><strong>${email}</strong></div>
      <div class="admin-detail-item full" style="grid-column:1/-1"><span>Status</span><strong>Draft newsletter siap disiapkan untuk subscriber ini.</strong></div>
    </div>
    <div class="admin-modal-actions">
      <button class="action-btn action-btn-default" ${actionAttrs('close-admin-modal')}>Tutup</button>
    </div>
  `);
}

function handleAdminFieldChange(event){
  let target=event.target;
  if(!target) return;
  switch(target.id){
    case 'bookingSearchInput':
      adminUiState.bookingSearch=target.value;
      if(adminUiState.currentSection==='bookings') document.getElementById('adminContent').innerHTML=renderBookings();
      break;
    case 'bookingStatusFilter':
      adminUiState.bookingStatus=target.value;
      if(adminUiState.currentSection==='bookings') document.getElementById('adminContent').innerHTML=renderBookings();
      break;
    case 'roomFilterSelect':
      adminUiState.roomFilter=target.value;
      if(adminUiState.currentSection==='rooms') document.getElementById('adminContent').innerHTML=renderRooms();
      break;
    case 'customerSearchInput':
      adminUiState.customerSearch=target.value;
      if(adminUiState.currentSection==='customers') document.getElementById('adminContent').innerHTML=renderCustomers();
      break;
    case 'subscriberSearchInput':
      adminUiState.subscriberSearch=target.value;
      if(adminUiState.currentSection==='subscribers') document.getElementById('adminContent').innerHTML=renderSubscribers();
      break;
    case 'subscriberFilterSelect':
      adminUiState.subscriberFilter=target.value;
      if(adminUiState.currentSection==='subscribers') document.getElementById('adminContent').innerHTML=renderSubscribers();
      break;
    case 'ab-room':
    case 'ab-checkin':
    case 'ab-checkout':
      updateAdminBookingDraft();
      break;
    case 'ab-booking-status':
      if(target.value==='cancelled'){
        let paymentStatusField=document.getElementById('ab-payment-status');
        if(paymentStatusField) paymentStatusField.value='refunded';
      }
      updateAdminBookingDraft();
      break;
    case 'ab-payment-status':
      if(target.value==='paid'){
        let bookingStatusField=document.getElementById('ab-booking-status');
        if(bookingStatusField && bookingStatusField.value==='pending') bookingStatusField.value='confirmed';
      }
      updateAdminBookingDraft();
      break;
    default:
      break;
  }
}

// ── SETTINGS ──
function renderSettings(){
  return `
  <div style="max-width:800px">
    <div class="admin-form-section">
      <div class="admin-form-title">🏨 Informasi Hotel</div>
      <div id="hotelSettingsMsg"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        <div class="admin-field"><label class="admin-label">Nama Hotel</label><input class="admin-input" id="hotel-name-setting" value="${hotelSettings.name || ''}"></div>
        <div class="admin-field"><label class="admin-label">Bintang</label><select class="admin-input" id="hotel-stars-setting"><option${hotelSettings.stars==='2 Bintang'?' selected':''}>2 Bintang</option><option${hotelSettings.stars==='3 Bintang'?' selected':''}>3 Bintang</option></select></div>
        <div class="admin-field"><label class="admin-label">Telepon</label><input class="admin-input" id="hotel-phone-setting" value="${hotelSettings.phone || ''}"></div>
        <div class="admin-field"><label class="admin-label">WhatsApp</label><input class="admin-input" id="hotel-whatsapp-setting" value="${hotelSettings.whatsapp || ''}"></div>
        <div class="admin-field"><label class="admin-label">Email</label><input class="admin-input" id="hotel-email-setting" value="${hotelSettings.email || ''}"></div>
        <div class="admin-field"><label class="admin-label">Plus Code</label><input class="admin-input" id="hotel-pluscode-setting" value="${hotelSettings.plusCode || ''}"></div>
        <div class="admin-field"><label class="admin-label">Facebook</label><input class="admin-input" id="hotel-facebook-setting" value="${hotelSettings.facebook || ''}"></div>
        <div class="admin-field"><label class="admin-label">Instagram</label><input class="admin-input" id="hotel-instagram-setting" value="${hotelSettings.instagram || ''}"></div>
        <div class="admin-field" style="grid-column:span 2"><label class="admin-label">Alamat</label><input class="admin-input" id="hotel-address-setting" value="${hotelSettings.address || ''}"></div>
      </div>
      <button class="btn-gold" style="padding:9px 18px;font-size:12px;margin-top:8px" ${actionAttrs('save-hotel-settings')}>💾 Simpan</button>
    </div>
    <div class="admin-form-section">
      <div class="admin-form-title">💳 Gateway Pembayaran</div>
      <div id="paymentSettingsMsg"></div>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;border:1px solid rgba(0,0,0,0.07);border-radius:var(--r)">
          <div><div style="font-weight:500;font-size:14px">Midtrans</div><div style="font-size:12px;color:var(--text3)">Kartu kredit, GoPay, OVO, DANA, ShopeePay, transfer bank</div></div>
          <div style="display:flex;align-items:center;gap:10px"><span class="badge ${paymentGatewaySettings.midtransActive?'badge-green':'badge-gray'}">${paymentGatewaySettings.midtransActive?'Aktif':'Nonaktif'}</span><label class="toggle-switch"><input id="payment-midtrans-setting" type="checkbox"${paymentGatewaySettings.midtransActive?' checked':''}><div class="toggle-track"></div><div class="toggle-thumb"></div></label></div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;border:1px solid rgba(0,0,0,0.07);border-radius:var(--r)">
          <div><div style="font-weight:500;font-size:14px">Stripe</div><div style="font-size:12px;color:var(--text3)">Kartu kredit/debit internasional, Apple Pay, Google Pay</div></div>
          <div style="display:flex;align-items:center;gap:10px"><span class="badge ${paymentGatewaySettings.stripeActive?'badge-green':'badge-gray'}">${paymentGatewaySettings.stripeActive?'Aktif':'Nonaktif'}</span><label class="toggle-switch"><input id="payment-stripe-setting" type="checkbox"${paymentGatewaySettings.stripeActive?' checked':''}><div class="toggle-track"></div><div class="toggle-thumb"></div></label></div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px;border:1px solid rgba(0,0,0,0.07);border-radius:var(--r)">
          <div><div style="font-weight:500;font-size:14px">PayPal</div><div style="font-size:12px;color:var(--text3)">Saldo PayPal dan kartu yang terhubung</div></div>
          <div style="display:flex;align-items:center;gap:10px"><span class="badge ${paymentGatewaySettings.paypalActive?'badge-green':'badge-gray'}">${paymentGatewaySettings.paypalActive?'Aktif':'Nonaktif'}</span><label class="toggle-switch"><input id="payment-paypal-setting" type="checkbox"${paymentGatewaySettings.paypalActive?' checked':''}><div class="toggle-track"></div><div class="toggle-thumb"></div></label></div>
        </div>
      </div>
      <div style="background:var(--cream);border-radius:var(--r);padding:12px;margin-top:12px">
        <div class="admin-field" style="margin-bottom:8px"><label class="admin-label">Midtrans API Key (Server Key)</label><input class="admin-input" id="payment-midtrans-server-setting" type="password" value="${paymentGatewaySettings.midtransServerKey || ''}" placeholder="SB-Mid-server-..."></div>
        <div class="admin-field" style="margin-bottom:0"><label class="admin-label">Midtrans Client Key</label><input class="admin-input" id="payment-midtrans-client-setting" value="${paymentGatewaySettings.midtransClientKey || ''}" placeholder="SB-Mid-client-..."></div>
      </div>
      <button class="btn-gold" style="padding:9px 18px;font-size:12px;margin-top:12px" ${actionAttrs('save-payment-settings')}>💾 Simpan API Keys</button>
    </div>
    <div class="admin-form-section">
      <div class="admin-form-title">📧 Komunikasi Website</div>
      <div id="communicationSettingsMsg"></div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:13px">Widget subscribe email aktif di website</span><label class="toggle-switch"><input id="comm-subscribe-widget-setting" type="checkbox"${communicationSettings.subscribeWidgetActive?' checked':''}><div class="toggle-track"></div><div class="toggle-thumb"></div></label></div>
        <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:13px">Simpan subscriber baru ke dashboard admin</span><label class="toggle-switch"><input id="comm-store-subscriber-setting" type="checkbox"${communicationSettings.storeSubscribersInAdmin?' checked':''}><div class="toggle-track"></div><div class="toggle-thumb"></div></label></div>
        <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:13px">Notifikasi booking baru ke admin</span><label class="toggle-switch"><input id="comm-booking-notify-setting" type="checkbox"${communicationSettings.bookingNotification?' checked':''}><div class="toggle-track"></div><div class="toggle-thumb"></div></label></div>
        <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:13px">Reminder 1 hari sebelum check-in</span><label class="toggle-switch"><input id="comm-reminder-setting" type="checkbox"${communicationSettings.reminderBeforeCheckin?' checked':''}><div class="toggle-track"></div><div class="toggle-thumb"></div></label></div>
        <div style="display:flex;align-items:center;justify-content:space-between"><span style="font-size:13px">Notifikasi pembatalan booking</span><label class="toggle-switch"><input id="comm-cancel-notify-setting" type="checkbox"${communicationSettings.cancellationNotification?' checked':''}><div class="toggle-track"></div><div class="toggle-thumb"></div></label></div>
      </div>
      <div style="margin-top:12px;padding:12px;border-radius:var(--r);background:var(--cream);font-size:12px;color:var(--text2)">
        Total subscriber website saat ini: <strong style="color:var(--dark)">${subscribers.length}</strong>
      </div>
      <button class="btn-gold" style="padding:9px 18px;font-size:12px;margin-top:12px" ${actionAttrs('save-communication-settings')}>💾 Simpan Pengaturan Komunikasi</button>
    </div>
    <div class="admin-form-section">
      <div class="admin-form-title">🔐 Keamanan Akun</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        <div class="admin-field"><label class="admin-label">Username</label><input class="admin-input" id="admin-username-setting" value="${adminAccount.username}"></div>
        <div class="admin-field"><label class="admin-label">Email Admin</label><input class="admin-input" id="admin-email-setting" value="${adminAccount.email}"></div>
        <div class="admin-field"><label class="admin-label">Password Baru</label><input class="admin-input" id="admin-password-setting" type="password" placeholder="Minimal 8 karakter"></div>
        <div class="admin-field"><label class="admin-label">Konfirmasi Password</label><input class="admin-input" id="admin-password-confirm-setting" type="password" placeholder="Ulangi password baru"></div>
      </div>
      <div id="adminPasswordMsg"></div>
      <button class="btn-gold" style="padding:9px 18px;font-size:12px;margin-top:4px" ${actionAttrs('save-admin-password')}>🔐 Ubah Password</button>
    </div>
  </div>`;
}

function saveHotelSettings(){
  let values = {
    name: sanitizeSingleLine(document.getElementById('hotel-name-setting')?.value || '', 120),
    stars: sanitizeSingleLine(document.getElementById('hotel-stars-setting')?.value || '', 20),
    phone: sanitizePhoneInput(document.getElementById('hotel-phone-setting')?.value || ''),
    whatsapp: sanitizePhoneInput(document.getElementById('hotel-whatsapp-setting')?.value || ''),
    email: sanitizeEmailInput(document.getElementById('hotel-email-setting')?.value || ''),
    plusCode: sanitizeSingleLine(document.getElementById('hotel-pluscode-setting')?.value || '', 180),
    facebook: sanitizeSingleLine(document.getElementById('hotel-facebook-setting')?.value || '', 80),
    instagram: sanitizeSingleLine(document.getElementById('hotel-instagram-setting')?.value || '', 80),
    address: sanitizeMultiLine(document.getElementById('hotel-address-setting')?.value || '', 260)
  };
  if(!values.name || !values.phone || !values.email || !values.address){
    showMsg('hotelSettingsMsg','Lengkapi nama hotel, telepon, email, dan alamat.','error');
    return;
  }
  if(!isValidEmail(values.email)){
    showMsg('hotelSettingsMsg','Format email hotel tidak valid.','error');
    return;
  }
  Object.assign(hotelSettings, values);
  if(typeof applyAdminBranding === 'function') applyAdminBranding();
  saveAdminState();
  showMsg('hotelSettingsMsg','Informasi hotel berhasil disimpan.','success');
}

function savePaymentSettings(){
  let serverKey = document.getElementById('payment-midtrans-server-setting')?.value.trim() || '';
  let clientKey = document.getElementById('payment-midtrans-client-setting')?.value.trim() || '';
  if(!serverKey || !clientKey){
    showMsg('paymentSettingsMsg','Server key dan client key wajib diisi.','error');
    return;
  }
  paymentGatewaySettings.midtransActive = !!document.getElementById('payment-midtrans-setting')?.checked;
  paymentGatewaySettings.stripeActive = !!document.getElementById('payment-stripe-setting')?.checked;
  paymentGatewaySettings.paypalActive = !!document.getElementById('payment-paypal-setting')?.checked;
  paymentGatewaySettings.midtransServerKey = serverKey;
  paymentGatewaySettings.midtransClientKey = clientKey;
  saveAdminState();
  showMsg('paymentSettingsMsg','Pengaturan gateway pembayaran berhasil disimpan.','success');
}

function saveCommunicationSettings(){
  communicationSettings.subscribeWidgetActive = !!document.getElementById('comm-subscribe-widget-setting')?.checked;
  communicationSettings.storeSubscribersInAdmin = !!document.getElementById('comm-store-subscriber-setting')?.checked;
  communicationSettings.bookingNotification = !!document.getElementById('comm-booking-notify-setting')?.checked;
  communicationSettings.reminderBeforeCheckin = !!document.getElementById('comm-reminder-setting')?.checked;
  communicationSettings.cancellationNotification = !!document.getElementById('comm-cancel-notify-setting')?.checked;
  saveAdminState();
  showMsg('communicationSettingsMsg','Pengaturan komunikasi website berhasil disimpan.','success');
}

function saveAdminPassword(){
  let username=sanitizeSingleLine(document.getElementById('admin-username-setting')?.value || '', 60);
  let email=sanitizeEmailInput(document.getElementById('admin-email-setting')?.value || '');
  let password=document.getElementById('admin-password-setting')?.value || '';
  let confirmPassword=document.getElementById('admin-password-confirm-setting')?.value || '';
  if(!username || !email){
    showMsg('adminPasswordMsg','Username dan email admin wajib diisi.','error');
    return;
  }
  if(!isValidEmail(email)){
    showMsg('adminPasswordMsg','Format email admin tidak valid.','error');
    return;
  }
  if(password && password.length < 8){
    showMsg('adminPasswordMsg','Password baru minimal 8 karakter.','error');
    return;
  }
  if(password && password !== confirmPassword){
    showMsg('adminPasswordMsg','Konfirmasi password belum sesuai.','error');
    return;
  }
  adminAccount.username=username;
  adminAccount.email=email;
  if(password) adminAccount.password=password;
  saveAdminState();
  showMsg('adminPasswordMsg','Data akun admin berhasil diperbarui.','success');
  let usernameInput=document.getElementById('adm-user');
  let passwordInput=document.getElementById('adm-pass');
  let loginHint=document.getElementById('adminLoginHint');
  if(usernameInput) usernameInput.value=adminAccount.username;
  if(passwordInput) passwordInput.value='';
  if(loginHint) loginHint.textContent='';
}
