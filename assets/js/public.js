function syncUtilitySelectors(){
  let languageSelect = document.getElementById('siteLanguageSelect');
  let currencySelect = document.getElementById('siteCurrencySelect');
  if(languageSelect) languageSelect.value = getCurrentLanguage();
  if(currencySelect) currencySelect.value = getCurrentCurrency();
}

function sanitizePhoneForTel(phone){
  return String(phone || '').replace(/[^\d+]/g,'');
}

function sanitizeWhatsappNumber(phone){
  let digits = String(phone || '').replace(/\D/g,'');
  if(!digits) return '';
  if(digits.startsWith('0')) return `62${digits.slice(1)}`;
  if(digits.startsWith('62')) return digits;
  return digits;
}

function toMapsQuery(address){
  return encodeURIComponent(address || '');
}

function getAddressParts(address){
  let parts = String(address || '').split(',').map(part => part.trim()).filter(Boolean);
  return {
    streetAddress: parts[0] || '',
    addressLocality: parts[3] || parts[1] || 'Yogyakarta',
    addressRegion: parts[4] || 'Daerah Istimewa Yogyakarta',
    postalCode: (String(address || '').match(/\b\d{5}\b/) || [])[0] || '55143'
  };
}

function setText(id, value){
  let element = document.getElementById(id);
  if(element && value) element.textContent = value;
}

function setHtml(id, value){
  let element = document.getElementById(id);
  if(element && value) element.innerHTML = value;
}

function setHref(id, value){
  let element = document.getElementById(id);
  if(element && value) element.setAttribute('href', value);
}

