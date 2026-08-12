document.addEventListener('DOMContentLoaded', function () {

  /* ---- Navbar scroll state ---- */
  var navbar = document.querySelector('.navbar');
  var toTop = document.querySelector('.to-top');

  /* ---- Active link highlighting ---- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));

  function updateActiveLink(){
    var scrollPos = window.scrollY + 140;
    var currentId = sections.length ? sections[0].id : '';
    sections.forEach(function(sec){
      if (sec.offsetTop <= scrollPos) currentId = sec.id;
    });
    links.forEach(function(link){
      var match = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('active', match);
    });
  }

  function onScroll(){
    var y = window.scrollY || document.documentElement.scrollTop;
    if (navbar) navbar.classList.toggle('scrolled', y > 30);
    if (toTop) toTop.classList.toggle('show', y > 500);
    updateActiveLink();
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop){
    toTop.addEventListener('click', function(){
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---- Mobile nav toggle ---- */
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks){
    navToggle.addEventListener('click', function(){
      navToggle.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        navToggle.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  /* ---- Active link highlighting ---- */
  /* ---- Reveal on scroll ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---- Product filter ---- */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var productCards = document.querySelectorAll('.product-card');
  filterBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      filterBtns.forEach(function(b){ b.classList.remove('active'); });
      btn.classList.add('active');
      var group = btn.getAttribute('data-filter');
      productCards.forEach(function(card){
        var show = group === 'all' || card.getAttribute('data-group') === group;
        card.style.display = show ? '' : 'none';
      });
    });
  });

  /* ---- Contact form -> mailto ---- */
  var form = document.getElementById('contact-form');
  if (form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var country = form.country.value;
      var product = form.product.value.trim();
      var message = form.message.value.trim();

      var subject = encodeURIComponent('Export Enquiry from ' + (name || 'Website Visitor'));
      var body = encodeURIComponent(
        'Name: ' + name +
        '\nEmail: ' + email +
        '\nCountry: ' + country +
        '\nProduct(s) of interest: ' + product +
        '\n\nMessage:\n' + message
      );
      window.location.href = 'mailto:sandifreshltd@gmail.com?subject=' + subject + '&body=' + body;
    });
  }

  /* ---- Footer year ---- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ======================================================
     PRODUCT SHOWROOM: hover-scrub slideshow + click modal
     ====================================================== */
  var pmOverlay, pmModal, pmGalleryMain, pmThumbs, pmInfo, pmCountEl, pmPrevBtn, pmNextBtn, pmCloseBtn;
  var pmImages = [];
  var pmIndex = 0;

  function buildModalShell(){
    pmOverlay = document.createElement('div');
    pmOverlay.className = 'pm-overlay';
    pmOverlay.innerHTML =
      '<div class="pm-modal" role="dialog" aria-modal="true">' +
        '<button class="pm-close" aria-label="Close">' +
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
        '</button>' +
        '<div class="pm-gallery">' +
          '<div class="pm-gallery-count"></div>' +
          '<div class="pm-gallery-main"></div>' +
          '<button class="pm-arrow prev" aria-label="Previous photo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg></button>' +
          '<button class="pm-arrow next" aria-label="Next photo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></button>' +
          '<div class="pm-thumbs"></div>' +
        '</div>' +
        '<div class="pm-info"></div>' +
      '</div>';
    document.body.appendChild(pmOverlay);

    pmModal = pmOverlay.querySelector('.pm-modal');
    pmGalleryMain = pmOverlay.querySelector('.pm-gallery-main');
    pmThumbs = pmOverlay.querySelector('.pm-thumbs');
    pmInfo = pmOverlay.querySelector('.pm-info');
    pmCountEl = pmOverlay.querySelector('.pm-gallery-count');
    pmPrevBtn = pmOverlay.querySelector('.pm-arrow.prev');
    pmNextBtn = pmOverlay.querySelector('.pm-arrow.next');
    pmCloseBtn = pmOverlay.querySelector('.pm-close');

    pmCloseBtn.addEventListener('click', closeModal);
    pmOverlay.addEventListener('click', function(e){ if (e.target === pmOverlay) closeModal(); });
    pmPrevBtn.addEventListener('click', function(){ setModalIndex(pmIndex - 1); });
    pmNextBtn.addEventListener('click', function(){ setModalIndex(pmIndex + 1); });
    document.addEventListener('keydown', function(e){
      if (!pmOverlay.classList.contains('open')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') setModalIndex(pmIndex - 1);
      if (e.key === 'ArrowRight') setModalIndex(pmIndex + 1);
    });
  }

  function setModalIndex(i){
    var n = pmImages.length;
    pmIndex = ((i % n) + n) % n;
    pmGalleryMain.querySelectorAll('img').forEach(function(img, idx){
      img.classList.toggle('active', idx === pmIndex);
    });
    pmThumbs.querySelectorAll('img').forEach(function(t, idx){
      t.classList.toggle('active', idx === pmIndex);
    });
    pmCountEl.textContent = (pmIndex + 1) + ' / ' + n;
  }

  function openModal(images, infoHTML, startIndex){
    if (!pmOverlay) buildModalShell();
    pmImages = images;
    pmGalleryMain.innerHTML = images.map(function(src, i){
      return '<img src="' + src.src + '" alt="' + (src.alt || '') + '" loading="eager">';
    }).join('');
    pmThumbs.innerHTML = images.map(function(src){
      return '<img src="' + src.src + '" alt="">';
    }).join('');
    pmThumbs.querySelectorAll('img').forEach(function(t, idx){
      t.addEventListener('click', function(){ setModalIndex(idx); });
    });
    pmInfo.innerHTML = infoHTML;
    var showArrows = images.length > 1;
    pmPrevBtn.style.display = showArrows ? '' : 'none';
    pmNextBtn.style.display = showArrows ? '' : 'none';
    pmThumbs.style.display = showArrows ? '' : 'none';
    setModalIndex(startIndex || 0);
    pmOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(){
    if (!pmOverlay) return;
    pmOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  /* Hover-scrub + click-to-open for product cards */
  document.querySelectorAll('.product-card').forEach(function(card){
    var media = card.querySelector('.product-media');
    if (!media) return;
    var imgs = Array.prototype.slice.call(media.querySelectorAll('img'));
    if (!imgs.length) return;
    imgs[0].classList.add('active');

    // dot indicators + count badge
    if (imgs.length > 1){
      var dots = document.createElement('div');
      dots.className = 'product-dots';
      imgs.forEach(function(_, i){
        var d = document.createElement('span');
        if (i === 0) d.className = 'active';
        dots.appendChild(d);
      });
      media.appendChild(dots);

      var countBadge = document.createElement('div');
      countBadge.className = 'product-count';
      countBadge.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>' + imgs.length;
      media.appendChild(countBadge);

      media.addEventListener('mousemove', function(e){
        var rect = media.getBoundingClientRect();
        var relX = (e.clientX - rect.left) / rect.width;
        relX = Math.min(0.999, Math.max(0, relX));
        var idx = Math.floor(relX * imgs.length);
        imgs.forEach(function(img, i){ img.classList.toggle('active', i === idx); });
        dots.querySelectorAll('span').forEach(function(d, i){ d.classList.toggle('active', i === idx); });
      });
      media.addEventListener('mouseleave', function(){
        imgs.forEach(function(img, i){ img.classList.toggle('active', i === 0); });
        dots.querySelectorAll('span').forEach(function(d, i){ d.classList.toggle('active', i === 0); });
      });
    }

    // showroom hint overlay
    var hint = document.createElement('div');
    hint.className = 'showroom-hint';
    hint.innerHTML = '<span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>View Showroom</span>';
    media.appendChild(hint);

    card.addEventListener('click', function(){
      var startIdx = 0;
      imgs.forEach(function(img, i){ if (img.classList.contains('active')) startIdx = i; });
      var images = imgs.map(function(img){ return { src: img.getAttribute('src'), alt: img.getAttribute('alt') }; });
      var body = card.querySelector('.product-body').cloneNode(true);
      openModal(images, body.innerHTML, startIdx);
    });
  });

  /* Simple lightbox for expo/journal photo galleries */
  document.querySelectorAll('.journal-gallery').forEach(function(gallery){
    var figs = Array.prototype.slice.call(gallery.querySelectorAll('figure'));
    var images = figs.map(function(fig){
      var img = fig.querySelector('img');
      return { src: img.getAttribute('src'), alt: img.getAttribute('alt') };
    });
    figs.forEach(function(fig, i){
      fig.addEventListener('click', function(){
        var entry = gallery.closest('.journal-entry');
        var head = entry ? entry.querySelector('.journal-head') : null;
        var infoHTML = head ? '<div>' + head.innerHTML + '</div>' : '';
        openModal(images, infoHTML, i);
      });
    });
  });
});
