function setAdminText(id, value){
  let element = document.getElementById(id);
  if(element && value) element.textContent = value;
}

function getAdminHotelBrand(){
  let name = (typeof hotelSettings !== 'undefined' && hotelSettings?.name)
    ? String(hotelSettings.name).trim()
    : 'Bintang Agung Hotel';
  let full = name || 'Bintang Agung Hotel';
  let short = full
    .replace(/^\s*Hotel\s+/i, '')
    .replace(/\s+Hotel\s*$/i, '')
    .trim() || full;
  return { full, short };
}

function applyAdminBranding(){
  let { full, short } = getAdminHotelBrand();
  let metaDescription = document.getElementById('adminMetaDescription');
  let titleTag = document.getElementById('adminSiteTitle');

  let pageTitle = `Panel Admin — ${full}`;
  if(titleTag) titleTag.textContent = pageTitle;
  document.title = pageTitle;
  if(metaDescription){
    metaDescription.setAttribute(
      'content',
      `Panel admin ${full} untuk mengelola booking, pembayaran, kamar, galeri, langganan email, dan pengaturan operasional hotel.`
    );
  }

  setAdminText('adminLoginHotelShort', short);
  setAdminText('adminLoginHotelName', full);
  setAdminText('adminSidebarHotelName', short);
}

document.addEventListener('DOMContentLoaded',()=>{
  let adminUserInput = document.getElementById('adm-user');
  let adminPassInput = document.getElementById('adm-pass');
  let adminLoginHint = document.getElementById('adminLoginHint');
  let subscriberCount = document.getElementById('adminLoginSubscriberCount');
  let roomCount = document.getElementById('adminLoginRoomCount');

  applyAdminBranding();

  if(adminUserInput) adminUserInput.value = adminAccount.username;
  if(adminPassInput) adminPassInput.value = '';
  if(adminLoginHint) adminLoginHint.textContent = '';
  if(subscriberCount) subscriberCount.textContent = subscribers.length;
  if(roomCount) roomCount.textContent = rooms.length;

  document.addEventListener('click', handleActionClick);
  document.addEventListener('keydown', handleActionKeydown);
  document.addEventListener('input', event => {
    if(typeof handleAdminFieldChange === 'function') handleAdminFieldChange(event);
  });
  document.addEventListener('change', event => {
    if(typeof handleAdminFieldChange === 'function') handleAdminFieldChange(event);
  });

  if(adminPassInput){
    adminPassInput.addEventListener('keydown', event => {
      if(event.key === 'Enter') adminLogin();
    });
  }

  refreshActionAccessibility();
  if(document.getElementById('adminContent')) adminSection('dashboard');
  startClock();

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