function applyPublicHotelSettings(){
  if(typeof hotelSettings === 'undefined' || !hotelSettings) return;

  let hotelName = sanitizeSingleLine(hotelSettings.name || 'Bintang Agung Hotel', 120) || 'Bintang Agung Hotel';
  let hotelNameShort = String(hotelName)
    .replace(/^\s*Hotel\s+/i, '')
    .replace(/\s+Hotel\s*$/i, '')
    .trim() || hotelName;
  let phone = sanitizePhoneInput(hotelSettings.phone || '(0274) 4284694') || '(0274) 4284694';
  let whatsapp = sanitizePhoneInput(hotelSettings.whatsapp || '0851 5777 0274') || '0851 5777 0274';
  let email = sanitizeEmailInput(hotelSettings.email || '42bintangagung@gmail.com') || '42bintangagung@gmail.com';
  let plusCode = sanitizeSingleLine(hotelSettings.plusCode || '', 180);
  let facebook = sanitizeSingleLine(hotelSettings.facebook || '', 80);
  let instagram = sanitizeSingleLine(hotelSettings.instagram || '', 80);
  let address = sanitizeMultiLine(hotelSettings.address || '', 260);
  let stars = parseInt(String(hotelSettings.stars || '2').match(/\d+/)?.[0] || '2', 10);
  let shortAddress = address.split(',').slice(0,2).join(',').trim() || address;
  let locality = getAddressParts(address).addressLocality || 'Yogyakarta';
  let currentLanguage = getCurrentLanguage();
  let seoTitle = `${hotelName} — ${locality}`;
  let seoDescription = `${hotelName} adalah hotel bintang ${stars} dengan lokasi strategis di ${shortAddress || locality}, kontak langsung, dan proses booking yang praktis.`;
  let footerDescription = currentLanguage === 'en'
    ? `${hotelName} is a practical stay in ${locality} with easy access to city routes and nearby attractions.`
    : `${hotelName} adalah akomodasi praktis di ${locality} dengan akses mudah ke area kota dan destinasi sekitar.`;
  let socialBlock = `Facebook: ${escapeHtml(facebook || '-')}<br>Instagram: ${escapeHtml(instagram || '-')}`;
  let contactBlock = `${escapeHtml(phone)}<br>WhatsApp: ${escapeHtml(whatsapp)}<br>Email: ${escapeHtml(email)}`;
  let telHref = `tel:${sanitizePhoneForTel(phone)}`;
  let whatsappHref = `https://wa.me/${sanitizeWhatsappNumber(whatsapp)}`;
  let emailHref = `mailto:${email}`;
  let routeHref = `https://www.google.com/maps/search/?api=1&query=${toMapsQuery(address || plusCode || hotelName)}`;
  let mapEmbed = document.querySelector('.map-embed');
  let metaDescription = document.getElementById('metaDescription');
  let metaOgTitle = document.getElementById('metaOgTitle');
  let metaOgDescription = document.getElementById('metaOgDescription');
  let metaTwitterTitle = document.getElementById('metaTwitterTitle');
  let metaTwitterDescription = document.getElementById('metaTwitterDescription');
  let structuredData = document.getElementById('hotelStructuredData');
  let ogLocale = document.querySelector('meta[property="og:locale"]');
  let navLogo = document.getElementById('navLogo');
  let mapRouteLink = document.getElementById('mapRouteLink');
  let addressParts = getAddressParts(address);

  document.title = seoTitle;
  if(metaDescription) metaDescription.setAttribute('content', seoDescription);
  if(metaOgTitle) metaOgTitle.setAttribute('content', seoTitle);
  if(metaOgDescription) metaOgDescription.setAttribute('content', seoDescription);
  if(metaTwitterTitle) metaTwitterTitle.setAttribute('content', seoTitle);
  if(metaTwitterDescription) metaTwitterDescription.setAttribute('content', seoDescription);
  if(ogLocale) ogLocale.setAttribute('content', currentLanguage === 'en' ? 'en_US' : 'id_ID');
  setText('navHotelName', hotelName);
  setText('heroHotelHighlight', hotelNameShort);
  setText('navHotelTagline', `★ ${locality}, Indonesia`);
  setText('footerHotelName', hotelName);
  setText('footerHotelDesc', footerDescription);
  setText('trustPhone', phone);
  setText('trustAddressShort', shortAddress);
  setText('facilityDirectContact', `${phone} · ${whatsapp}`);
  setText('mapAddress', address);
  setText('mapPlusCode', plusCode);
  setHtml('mapContactBlock', contactBlock);
  setHtml('mapSocialBlock', socialBlock);
  setText('footerPhone', phone);
  setText('footerWhatsapp', whatsapp);
  setText('footerEmail', email);
  setText('footerInstagram', instagram);
  setText('confirmHotelLabel', hotelName);
  setText('confirmHotelName', hotelName);
  setText('confirmHotelAddress', shortAddress || locality);
  setText('confirmHotelPhone', phone);
  setText('confirmHotelEmail', email);
  setHtml('contactAddress', escapeHtml(address).replace(/,\s*/g,'<br>'));
  setText('contactPhone', phone);
  setText('contactWhatsapp', whatsapp);
  setText('contactEmail', email);
  setHtml('contactSocial', socialBlock);
  setText('contactPlusCode', plusCode);
  setHref('mapPhoneLink', telHref);
  setHref('mapWhatsappLink', whatsappHref);
  setHref('mapRouteLink', routeHref);
  setHref('contactPhoneLink', telHref);
  setHref('contactWhatsappLink', whatsappHref);
  setHref('contactEmailLink', emailHref);
  setHref('contactRouteLink', routeHref);

  let mapPhoneLink = document.getElementById('mapPhoneLink');
  if(mapPhoneLink) mapPhoneLink.textContent = phone;
  if(navLogo) navLogo.setAttribute('aria-label', `${currentLanguage === 'en' ? 'Back to homepage' : 'Kembali ke beranda'} ${hotelName}`);
  if(mapPhoneLink) mapPhoneLink.setAttribute('aria-label', `${currentLanguage === 'en' ? 'Call' : 'Hubungi'} ${hotelName}`);
  if(mapRouteLink) mapRouteLink.setAttribute('aria-label', `${currentLanguage === 'en' ? 'Open route to' : 'Buka rute menuju'} ${hotelName} di Google Maps`);

  if(mapEmbed){
    mapEmbed.src = `https://www.google.com/maps?q=${toMapsQuery(address || plusCode || hotelName)}&z=16&output=embed`;
    mapEmbed.title = `Google Maps ${hotelName}`;
  }

  if(structuredData){
    structuredData.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Hotel',
      name: hotelName,
      address: {
        '@type': 'PostalAddress',
        streetAddress: addressParts.streetAddress,
        addressLocality: addressParts.addressLocality,
        addressRegion: addressParts.addressRegion,
        postalCode: addressParts.postalCode,
        addressCountry: 'ID'
      },
      telephone: phone,
      email,
      sameAs: [
        facebook ? `https://www.facebook.com/${facebook.replace(/^@/, '')}` : null,
        instagram ? `https://www.instagram.com/${instagram.replace(/^@/, '')}` : null
      ].filter(Boolean),
      starRating: {
        '@type': 'Rating',
        ratingValue: String(stars)
      },
      checkinTime: '14:00',
      checkoutTime: '12:00'
    }, null, 2);
  }
}

