const sitePreferencesKey = 'bintang-agung-site-preferences-v1';
const sitePreferenceDefaults = { language: 'id', currency: 'IDR' };
const usdExchangeRate = 16000;

const siteTranslations = {
  id: {
    skip_to_content: 'Lewati ke konten utama',
    language: 'Bahasa',
    currency: 'Mata Uang',
    language_indonesia: 'Indonesia',
    language_english: 'English',
    currency_idr: 'IDR (IDR)',
    currency_usd: 'Dollar (USD)',
    language_select: 'Pilih bahasa website',
    currency_select: 'Pilih mata uang website',
    nav_home: 'Beranda',
    nav_rooms: 'Kamar',
    nav_gallery: 'Galeri',
    nav_about: 'Tentang',
    nav_contact: 'Kontak',
    nav_book_now: 'Pesan Sekarang',
    hero_badge: '★ Hotel Bintang {hotel_stars_number} · {hotel_area_city}',
    hero_sub: 'Tempat menginap praktis di {hotel_area} dengan akses mudah ke pusat Kota {hotel_city}',
    hero_book_room: 'Pesan Kamar',
    hero_view_rooms: 'Lihat Kamar',
    hero_scroll: 'Gulir',
    quick_availability: 'Cek Ketersediaan Cepat',
    guests: 'Tamu',
    check_availability: 'Cek Ketersediaan',
    section_accommodation: 'Akomodasi',
    featured_room_title: 'Pilihan Tipe Kamar',
    featured_room_desc: 'Pilihan kamar yang nyaman untuk singgah di area {hotel_area}, cocok untuk tamu solo, pasangan, maupun keluarga kecil.',
    view_all_rooms: 'Lihat Semua Kamar',
    rooms_page_title: 'Kamar yang Tersedia',
    rooms_page_desc: 'Setiap kamar dirancang untuk kebutuhan menginap yang praktis dan nyaman, baik untuk perjalanan singkat, urusan kerja, maupun liburan keluarga kecil di {hotel_city}.',
    trust_reviews: '255 ulasan tamu',
    trust_direct_reservation: 'Reservasi langsung hotel',
    trust_location_short: '{hotel_area_city}',
    facilities_title: 'Fasilitas Utama Hotel',
    facility_comfort_rooms: 'Kamar Nyaman',
    facility_comfort_rooms_desc: 'Pilihan kamar untuk kebutuhan harian',
    facility_wifi: 'Wi-Fi Gratis',
    facility_wifi_desc: 'Akses internet di area hotel',
    facility_frontdesk: 'Resepsionis',
    facility_frontdesk_desc: 'Check-in 14.00 · Check-out 12.00',
    facility_parking: 'Area Parkir',
    facility_parking_desc: 'Area parkir untuk tamu',
    facility_housekeeping: 'Layanan Kebersihan',
    facility_housekeeping_desc: 'Perawatan kamar rutin',
    facility_location: 'Lokasi Strategis',
    facility_location_desc: 'Dekat area pusat kota {hotel_city}',
    facility_family: 'Ramah Keluarga',
    facility_family_desc: 'Cocok untuk tamu keluarga kecil',
    facility_direct_contact: 'Kontak Langsung',
    gallery_short_title: 'Galeri',
    view_full_gallery: 'Lihat Galeri Lengkap',
    location_title: 'Berlokasi di {hotel_area_city}',
    plus_code_label: 'Plus Code',
    nearby_landmarks_label: 'Tempat Wisata Terdekat',
    footer_navigation: 'Navigasi',
    footer_services: 'Layanan',
    footer_stay: 'Menginap',
    footer_parking: 'Area Parkir',
    footer_direct_booking: 'Reservasi Langsung',
    footer_about_us: 'Tentang Kami',
    footer_copyright: '© {year} {hotel_name}',
    about_facility_1: 'Layanan kamar 24 jam',
    about_facility_2: 'Wi-Fi gratis di area publik',
    about_facility_3: 'Area parkir kendaraan',
    about_facility_4: 'Kamar nyaman dengan fasilitas dasar lengkap',
    about_transport_1: 'Bandara Adisucipto: 7,7 km',
    about_transport_2: 'Bandara Internasional Yogyakarta: 35,3 km',
    about_transport_3: 'Abadi Expres Tiki PT Station: 2,8 km',
    about_transport_4: 'Nur Nabela UD Station: 2,9 km',
    about_nearby_1: 'Apotek Ratna: 100 m',
    about_nearby_2: 'Indomaret: 550 m',
    about_nearby_3: 'ATM: 540 m',
    about_nearby_4: 'Pasar Beringharjo: 2,0 km',
    about_landmark_1: 'Taman Sari: 1,3 km',
    about_landmark_2: 'Istana Yogyakarta: 1,3 km',
    about_landmark_3: 'Candi Ratu Boko: 14,3 km',
    about_landmark_4: 'Ballet Ramayana di Prambanan: 15,1 km',
    about_landmark_5: 'Candi Sewu: 16,0 km',
    about_landmark_6: 'Candi Plaosan: 16,5 km',
    about_landmark_7: 'Museum Ullen Sentalu: 25,1 km',
    about_landmark_8: 'Gua Pindul: 33,4 km',
    about_landmark_9: 'Batik Plentong: 230 m',
    about_landmark_10: 'Toko Batik Winotosastro: 270 m',
    about_landmark_11: "Wayang Restoran Hanoman's Forest: 270 m",
    about_landmark_12: 'Mirota Moesson: 310 m',
    about_landmark_13: 'Panji Anom: 310 m',
    about_landmark_14: 'Jasa Wisata Kresna: 340 m',
    about_landmark_15: 'Batik Seno: 390 m',
    gallery_visual_tour: 'Tur Visual',
    gallery_title: 'Galeri Hotel',
    gallery_stay_ambience: 'Suasana Menginap',
    gallery_intro_title: 'Lihat Sudut-Sudut {hotel_name}',
    gallery_intro_desc: 'Galeri ini menampilkan suasana properti, area kamar, dan beberapa sudut pendukung yang memberi gambaran pengalaman menginap di {hotel_name}.',
    gallery_main_area: 'Area Utama',
    gallery_main_title: 'Tampak Depan Hotel',
    gallery_main_desc: 'Fasad hotel yang sederhana dan mudah dikenali di kawasan {hotel_street}, cocok untuk tamu yang mencari akses praktis ke pusat kota {hotel_city}.',
    gallery_rooms: 'Kamar',
    gallery_rooms_desc: 'Ruang istirahat yang bersih, nyaman, dan fungsional.',
    gallery_standard_room: 'Kamar Standar',
    gallery_room_corner: 'Sudut Kamar',
    gallery_public_area: 'Area Publik',
    gallery_public_desc: 'Suasana umum hotel dan area yang sering dilalui tamu.',
    gallery_garden_area: 'Area Taman',
    gallery_seating_area: 'Area Duduk',
    gallery_support_facilities: 'Fasilitas Pendukung',
    gallery_support_desc: 'Beberapa area yang melengkapi pengalaman menginap.',
    gallery_dining_area: 'Area Makan',
    gallery_parking_area: 'Area Parkir',
    gallery_surroundings: 'Lingkungan Sekitar',
    gallery_surroundings_desc: 'Gambaran lokasi yang mendukung mobilitas tamu.',
    gallery_street_corridor: 'Koridor Jalan',
    gallery_near_hotel: 'Sekitar Hotel',
    about_our_story: 'Cerita Kami',
    about_title_html: 'Tentang Hotel<br><em style="color:var(--gold)">{hotel_name_short}</em>',
    about_hotel_profile: 'Profil Hotel',
    about_lead_title: 'Penginapan Praktis di Koridor {hotel_street}',
    about_lead_desc: '{hotel_name} merupakan pilihan akomodasi bintang {hotel_stars_number} yang mengutamakan lokasi strategis, kenyamanan dasar yang memadai, dan proses menginap yang sederhana untuk tamu bisnis, keluarga kecil, maupun wisatawan harian.',
    about_rooms_count: 'Kamar',
    about_guest_rating: 'Rating Tamu',
    about_checkin: 'Check-in',
    about_practical_stay: 'Penginapan Praktis di {hotel_area}',
    about_grid_desc_1: '{hotel_name} berada di {hotel_street}, area {hotel_area_city}, sehingga cocok menjadi pilihan menginap yang praktis bagi tamu yang ingin akses mudah ke berbagai titik kota.',
    about_grid_desc_2: 'Properti ini dirancang untuk pengalaman menginap yang sederhana, fungsional, dan nyaman dengan jadwal check-in pukul 14.00 serta check-out pukul 12.00.',
    about_strategic_location_html: '<strong>Lokasi Strategis</strong> - Berada di koridor {hotel_street} area {hotel_area}',
    about_easy_access_html: '<strong>Akses Mudah</strong> - Cocok untuk tamu yang membutuhkan akses praktis ke area kota {hotel_city}',
    about_clear_policy_html: '<strong>Kebijakan Menginap Jelas</strong> — Check-in pukul 14.00 dan check-out pukul 12.00',
    about_value_title_1: 'Lokasi yang Memudahkan',
    about_value_desc_1: 'Berada di jalur yang mudah diakses menuju pusat kota, area budaya, dan beberapa destinasi populer di {hotel_city}.',
    about_value_title_2: 'Layanan yang Sederhana dan Efisien',
    about_value_desc_2: 'Cocok untuk tamu yang mengutamakan proses check-in yang jelas, kamar rapi, dan kebutuhan menginap yang praktis.',
    about_value_title_3: 'Fokus pada Kenyamanan Dasar',
    about_value_desc_3: 'Menawarkan fasilitas esensial seperti AC, TV, Wi-Fi, dan area parkir untuk mendukung pengalaman menginap harian.',
    about_hotel_class: 'Kelas Hotel',
    about_review_count: 'Jumlah Ulasan',
    about_checkin_time: 'Waktu Check-in',
    about_property_info: 'Informasi Properti',
    about_full_info_title: 'Informasi Lengkap Hotel',
    about_full_info_desc: '{hotel_name} adalah akomodasi bintang {hotel_stars_number} di area {hotel_street}, {hotel_area_city}. Hotel ini cocok untuk tamu yang mencari tempat menginap nyaman dengan lokasi strategis, fasilitas dasar yang lengkap, dan akses mudah ke pusat kota maupun area wisata sekitar.',
    about_property_summary: 'Ringkasan Properti',
    about_property_summary_desc_1: 'Memiliki 16 kamar dengan fasilitas dasar seperti AC, TV layar datar, dan kamar mandi pribadi. Check-in dimulai pukul 14.00 dan check-out pukul 12.00.',
    about_property_summary_desc_2: 'Anak usia 3 sampai 12 tahun disebut dapat menginap tanpa biaya tambahan, sehingga hotel ini cocok untuk keluarga kecil.',
    about_main_facilities: 'Fasilitas Utama',
    about_transport_access: 'Akses Transportasi',
    about_nearby_facilities: 'Fasilitas Sekitar',
    about_landmarks: 'Landmark dan Tempat Terdekat',
    contact_us: 'Hubungi Kami',
    contact_title: 'Kontak Kami',
    contact_help_title: 'Kami Siap Membantu Anda',
    subscribe_title: 'Berlangganan',
    subscribe_placeholder: 'Masukkan alamat email...',
    subscribe_button: 'Berlangganan',
    subscribe_success: 'Terima kasih, email Anda sudah terdaftar.',
    address: 'Alamat',
    phone: 'Telepon',
    whatsapp: 'WhatsApp',
    plus_code: 'Plus Code',
    checkin_checkout: 'Check-in / Check-out',
    call_hotel: 'Telepon Hotel',
    whatsapp_hotel: 'WhatsApp Hotel',
    email_hotel: 'Email Hotel',
    social_media: 'Media Sosial',
    facebook: 'Facebook',
    instagram: 'Instagram',
    contact_label: 'Kontak',
    view_location: 'Lihat Lokasi',
    send_message: 'Kirim Pesan',
    first_name: 'Nama Depan',
    last_name: 'Nama Belakang',
    email: 'Email',
    subject: 'Subjek',
    message: 'Pesan',
    subject_general: 'Pertanyaan Umum',
    subject_reservation: 'Bantuan Reservasi',
    subject_special: 'Permintaan Khusus',
    subject_event: 'Perencanaan Acara',
    subject_feedback: 'Masukan',
    placeholder_first_name: 'Budi',
    placeholder_last_name: 'Santoso',
    placeholder_email: 'budi@email.com',
    placeholder_message: 'Ada yang bisa kami bantu?',
    book_stay: 'Pesan Menginap',
    book_your_room: 'Pesan Kamar Anda',
    step_dates: 'Tanggal',
    step_choose_room: 'Pilih Kamar',
    step_guest_details: 'Data Tamu',
    step_payment: 'Pembayaran',
    step_done: 'Selesai',
    choose_stay_dates: 'Pilih Tanggal Menginap',
    checkin_date: 'Tanggal Check-in',
    checkout_date: 'Tanggal Check-out',
    adults: 'Dewasa',
    children: 'Anak',
    check_availability_arrow: 'Cek Ketersediaan →',
    stay_summary: 'Ringkasan Menginap',
    free_cancellation: 'Pembatalan Gratis',
    free_cancellation_desc: 'Batalkan hingga 48 jam sebelum check-in untuk pengembalian dana penuh.',
    available_rooms: 'Kamar Tersedia',
    change_dates: '← Ubah Tanggal',
    guest_information: 'Informasi Tamu',
    first_name_required: 'Nama Depan *',
    last_name_required: 'Nama Belakang *',
    email_address_required: 'Alamat Email *',
    phone_number_required: 'Nomor Telepon *',
    nationality: 'Kewarganegaraan',
    id_passport: 'No. KTP/Paspor',
    special_requests: 'Permintaan Khusus',
    placeholder_nationality: 'Indonesia',
    placeholder_id_passport: 'A1234567',
    placeholder_special_requests: 'Kebutuhan makanan, preferensi kamar, atau permintaan khusus lainnya...',
    continue_to_payment: 'Lanjut ke Pembayaran →',
    back_to_rooms: '← Kembali ke Kamar',
    booking_summary: 'Ringkasan Booking',
    secure_payment: 'Pembayaran Aman',
    security_badge: '🔒 Enkripsi SSL 256-bit · Sesuai PCI DSS · Checkout aman',
    choose_payment_method: 'Pilih Metode Pembayaran',
    card_accepted: 'Kartu yang Diterima:',
    cardholder_name: 'Nama Pemilik Kartu',
    card_number: 'Nomor Kartu',
    expiry_date: 'Masa Berlaku',
    demo_card_notice_html: '🧪 Demo: gunakan kartu <strong>4242 4242 4242 4242</strong>, masa berlaku apa saja di masa depan, dan CVV apa saja',
    choose_bank: 'Pilih bank Anda:',
    bank_desc_bca: 'Transfer melalui m-BCA atau ATM',
    bank_desc_bni: 'Transfer melalui BNI Mobile/ATM',
    bank_desc_bri: 'Transfer melalui BRImo/ATM',
    bank_desc_mandiri: 'Transfer melalui Livin by Mandiri',
    va_notice: 'ℹ️ Nomor virtual account akan dibuat setelah konfirmasi. Pembayaran berlaku selama 24 jam.',
    choose_ewallet: 'Pilih e-wallet Anda:',
    ewallet_qr: 'Pindai QR untuk bayar',
    ewallet_app_notice: 'Notifikasi aplikasi',
    ewallet_notice: '⚡ Kode QR akan muncul setelah konfirmasi. Buka aplikasi e-wallet Anda untuk memindai.',
    pay_now_confirm: '🔒 Bayar Sekarang & Konfirmasi Booking',
    back_to_guest_data: '← Kembali ke Data Tamu',
    payment_summary: 'Ringkasan Pembayaran',
    payment_flow: 'Alur Pembayaran',
    flow_booking_created: 'Booking Dibuat',
    flow_booking_created_desc: 'Detail sudah dikonfirmasi',
    flow_payment_processing: 'Memproses Pembayaran',
    flow_payment_processing_desc: 'Menunggu pembayaran Anda',
    flow_booking_confirmed: 'Booking Terkonfirmasi',
    flow_booking_confirmed_desc: 'Email bukti booking dikirim',
    flow_ready_checkin: 'Siap Check-in',
    flow_ready_checkin_desc: 'Kamar Anda menanti',
    booking_success: 'Booking Berhasil!',
    booking_success_desc: 'Reservasi Anda sudah aman dan pembayaran berhasil diproses.',
    booking_success_notice: '✅ Pembayaran berhasil · Email konfirmasi terkirim · Instruksi check-in sudah dikirim',
    print_or_save: '🖨️ Cetak / Simpan PDF',
    back_home: 'Kembali ke Beranda',
    processing_payment: 'Memproses Pembayaran...',
    per_night: '/ malam',
    from_price: 'Harga mulai dari',
    available: 'Tersedia',
    unavailable: 'Tidak Tersedia',
    room_summary: 'Ringkasan Kamar',
    room_facilities: 'Fasilitas & Layanan',
    back_to_rooms: '← Kembali ke Kamar',
    book_this_room: 'Pesan Kamar Ini',
    currently_unavailable: 'Sedang Tidak Tersedia',
    up_to_guests: 'Hingga {count} tamu',
    breakfast_for_two: 'Sarapan untuk 2 tamu',
    free_cancel_48h: 'Pembatalan gratis 48 jam sebelumnya',
    free_wifi: 'Wi-Fi gratis',
    no_hidden_fees: 'Tanpa biaya tersembunyi',
    complete_required_fields: 'Lengkapi semua field yang diperlukan.',
    message_sent: 'Pesan Anda telah terkirim! Kami akan merespons dalam 24 jam.',
    choose_checkin_checkout: 'Pilih tanggal check-in dan check-out',
    checkout_after_checkin: 'Check-out harus setelah check-in',
    choose_checkin_checkout_period: 'Pilih tanggal check-in dan check-out.',
    nights: '{count} malam',
    guests_count: '{count} Tamu',
    choose_room: 'Pilih Kamar →',
    complete_required_marked: 'Lengkapi semua field yang wajib diisi (*)',
    invalid_email: 'Format email tidak valid.',
    complete_card_info: 'Lengkapi semua informasi kartu.',
    invalid_card_number: 'Nomor kartu tidak valid.',
    invalid_expiry: 'Format tanggal kadaluarsa tidak valid (MM/YY).',
    processing_gateway: 'Menghubungi payment gateway...',
    verifying_payment: 'Memverifikasi informasi pembayaran...',
    securing_transaction: 'Mengamankan transaksi...',
    confirming_booking: 'Mengonfirmasi booking...',
    sending_email: 'Mengirim email konfirmasi...',
    booking_ref_prefix: 'REF: ',
    guest_name: 'Nama Tamu',
    room: 'Kamar',
    checkin: 'Check-in',
    checkout: 'Check-out',
    duration: 'Durasi',
    subtotal: 'Subtotal',
    tax: 'Pajak (11%)',
    payment_method: 'Metode Pembayaran',
    total_paid: 'Total Dibayar',
    new_guest: 'Tamu Baru',
    adults_label: '{count} Dewasa',
    transfer_bank: 'Transfer Bank ({bank})',
    transfer_bank_label: 'Transfer Bank',
    ewallet: 'E-Wallet ({wallet})',
    ewallet_label: 'E-Wallet',
    credit_card: 'Kartu Kredit'
  },
  en: {
    skip_to_content: 'Skip to main content',
    language: 'Language',
    currency: 'Currency',
    language_indonesia: 'Indonesia',
    language_english: 'English',
    currency_idr: 'IDR (IDR)',
    currency_usd: 'Dollar (USD)',
    language_select: 'Choose website language',
    currency_select: 'Choose website currency',
    nav_home: 'Home',
    nav_rooms: 'Rooms',
    nav_gallery: 'Gallery',
    nav_about: 'About',
    nav_contact: 'Contact',
    nav_book_now: 'Book Now',
    hero_badge: '★ {hotel_stars_number}-Star Hotel · {hotel_area_city}',
    hero_sub: 'A practical place to stay in {hotel_area} with easy access to central {hotel_city}',
    hero_book_room: 'Book Room',
    hero_view_rooms: 'View Rooms',
    hero_scroll: 'Scroll',
    quick_availability: 'Quick Availability Check',
    guests: 'Guests',
    check_availability: 'Check Availability',
    section_accommodation: 'Accommodation',
    featured_room_title: 'Room Types',
    featured_room_desc: 'Comfortable room choices for solo guests, couples, and small families staying in {hotel_area}.',
    view_all_rooms: 'View All Rooms',
    rooms_page_title: 'Available Rooms',
    rooms_page_desc: 'Each room is designed for a practical and comfortable stay, whether for a short trip, business travel, or a small family getaway in {hotel_city}.',
    trust_reviews: '255 guest reviews',
    trust_direct_reservation: 'Direct hotel reservation',
    trust_location_short: '{hotel_area_city}',
    facilities_title: 'Hotel Main Facilities',
    facility_comfort_rooms: 'Comfortable Rooms',
    facility_comfort_rooms_desc: 'Room options for everyday stays',
    facility_wifi: 'Free Wi-Fi',
    facility_wifi_desc: 'Internet access throughout the hotel',
    facility_frontdesk: 'Front Desk',
    facility_frontdesk_desc: 'Check-in 2:00 PM · Check-out 12:00 PM',
    facility_parking: 'Parking Area',
    facility_parking_desc: 'Parking space for guests',
    facility_housekeeping: 'Housekeeping',
    facility_housekeeping_desc: 'Routine room maintenance',
    facility_location: 'Strategic Location',
    facility_location_desc: 'Close to central {hotel_city} area',
    facility_family: 'Family Friendly',
    facility_family_desc: 'Suitable for small families',
    facility_direct_contact: 'Direct Contact',
    gallery_short_title: 'Gallery',
    view_full_gallery: 'View Full Gallery',
    location_title: 'Located in {hotel_area_city}',
    plus_code_label: 'Plus Code',
    nearby_landmarks_label: 'Nearby Attractions',
    footer_navigation: 'Navigation',
    footer_services: 'Services',
    footer_stay: 'Stay',
    footer_parking: 'Parking Area',
    footer_direct_booking: 'Direct Reservation',
    footer_about_us: 'About Us',
    footer_copyright: '© {year} {hotel_name}. All rights reserved.',
    about_facility_1: '24-hour room service',
    about_facility_2: 'Free Wi-Fi in public areas',
    about_facility_3: 'Vehicle parking area',
    about_facility_4: 'Comfortable rooms with complete essential amenities',
    about_transport_1: 'Adisucipto Airport: 7.7 km',
    about_transport_2: 'Yogyakarta International Airport: 35.3 km',
    about_transport_3: 'Abadi Expres Tiki PT Station: 2.8 km',
    about_transport_4: 'Nur Nabela UD Station: 2.9 km',
    about_nearby_1: 'Ratna: 100 m',
    about_nearby_2: 'Indomaret: 550 m',
    about_nearby_3: 'ATM: 540 m',
    about_nearby_4: 'Beringharjo Market: 2.0 km',
    about_landmark_1: 'Taman Sari: 1.3 km',
    about_landmark_2: 'Yogyakarta Palace: 1.3 km',
    about_landmark_3: 'Ratu Boko Temple: 14.3 km',
    about_landmark_4: 'Ramayana Ballet at Prambanan: 15.1 km',
    about_landmark_5: 'Sewu Temple: 16.0 km',
    about_landmark_6: 'Plaosan Temple: 16.5 km',
    about_landmark_7: 'Ullen Sentalu Museum: 25.1 km',
    about_landmark_8: 'Pindul Cave: 33.4 km',
    about_landmark_9: 'Batik Plentong: 230 m',
    about_landmark_10: 'Winotosastro Batik Shop: 270 m',
    about_landmark_11: "Hanoman's Forest Restaurant Puppet Show: 270 m",
    about_landmark_12: 'Mirota Moesson: 310 m',
    about_landmark_13: 'Panji Anom: 310 m',
    about_landmark_14: 'Kresna Tour Services: 340 m',
    about_landmark_15: 'Batik Seno: 390 m',
    gallery_visual_tour: 'Visual Tour',
    gallery_title: 'Hotel Gallery',
    gallery_stay_ambience: 'Stay Atmosphere',
    gallery_intro_title: 'Explore {hotel_name}',
    gallery_intro_desc: 'This gallery highlights the property ambience, room areas, and supporting spaces to help guests imagine their stay at {hotel_name}.',
    gallery_main_area: 'Main Area',
    gallery_main_title: 'Hotel Front View',
    gallery_main_desc: 'A simple and easy-to-recognize facade on {hotel_street}, ideal for guests seeking practical access to central {hotel_city}.',
    gallery_rooms: 'Rooms',
    gallery_rooms_desc: 'Clean, comfortable, and functional resting spaces.',
    gallery_standard_room: 'Standard Room',
    gallery_room_corner: 'Room Corner',
    gallery_public_area: 'Public Area',
    gallery_public_desc: 'General hotel atmosphere and spaces commonly used by guests.',
    gallery_garden_area: 'Garden Area',
    gallery_seating_area: 'Seating Area',
    gallery_support_facilities: 'Supporting Facilities',
    gallery_support_desc: 'Additional spaces that complete the stay experience.',
    gallery_dining_area: 'Dining Area',
    gallery_parking_area: 'Parking Area',
    gallery_surroundings: 'Surroundings',
    gallery_surroundings_desc: 'A glimpse of the surroundings that support guest mobility.',
    gallery_street_corridor: 'Street Corridor',
    gallery_near_hotel: 'Around the Hotel',
    about_our_story: 'Our Story',
    about_title_html: 'About<br><em style="color:var(--gold)">{hotel_name}</em>',
    about_hotel_profile: 'Hotel Profile',
    about_lead_title: 'A Practical Stay Along the {hotel_street} Corridor',
    about_lead_desc: '{hotel_name} is a {hotel_stars_number}-star accommodation choice that prioritizes a strategic location, essential comfort, and a simple stay experience for business travelers, small families, and daily visitors.',
    about_rooms_count: 'Rooms',
    about_guest_rating: 'Guest Rating',
    about_checkin: 'Check-in',
    about_practical_stay: 'A Practical Stay in {hotel_area}',
    about_grid_desc_1: '{hotel_name} is located on {hotel_street} in the {hotel_area} area of {hotel_city}, making it a practical choice for guests who want easy access to key points around the city.',
    about_grid_desc_2: 'The property is designed for a simple, functional, and comfortable stay experience with check-in at 2:00 PM and check-out at 12:00 PM.',
    about_strategic_location_html: '<strong>Strategic Location</strong> - Positioned along the {hotel_street} corridor in {hotel_area}',
    about_easy_access_html: '<strong>Easy Access</strong> - Suitable for guests who need practical access to the {hotel_city} city area',
    about_clear_policy_html: '<strong>Clear Stay Policy</strong> — Check-in at 2:00 PM and check-out at 12:00 PM',
    about_value_title_1: 'Convenient Location',
    about_value_desc_1: 'Positioned on an accessible route leading to downtown, cultural areas, and several popular destinations in {hotel_city}.',
    about_value_title_2: 'Simple and Efficient Service',
    about_value_desc_2: 'Ideal for guests who value clear check-in procedures, tidy rooms, and practical stay essentials.',
    about_value_title_3: 'Focused on Essential Comfort',
    about_value_desc_3: 'Offers essential facilities such as AC, TV, Wi-Fi, and parking to support daily stays.',
    about_hotel_class: 'Hotel Class',
    about_review_count: 'Review Count',
    about_checkin_time: 'Check-in Time',
    about_property_info: 'Property Information',
    about_full_info_title: 'Full Hotel Information',
    about_full_info_desc: '{hotel_name} is a {hotel_stars_number}-star accommodation located around {hotel_street}, {hotel_area_city}. It suits guests looking for a comfortable stay with a strategic location, complete essential facilities, and easy access to both the city center and nearby attractions.',
    about_property_summary: 'Property Summary',
    about_property_summary_desc_1: 'The hotel features 16 rooms with essential amenities such as air conditioning, flat-screen TV, and private bathroom. Check-in starts at 2:00 PM and check-out is at 12:00 PM.',
    about_property_summary_desc_2: 'Children aged 3 to 12 may stay without extra charge, making this hotel suitable for small families.',
    about_main_facilities: 'Main Facilities',
    about_transport_access: 'Transport Access',
    about_nearby_facilities: 'Nearby Facilities',
    about_landmarks: 'Nearby Landmarks and Attractions',
    contact_us: 'Contact Us',
    contact_title: 'Get in Touch',
    contact_help_title: 'We Are Ready to Assist You',
    subscribe_title: 'Subscribe',
    subscribe_placeholder: 'Enter your email address...',
    subscribe_button: 'Subscribe',
    subscribe_success: 'Thank you, your email has been subscribed.',
    address: 'Address',
    phone: 'Phone',
    whatsapp: 'WhatsApp',
    plus_code: 'Plus Code',
    checkin_checkout: 'Check-in / Check-out',
    call_hotel: 'Call Hotel',
    whatsapp_hotel: 'WhatsApp Hotel',
    email_hotel: 'Email Hotel',
    social_media: 'Social Media',
    facebook: 'Facebook',
    instagram: 'Instagram',
    contact_label: 'Contact',
    view_location: 'View Location',
    send_message: 'Send Message',
    first_name: 'First Name',
    last_name: 'Last Name',
    email: 'Email',
    subject: 'Subject',
    message: 'Message',
    subject_general: 'General Inquiry',
    subject_reservation: 'Reservation Assistance',
    subject_special: 'Special Request',
    subject_event: 'Event Planning',
    subject_feedback: 'Feedback',
    placeholder_first_name: 'Budi',
    placeholder_last_name: 'Santoso',
    placeholder_email: 'budi@email.com',
    placeholder_message: 'How can we help you?',
    book_stay: 'Book Your Stay',
    book_your_room: 'Book Your Room',
    step_dates: 'Dates',
    step_choose_room: 'Choose Room',
    step_guest_details: 'Guest Details',
    step_payment: 'Payment',
    step_done: 'Done',
    choose_stay_dates: 'Choose Stay Dates',
    checkin_date: 'Check-in Date',
    checkout_date: 'Check-out Date',
    adults: 'Adults',
    children: 'Children',
    check_availability_arrow: 'Check Availability →',
    stay_summary: 'Stay Summary',
    free_cancellation: 'Free Cancellation',
    free_cancellation_desc: 'Cancel up to 48 hours before check-in for a full refund.',
    available_rooms: 'Available Rooms',
    change_dates: '← Change Dates',
    guest_information: 'Guest Information',
    first_name_required: 'First Name *',
    last_name_required: 'Last Name *',
    email_address_required: 'Email Address *',
    phone_number_required: 'Phone Number *',
    nationality: 'Nationality',
    id_passport: 'ID / Passport No.',
    special_requests: 'Special Requests',
    placeholder_nationality: 'Indonesia',
    placeholder_id_passport: 'A1234567',
    placeholder_special_requests: 'Meal needs, room preferences, or other special requests...',
    continue_to_payment: 'Continue to Payment →',
    back_to_rooms: '← Back to Rooms',
    booking_summary: 'Booking Summary',
    secure_payment: 'Secure Payment',
    security_badge: '🔒 256-bit SSL Encryption · PCI DSS Compliant · Secure checkout',
    choose_payment_method: 'Choose Payment Method',
    card_accepted: 'Cards Accepted:',
    cardholder_name: 'Cardholder Name',
    card_number: 'Card Number',
    expiry_date: 'Expiry Date',
    demo_card_notice_html: '🧪 Demo: use card <strong>4242 4242 4242 4242</strong>, any future expiry date, and any CVV',
    choose_bank: 'Choose your bank:',
    bank_desc_bca: 'Transfer via m-BCA or ATM',
    bank_desc_bni: 'Transfer via BNI Mobile/ATM',
    bank_desc_bri: 'Transfer via BRImo/ATM',
    bank_desc_mandiri: 'Transfer via Livin by Mandiri',
    va_notice: 'ℹ️ A virtual account number will be generated after confirmation. Payment is valid for 24 hours.',
    choose_ewallet: 'Choose your e-wallet:',
    ewallet_qr: 'Scan QR to pay',
    ewallet_app_notice: 'App notification',
    ewallet_notice: '⚡ A QR code will appear after confirmation. Open your e-wallet app to scan it.',
    pay_now_confirm: '🔒 Pay Now & Confirm Booking',
    back_to_guest_data: '← Back to Guest Details',
    payment_summary: 'Payment Summary',
    payment_flow: 'Payment Flow',
    flow_booking_created: 'Booking Created',
    flow_booking_created_desc: 'Details have been confirmed',
    flow_payment_processing: 'Processing Payment',
    flow_payment_processing_desc: 'Waiting for your payment',
    flow_booking_confirmed: 'Booking Confirmed',
    flow_booking_confirmed_desc: 'Confirmation email has been sent',
    flow_ready_checkin: 'Ready for Check-in',
    flow_ready_checkin_desc: 'Your room is waiting',
    booking_success: 'Booking Successful!',
    booking_success_desc: 'Your reservation is secure and the payment has been processed successfully.',
    booking_success_notice: '✅ Payment successful · Confirmation email sent · Check-in instructions delivered',
    print_or_save: '🖨️ Print / Save PDF',
    back_home: 'Back to Home',
    processing_payment: 'Processing Payment...',
    per_night: '/ night',
    from_price: 'Rates from',
    available: 'Available',
    unavailable: 'Unavailable',
    room_summary: 'Room Summary',
    room_facilities: 'Facilities & Services',
    back_to_rooms: '← Back to Rooms',
    book_this_room: 'Book This Room',
    currently_unavailable: 'Currently Unavailable',
    up_to_guests: 'Up to {count} guests',
    breakfast_for_two: 'Breakfast for 2 guests',
    free_cancel_48h: 'Free cancellation up to 48 hours before arrival',
    free_wifi: 'Free Wi-Fi',
    no_hidden_fees: 'No hidden fees',
    complete_required_fields: 'Please complete all required fields.',
    message_sent: 'Your message has been sent. We will respond within 24 hours.',
    choose_checkin_checkout: 'Please choose check-in and check-out dates',
    checkout_after_checkin: 'Check-out must be after check-in',
    choose_checkin_checkout_period: 'Please choose check-in and check-out dates.',
    nights: '{count} nights',
    guests_count: '{count} Guests',
    choose_room: 'Choose Room →',
    complete_required_marked: 'Please complete all required fields (*)',
    invalid_email: 'Invalid email format.',
    complete_card_info: 'Please complete all card details.',
    invalid_card_number: 'Invalid card number.',
    invalid_expiry: 'Invalid expiry date format (MM/YY).',
    processing_gateway: 'Connecting to the payment gateway...',
    verifying_payment: 'Verifying payment information...',
    securing_transaction: 'Securing your transaction...',
    confirming_booking: 'Confirming your reservation...',
    sending_email: 'Sending confirmation email...',
    booking_ref_prefix: 'REF: ',
    guest_name: 'Guest Name',
    room: 'Room',
    checkin: 'Check-in',
    checkout: 'Check-out',
    duration: 'Length of Stay',
    subtotal: 'Subtotal',
    tax: 'Tax (11%)',
    payment_method: 'Payment Method',
    total_paid: 'Total Paid',
    new_guest: 'New Guest',
    adults_label: '{count} Adults',
    transfer_bank: 'Bank Transfer ({bank})',
    transfer_bank_label: 'Bank Transfer',
    ewallet: 'E-Wallet ({wallet})',
    ewallet_label: 'E-Wallet',
    credit_card: 'Credit Card'
  }
};

