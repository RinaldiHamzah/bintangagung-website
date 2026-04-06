window.HotelAppData = {
  rooms: [
    {id:1,type:'Kamar Standar',typeEn:'Standard Room',name:'Standar Double',nameEn:'Standard Double',price:325000,capacity:2,size:22,beds:'1 Kasur Double',bedsEn:'1 Double Bed',desc:'Pilihan kamar sederhana dan nyaman untuk tamu pasangan atau perjalanan singkat di area Yogyakarta.',descEn:'A simple and comfortable room choice for couples or short stays in Yogyakarta.',amenities:['Wi-Fi Gratis','AC','TV','Kamar Mandi Pribadi','Meja','Housekeeping Harian'],amenitiesEn:['Free Wi-Fi','Air Conditioning','TV','Private Bathroom','Desk','Daily Housekeeping'],available:true,emoji:'🛏️',color:'135deg,#2C2520,#5D4E37'},
    {id:2,type:'Kamar Standar',typeEn:'Standard Room',name:'Standar Twin',nameEn:'Standard Twin',price:325000,capacity:2,size:22,beds:'2 Kasur Single',bedsEn:'2 Single Beds',desc:'Cocok untuk tamu teman perjalanan atau rekan kerja yang membutuhkan tempat menginap praktis.',descEn:'Ideal for friends or colleagues who need a practical place to stay.',amenities:['Wi-Fi Gratis','AC','TV','Kamar Mandi Pribadi','Meja','Housekeeping Harian'],amenitiesEn:['Free Wi-Fi','Air Conditioning','TV','Private Bathroom','Desk','Daily Housekeeping'],available:true,emoji:'🛌',color:'135deg,#1a2a3a,#253a50'},
    {id:3,type:'Kamar Deluxe',typeEn:'Deluxe Room',name:'Deluxe Double',nameEn:'Deluxe Double',price:425000,capacity:2,size:26,beds:'1 Kasur Double',bedsEn:'1 Double Bed',desc:'Kamar dengan ruang sedikit lebih lega untuk tamu yang ingin kenyamanan ekstra selama menginap.',descEn:'A more spacious room for guests who want added comfort during their stay.',amenities:['Wi-Fi Gratis','AC','TV','Kamar Mandi Pribadi','Air Panas','Lemari'],amenitiesEn:['Free Wi-Fi','Air Conditioning','TV','Private Bathroom','Hot Water','Wardrobe'],available:true,emoji:'🌿',color:'135deg,#1a3a2a,#2d5540'},
    {id:4,type:'Kamar Deluxe',typeEn:'Deluxe Room',name:'Deluxe Twin',nameEn:'Deluxe Twin',price:425000,capacity:2,size:26,beds:'2 Kasur Single',bedsEn:'2 Single Beds',desc:'Pilihan deluxe twin untuk tamu yang ingin ruang lebih lapang dengan konfigurasi dua tempat tidur.',descEn:'A deluxe twin option for guests who prefer extra space with two separate beds.',amenities:['Wi-Fi Gratis','AC','TV','Kamar Mandi Pribadi','Air Panas','Lemari'],amenitiesEn:['Free Wi-Fi','Air Conditioning','TV','Private Bathroom','Hot Water','Wardrobe'],available:true,emoji:'🏨',color:'135deg,#1a2a40,#253550'},
    {id:5,type:'Kamar Keluarga',typeEn:'Family Room',name:'Kamar Keluarga',nameEn:'Family Room',price:575000,capacity:4,size:34,beds:'1 Kasur Double + 2 Kasur Single',bedsEn:'1 Double Bed + 2 Single Beds',desc:'Kamar keluarga yang lebih luas untuk tamu dengan kebutuhan menginap bersama keluarga kecil.',descEn:'A spacious family room designed for guests traveling with a small family.',amenities:['Wi-Fi Gratis','AC','TV','Kamar Mandi Pribadi','Ruang Lebih Luas','Housekeeping Harian'],amenitiesEn:['Free Wi-Fi','Air Conditioning','TV','Private Bathroom','Extra Space','Daily Housekeeping'],available:true,emoji:'👨‍👩‍👧‍👦',color:'135deg,#3a2a10,#5a4018'},
    {id:6,type:'Kamar Ekonomis',typeEn:'Economy Room',name:'Kamar Ekonomis',nameEn:'Economy Room',price:275000,capacity:2,size:18,beds:'1 Kasur Double',bedsEn:'1 Double Bed',desc:'Pilihan paling ekonomis untuk tamu yang mencari tempat istirahat sederhana dengan kebutuhan dasar.',descEn:'The most economical option for guests looking for a simple room with essential comforts.',amenities:['Wi-Fi Gratis','Kipas atau AC','TV','Kamar Mandi Pribadi'],amenitiesEn:['Free Wi-Fi','Fan or Air Conditioning','TV','Private Bathroom'],available:false,emoji:'🏠',color:'135deg,#2a1a10,#4a3018'}
  ],
  bookingData: [
    {ref:'HBA-241101',guest:'Sarah Johnson',room:'Deluxe Garden View',checkin:'2025-03-10',checkout:'2025-03-14',nights:4,subtotal:5400000,tax:594000,total:5994000,status:'confirmed',payMethod:'Kartu Kredit',payStatus:'paid',email:'sarah@email.com',phone:'+61 412 345 678'},
    {ref:'HBA-241102',guest:'Marco Rossi',room:'Family Room',checkin:'2025-03-12',checkout:'2025-03-16',nights:4,subtotal:2300000,tax:253000,total:2553000,status:'confirmed',payMethod:'Transfer Bank',payStatus:'paid',email:'marco@email.com',phone:'+39 02 1234567'},
    {ref:'HBA-241103',guest:'Thomas Müller',room:'Suite Keluarga',checkin:'2025-03-15',checkout:'2025-03-19',nights:4,subtotal:8800000,tax:968000,total:9768000,status:'pending',payMethod:'GoPay',payStatus:'pending',email:'thomas@email.com',phone:'+49 30 12345678'},
    {ref:'HBA-241104',guest:'Aileen Park',room:'Standar Klasik',checkin:'2025-03-18',checkout:'2025-03-20',nights:2,subtotal:1700000,tax:187000,total:1887000,status:'confirmed',payMethod:'Kartu Kredit',payStatus:'paid',email:'aileen@email.com',phone:'+82 10 1234 5678'},
    {ref:'HBA-241105',guest:'James Wilson',room:'Deluxe Pemandangan Kolam',checkin:'2025-03-20',checkout:'2025-03-25',nights:5,subtotal:8250000,tax:907500,total:9157500,status:'pending',payMethod:'Transfer BCA',payStatus:'awaiting',email:'james@email.com',phone:'+1 212 555 0100'},
    {ref:'HBA-241106',guest:'Yuki Tanaka',room:'Standard Twin',checkin:'2025-03-22',checkout:'2025-03-24',nights:2,subtotal:1600000,tax:176000,total:1776000,status:'cancelled',payMethod:'OVO',payStatus:'refunded',email:'yuki@email.com',phone:'+81 90 1234 5678'}
  ],
  subscribers: [
    {id:1,email:'ratna.s@email.com',date:'2026-04-02',source:'website',status:'active'},
    {id:2,email:'wisatajogja@email.com',date:'2026-04-03',source:'website',status:'active'},
    {id:3,email:'keluargabahagia@email.com',date:'2026-04-05',source:'website',status:'active'}
  ],
  adminAccount: {
    username: 'admin',
    password: 'admin123',
    email: '42bintangagung@gmail.com'
  },
  hotelSettings: {
    name: 'Bintang Agung Hotel',
    stars: '2 Bintang',
    phone: '(0274) 4284694',
    whatsapp: '0851 5777 0274',
    email: '42bintangagung@gmail.com',
    plusCode: '59M9+66 Mantrijeron, Yogyakarta City, Special Region of Yogyakarta',
    facebook: 'familyhotel',
    instagram: '@jogjahotelfamily',
    address: 'Jl. Parangtritis No.42, Mantrijeron, Kec. Mantrijeron, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55143'
  },
  paymentGatewaySettings: {
    midtransActive: true,
    stripeActive: true,
    paypalActive: false,
    midtransServerKey: 'SB-Mid-server-xxxxxxxxxxxx',
    midtransClientKey: 'SB-Mid-client-xxxxxxxxxxxx'
  },
  communicationSettings: {
    subscribeWidgetActive: true,
    storeSubscribersInAdmin: true,
    bookingNotification: true,
    reminderBeforeCheckin: true,
    cancellationNotification: true
  },
  initialBookingState: {checkin:'',checkout:'',nights:0,guests:2,roomId:null,roomName:'',price:0,payMethod:'card',selectedBank:'bca',selectedEwallet:'gopay'}
};