function updateGuestOptionLabels(){
  let guestSelect = document.getElementById('qs-guests');
  if(guestSelect){
    Array.from(guestSelect.options).forEach(option => {
      let count = parseInt(option.value, 10) || parseInt(option.textContent, 10);
      option.textContent = t('guests_count', { count });
    });
  }
}

function rerenderPublicContent(){
  applyTranslations();
  applyPublicHotelSettings();
  updateGuestOptionLabels();

  if(document.documentElement){
    document.documentElement.lang = getCurrentLanguage();
  }

  if(document.getElementById('featuredRooms')) renderFeaturedRooms();
  if(document.getElementById('allRoomsGrid')) renderAllRooms();

  if(document.getElementById('page-room-detail')?.classList.contains('active') && bk.roomId){
    openRoomDetail(bk.roomId);
  }

  if(typeof refreshBookingLocale === 'function'){
    refreshBookingLocale();
  }
}

function initPublicPreferences(){
  let languageSelect = document.getElementById('siteLanguageSelect');
  let currencySelect = document.getElementById('siteCurrencySelect');

  syncUtilitySelectors();
  rerenderPublicContent();

  if(languageSelect){
    languageSelect.addEventListener('change', event => {
      setCurrentLanguage(event.target.value);
      syncUtilitySelectors();
      rerenderPublicContent();
    });
  }

  if(currencySelect){
    currencySelect.addEventListener('change', event => {
      setCurrentCurrency(event.target.value);
      syncUtilitySelectors();
      rerenderPublicContent();
    });
  }
}

document.addEventListener('DOMContentLoaded',()=>{
  let t = new Date(), tf = t.toISOString().split('T')[0];
  let t2 = new Date(t); t2.setDate(t.getDate()+1);
  let t2f = t2.toISOString().split('T')[0];

  document.addEventListener('click', handleActionClick);
  document.addEventListener('keydown', handleActionKeydown);

  document.querySelectorAll('input[type=date]').forEach(el=>{
    el.min=tf;
    if(el.id.includes('checkin')) el.value=tf;
    if(el.id.includes('checkout')) el.value=t2f;
  });

  refreshActionAccessibility();
  startClock();
  initPublicPreferences();
  if(typeof initBookingFlow === 'function'){
    initBookingFlow();
  }

  let observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if(node.nodeType !== Node.ELEMENT_NODE) return;
        if(node.matches?.('[data-action]')) refreshActionAccessibility(node.parentElement || node);
        refreshActionAccessibility(node);
      });
    });
  });
  observer.observe(document.body, {childList:true, subtree:true});
});