function getStoredSitePreferences(){
  try {
    let parsed = JSON.parse(localStorage.getItem(sitePreferencesKey) || '{}');
    return { ...sitePreferenceDefaults, ...parsed };
  } catch (error) {
    return { ...sitePreferenceDefaults };
  }
}

function persistSitePreferences(preferences){
  try {
    localStorage.setItem(sitePreferencesKey, JSON.stringify(preferences));
  } catch (error) {
    // Ignore storage failures in non-persistent environments.
  }
}

function getCurrentLanguage(){
  let { language } = getStoredSitePreferences();
  return language === 'en' ? 'en' : 'id';
}

function setCurrentLanguage(language){
  let preferences = getStoredSitePreferences();
  preferences.language = language === 'en' ? 'en' : 'id';
  persistSitePreferences(preferences);
  return preferences.language;
}

function getCurrentCurrency(){
  let { currency } = getStoredSitePreferences();
  return currency === 'USD' ? 'USD' : 'IDR';
}

function setCurrentCurrency(currency){
  let preferences = getStoredSitePreferences();
  preferences.currency = currency === 'USD' ? 'USD' : 'IDR';
  persistSitePreferences(preferences);
  return preferences.currency;
}

function normalizeHotelAddressPart(value){
  return String(value || '')
    .replace(/\b\d{5}\b/g, '')
    .replace(/^(kec\.?|kecamatan)\s*/i, '')
    .replace(/^(kota)\s*/i, '')
    .replace(/^(kab\.?|kabupaten)\s*/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function getHotelAddressContext(addressValue){
  let parts = String(addressValue || '').split(',').map(part => part.trim()).filter(Boolean);
  let street = parts[0] || 'Jl. Parangtritis';
  let area = normalizeHotelAddressPart(parts[1] || parts[2] || '');
  let city = normalizeHotelAddressPart(parts[3] || parts[1] || 'Yogyakarta');
  let region = normalizeHotelAddressPart(parts[4] || 'Daerah Istimewa Yogyakarta');

  if(!area) area = city || 'Yogyakarta';
  if(!city) city = area || 'Yogyakarta';

  let areaCity = area && city && area.toLowerCase() !== city.toLowerCase()
    ? `${area}, ${city}`
    : city;

  return { street, area, city, region, areaCity };
}

function getHotelTranslationVariables(){
  let settings = (typeof hotelSettings !== 'undefined' && hotelSettings) ? hotelSettings : {};
  let hotelName = String(settings.name || 'Bintang Agung Hotel').trim() || 'Bintang Agung Hotel';
  let starsText = String(settings.stars || '2 Bintang');
  let hotelStarsNumber = (starsText.match(/\d+/) || ['2'])[0];
  let addressContext = getHotelAddressContext(settings.address || '');
  let hotelNameShort = hotelName
    .replace(/^\s*Hotel\s+/i, '')
    .replace(/\s+Hotel\s*$/i, '')
    .trim() || hotelName;

  return {
    hotel_name: hotelName,
    hotel_name_short: hotelNameShort,
    hotel_stars_number: hotelStarsNumber,
    hotel_star_label_id: `${hotelStarsNumber} Bintang`,
    hotel_star_label_en: `${hotelStarsNumber}-Star Hotel`,
    hotel_street: addressContext.street,
    hotel_area: addressContext.area,
    hotel_city: addressContext.city,
    hotel_region: addressContext.region,
    hotel_area_city: addressContext.areaCity,
    hotel_city_region: `${addressContext.city}, ${addressContext.region}`,
    hotel_country: 'Indonesia',
    hotel_address: String(settings.address || '').trim() || `${addressContext.street}, ${addressContext.areaCity}`
  };
}

function t(key, variables = {}){
  let language = getCurrentLanguage();
  let template = siteTranslations[language]?.[key] || siteTranslations.id[key] || key;
  let defaultVariables = {
    year: new Date().getFullYear(),
    ...getHotelTranslationVariables()
  };
  let mergedVariables = { ...defaultVariables, ...variables };
  return template.replace(/\{(\w+)\}/g, (_, token) => mergedVariables[token] ?? '');
}

function getLocaleCode(){
  return getCurrentLanguage() === 'en' ? 'en-US' : 'id-ID';
}

function toSelectedCurrency(amount){
  return getCurrentCurrency() === 'USD' ? amount / usdExchangeRate : amount;
}

function fmtPrice(amount){
  let locale = getLocaleCode();
  if(getCurrentCurrency() === 'USD'){
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(toSelectedCurrency(amount));
  }

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

function fmtM(amount){
  let value = toSelectedCurrency(amount);
  let locale = getLocaleCode();
  let currency = getCurrentCurrency();
  let formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: currency === 'USD' ? 1 : 1
  });
  return formatter.format(value);
}

function fmtDate(dateValue){
  if(!dateValue) return '—';
  return new Date(dateValue + 'T00:00:00').toLocaleDateString(getLocaleCode(), {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function getRoomField(room, field){
  let englishField = field + 'En';
  if(getCurrentLanguage() === 'en' && room[englishField] !== undefined){
    return room[englishField];
  }
  return room[field];
}

function getRoomAmenities(room){
  return getCurrentLanguage() === 'en' && Array.isArray(room.amenitiesEn)
    ? room.amenitiesEn
    : room.amenities;
}

function getPaymentMethodLabel(method, selection = ''){
  if(method === 'transfer') return t('transfer_bank', { bank: selection.toUpperCase() });
  if(method === 'ewallet') return t('ewallet', { wallet: selection.toUpperCase() });
  return t('credit_card');
}

function applyTranslations(root = document){
  root.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = t(element.dataset.i18n);
  });

  root.querySelectorAll('[data-i18n-html]').forEach(element => {
    element.innerHTML = t(element.dataset.i18nHtml);
  });

  root.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
    element.setAttribute('placeholder', t(element.dataset.i18nPlaceholder));
  });

  root.querySelectorAll('[data-i18n-aria]').forEach(element => {
    element.setAttribute('aria-label', t(element.dataset.i18nAria));
  });
}

