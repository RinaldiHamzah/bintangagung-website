const sourceData = window.HotelAppData || {};
const cloneData = data => JSON.parse(JSON.stringify(data));
const appStorageKey = 'bintang-agung-hotel-state-v1';

function sanitizeSingleLineLocal(value, maxLength = 160){
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[&<>"]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function sanitizeMultiLineLocal(value, maxLength = 1000){
  return String(value ?? '')
    .replace(/\r/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/[&<>"]/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLength);
}

function sanitizeEmailLocal(value){
  return String(value ?? '')
    .toLowerCase()
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, '')
    .replace(/[<>"'`]/g, '')
    .slice(0, 160);
}

function sanitizePhoneLocal(value){
  return String(value ?? '')
    .replace(/[^\d+()\-\s]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 40);
}

function safeNumber(value, fallback = 0){
  let parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function sanitizeRoomRecord(room, index){
  let fallbackId = index + 1;
  let price = Math.max(0, Math.round(safeNumber(room?.price, 0)));
  let capacity = Math.max(1, Math.min(10, Math.round(safeNumber(room?.capacity, 2))));
  let size = Math.max(8, Math.min(300, Math.round(safeNumber(room?.size, 22))));
  let amenities = Array.isArray(room?.amenities)
    ? room.amenities.map(item => sanitizeSingleLineLocal(item, 60)).filter(Boolean)
    : [];
  let amenitiesEn = Array.isArray(room?.amenitiesEn)
    ? room.amenitiesEn.map(item => sanitizeSingleLineLocal(item, 60)).filter(Boolean)
    : [];

  return {
    ...room,
    id: Math.max(1, Math.round(safeNumber(room?.id, fallbackId))),
    type: sanitizeSingleLineLocal(room?.type || 'Kamar', 80) || 'Kamar',
    typeEn: sanitizeSingleLineLocal(room?.typeEn || room?.type || 'Room', 80) || 'Room',
    name: sanitizeSingleLineLocal(room?.name || 'Room', 120) || 'Room',
    nameEn: sanitizeSingleLineLocal(room?.nameEn || room?.name || 'Room', 120) || 'Room',
    price,
    capacity,
    size,
    beds: sanitizeSingleLineLocal(room?.beds || '1 Bed', 100) || '1 Bed',
    bedsEn: sanitizeSingleLineLocal(room?.bedsEn || room?.beds || '1 Bed', 100) || '1 Bed',
    desc: sanitizeMultiLineLocal(room?.desc || '', 700),
    descEn: sanitizeMultiLineLocal(room?.descEn || room?.desc || '', 700),
    amenities: amenities.length ? amenities : ['Wi-Fi Gratis', 'AC'],
    amenitiesEn: amenitiesEn.length ? amenitiesEn : (amenities.length ? amenities : ['Free Wi-Fi', 'Air Conditioning']),
    available: !!room?.available,
    emoji: sanitizeSingleLineLocal(room?.emoji || '🛏️', 8) || '🛏️',
    color: sanitizeSingleLineLocal(room?.color || '135deg,#2C2520,#5D4E37', 80) || '135deg,#2C2520,#5D4E37'
  };
}

function sanitizeBookingRecord(booking){
  let statuses = new Set(['pending', 'confirmed', 'cancelled']);
  let payStatuses = new Set(['pending', 'awaiting', 'paid', 'refunded']);
  let nights = Math.max(0, Math.min(90, Math.round(safeNumber(booking?.nights, 0))));
  let subtotal = Math.max(0, Math.round(safeNumber(booking?.subtotal, 0)));
  let tax = Math.max(0, Math.round(safeNumber(booking?.tax, 0)));
  let total = Math.max(0, Math.round(safeNumber(booking?.total, subtotal + tax)));
  let ref = sanitizeSingleLineLocal(booking?.ref || '', 20);

  return {
    ...booking,
    ref: /^HBA-\d{5,9}$/i.test(ref) ? ref.toUpperCase() : `HBA-${Math.floor(100000 + Math.random() * 900000)}`,
    guest: sanitizeSingleLineLocal(booking?.guest || 'Guest', 120) || 'Guest',
    room: sanitizeSingleLineLocal(booking?.room || 'Room', 140) || 'Room',
    checkin: /^\d{4}-\d{2}-\d{2}$/.test(String(booking?.checkin || '')) ? booking.checkin : '',
    checkout: /^\d{4}-\d{2}-\d{2}$/.test(String(booking?.checkout || '')) ? booking.checkout : '',
    nights,
    subtotal,
    tax,
    total,
    status: statuses.has(String(booking?.status || '')) ? booking.status : 'pending',
    payMethod: sanitizeSingleLineLocal(booking?.payMethod || 'Transfer Bank', 40) || 'Transfer Bank',
    payStatus: payStatuses.has(String(booking?.payStatus || '')) ? booking.payStatus : 'pending',
    email: sanitizeEmailLocal(booking?.email || ''),
    phone: sanitizePhoneLocal(booking?.phone || ''),
    nationality: sanitizeSingleLineLocal(booking?.nationality || '', 80),
    requests: sanitizeMultiLineLocal(booking?.requests || '', 500),
    createdAt: String(booking?.createdAt || '')
  };
}

function sanitizeSubscriberRecord(subscriber, index){
  return {
    ...subscriber,
    id: Math.max(1, Math.round(safeNumber(subscriber?.id, index + 1))),
    email: sanitizeEmailLocal(subscriber?.email || ''),
    date: /^\d{4}-\d{2}-\d{2}$/.test(String(subscriber?.date || ''))
      ? subscriber.date
      : new Date().toISOString().split('T')[0],
    source: sanitizeSingleLineLocal(subscriber?.source || 'website', 40) || 'website',
    status: String(subscriber?.status || 'active') === 'inactive' ? 'inactive' : 'active'
  };
}

function sanitizeAdminAccountLocal(account){
  return {
    username: sanitizeSingleLineLocal(account?.username || 'admin', 60) || 'admin',
    password: String(account?.password || 'admin123').slice(0, 120),
    email: sanitizeEmailLocal(account?.email || 'admin@hotelbintangagung.com') || 'admin@hotelbintangagung.com'
  };
}

function sanitizeHotelSettingsLocal(settings){
  return {
    ...settings,
    name: sanitizeSingleLineLocal(settings?.name || 'Bintang Agung Hotel', 120) || 'Bintang Agung Hotel',
    stars: sanitizeSingleLineLocal(settings?.stars || '2 Bintang', 20) || '2 Bintang',
    phone: sanitizePhoneLocal(settings?.phone || '(0274) 4284694') || '(0274) 4284694',
    whatsapp: sanitizePhoneLocal(settings?.whatsapp || '0851 5777 0274') || '0851 5777 0274',
    email: sanitizeEmailLocal(settings?.email || '42bintangagung@gmail.com') || '42bintangagung@gmail.com',
    plusCode: sanitizeSingleLineLocal(settings?.plusCode || '', 180),
    facebook: sanitizeSingleLineLocal(settings?.facebook || '', 80),
    instagram: sanitizeSingleLineLocal(settings?.instagram || '', 80),
    address: sanitizeMultiLineLocal(settings?.address || '', 260)
  };
}

function loadPersistedState(){
  try{
    if(typeof window === 'undefined' || !window.localStorage) return null;
    let raw = window.localStorage.getItem(appStorageKey);
    return raw ? JSON.parse(raw) : null;
  }catch{
    return null;
  }
}

function persistAppState(){
  try{
    if(typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(appStorageKey, JSON.stringify({rooms, bookingData, messages, subscribers, adminAccount, hotelSettings, paymentGatewaySettings, communicationSettings}));
  }catch{
    // ignore storage failures silently in demo mode
  }
}

const persistedState = loadPersistedState();

const rooms = cloneData((persistedState && persistedState.rooms) || sourceData.rooms || []).map(sanitizeRoomRecord);
let bookingData = cloneData((persistedState && persistedState.bookingData) || sourceData.bookingData || []).map(sanitizeBookingRecord);
const messages = cloneData((persistedState && persistedState.messages) || sourceData.messages || []);
const subscribers = cloneData((persistedState && persistedState.subscribers) || sourceData.subscribers || []).map(sanitizeSubscriberRecord).filter(item => item.email);
const adminAccount = sanitizeAdminAccountLocal(cloneData((persistedState && persistedState.adminAccount) || sourceData.adminAccount || {username:'admin',password:'admin123',email:'admin@hotelbintangagung.com'}));
const hotelSettings = sanitizeHotelSettingsLocal(cloneData((persistedState && persistedState.hotelSettings) || sourceData.hotelSettings || {}));
const paymentGatewaySettings = cloneData((persistedState && persistedState.paymentGatewaySettings) || sourceData.paymentGatewaySettings || {});
const communicationSettings = cloneData((persistedState && persistedState.communicationSettings) || sourceData.communicationSettings || {});

let bk = {...(sourceData.initialBookingState || {checkin:'',checkout:'',nights:0,guests:2,roomId:null,roomName:'',price:0,payMethod:'card',selectedBank:'bca',selectedEwallet:'gopay'})};
window.persistAppState = persistAppState;