function showMsg(id,msg,type){
  let c=document.getElementById(id);
  if(!c) return;
  let alert=document.createElement('div');
  alert.className=`alert ${type==='error'?'alert-error':'alert-success'}`;
  alert.textContent=String(msg||'');
  c.innerHTML='';
  c.appendChild(alert);
}

function isValidEmail(value){
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

function isValidPhone(value, minimumDigits = 9){
  return String(value || '').replace(/\D/g,'').length >= minimumDigits;
}

function escapeHtml(value){
  return String(value ?? '')
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}

function sanitizeSingleLine(value, maxLength = 160){
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g,' ')
    .replace(/[&<>"]/g,'')
    .replace(/\s+/g,' ')
    .trim()
    .slice(0, maxLength);
}

function sanitizeMultiLine(value, maxLength = 1000){
  return String(value ?? '')
    .replace(/\r/g,'')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,' ')
    .replace(/[&<>"]/g,'')
    .replace(/[ \t]+\n/g,'\n')
    .replace(/\n{3,}/g,'\n\n')
    .trim()
    .slice(0, maxLength);
}

function sanitizeEmailInput(value){
  return String(value ?? '')
    .toLowerCase()
    .replace(/[\u0000-\u001F\u007F]/g,'')
    .replace(/\s+/g,'')
    .replace(/[<>"'`]/g,'')
    .slice(0, 160);
}

function sanitizePhoneInput(value){
  return String(value ?? '')
    .replace(/[^\d+()\-\s]/g,'')
    .replace(/\s{2,}/g,' ')
    .trim()
    .slice(0, 40);
}
