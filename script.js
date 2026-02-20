(function (global) {
  'use strict';

  global.__app = global.__app || {};
  var app = global.__app;

  function debounce(fn, delay) {
    var timer;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(ctx, args);
      }, delay);
    };
  }

  function throttle(fn, limit) {
    var lastCall = 0;
    return function () {
      var now = Date.now();
      if (now - lastCall >= limit) {
        lastCall = now;
        fn.apply(this, arguments);
      }
    };
  }

  function initBurger() {
    if (app.burgerReady) return;
    app.burgerReady = true;

    var toggle = document.querySelector('.c-nav__toggle, .navbar-toggler');
    if (!toggle) return;

    var targetId = toggle.getAttribute('data-bs-target') || toggle.getAttribute('aria-controls');
    var menuEl = targetId ? document.querySelector(targetId) : null;

    if (!menuEl) return;

    var header = document.querySelector('.l-header, header');

    function isOpen() {
      return toggle.getAttribute('aria-expanded') === 'true';
    }

    function openMenu() {
      toggle.setAttribute('aria-expanded', 'true');
      menuEl.classList.add('is-open');
      document.body.classList.add('u-no-scroll');
    }

    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      menuEl.classList.remove('is-open');
      document.body.classList.remove('u-no-scroll');
    }

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      if (isOpen()) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape' || e.keyCode === 27) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!isOpen()) return;
      if (!menuEl.contains(e.target) && e.target !== toggle && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    var navLinks = menuEl.querySelectorAll('a.nav-link, a.c-nav__link');
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function () {
        closeMenu();
      });
    }

    var onResize = debounce(function () {
      if (global.innerWidth >= 768 && isOpen()) {
        closeMenu();
      }
    }, 150);

    global.addEventListener('resize', onResize);
  }

  function initScrollSpy() {
    if (app.scrollSpyReady) return;
    app.scrollSpyReady = true;

    var navLinks = document.querySelectorAll('.navbar-nav .nav-link, .c-nav__link');
    if (!navLinks.length) return;

    var sections = [];
    for (var i = 0; i < navLinks.length; i++) {
      var href = navLinks[i].getAttribute('href');
      if (!href || href.indexOf('#') === -1) continue;
      var hash = href.indexOf('#') !== -1 ? href.substring(href.indexOf('#')) : null;
      if (!hash || hash === '#') continue;
      var section = document.querySelector(hash);
      if (section) {
        sections.push({ link: navLinks[i], section: section });
      }
    }

    if (!sections.length) return;

    function getHeaderHeight() {
      var header = document.querySelector('.l-header, header');
      return header ? header.getBoundingClientRect().height : 68;
    }

    function onScroll() {
      var scrollY = global.pageYOffset;
      var headerH = getHeaderHeight();
      var activeIndex = -1;

      for (var j = 0; j < sections.length; j++) {
        var top = sections[j].section.getBoundingClientRect().top + scrollY - headerH - 10;
        if (scrollY >= top) {
          activeIndex = j;
        }
      }

      for (var k = 0; k < sections.length; k++) {
        if (k === activeIndex) {
          sections[k].link.classList.add('is-active');
          sections[k].link.setAttribute('aria-current', 'page');
        } else {
          sections[k].link.classList.remove('is-active');
          sections[k].link.removeAttribute('aria-current');
        }
      }
    }

    global.addEventListener('scroll', throttle(onScroll, 100), { passive: true });
    onScroll();
  }

  function initAnchors() {
    if (app.anchorsReady) return;
    app.anchorsReady = true;

    var pathname = global.location.pathname;
    var isHome = pathname === '/' || /index.html$/.test(pathname);

    function getHeaderHeight() {
      var header = document.querySelector('.l-header, header');
      return header ? header.getBoundingClientRect().height : 68;
    }

    var links = document.querySelectorAll('a[href^="#"]');

    for (var i = 0; i < links.length; i++) {
      (function (link) {
        var href = link.getAttribute('href');
        if (href === '#' || href === '#!') return;

        if (!isHome) return;

        link.addEventListener('click', function (e) {
          var target = document.querySelector(href);
          if (!target) return;
          e.preventDefault();

          var offset = getHeaderHeight();
          var top = target.getBoundingClientRect().top + global.pageYOffset - offset;

          global.scrollTo({ top: top, behavior: 'smooth' });

          if (history.pushState) {
            history.pushState(null, null, href);
          }
        });
      })(links[i]);
    }
  }

  function initActiveMenu() {
    if (app.activeMenuReady) return;
    app.activeMenuReady = true;

    var navLinks = document.querySelectorAll('.navbar-nav .nav-link, .c-nav__link');
    var pathname = global.location.pathname.replace(//+$/, '') || '/';

    for (var i = 0; i < navLinks.length; i++) {
      var link = navLinks[i];
      var linkHref = link.getAttribute('href');
      if (!linkHref) continue;

      var linkPath = linkHref.split('#')[0].replace(//+$/, '') || '/';
      var isMatch = false;

      if (linkPath === pathname) {
        isMatch = true;
      } else if (
        (pathname === '/' || /index.html$/.test(pathname)) &&
        (linkPath === '/' || /index.html$/.test(linkPath))
      ) {
        isMatch = true;
      }

      if (isMatch) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('is-active');
      } else {
        link.removeAttribute('aria-current');
        link.classList.remove('is-active');
      }
    }
  }

  function initHeaderScroll() {
    if (app.headerScrollReady) return;
    app.headerScrollReady = true;

    var header = document.querySelector('.l-header, header');
    if (!header) return;

    function onScroll() {
      if (global.pageYOffset > 10) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    global.addEventListener('scroll', throttle(onScroll, 100), { passive: true });
    onScroll();
  }

  function initScrollToTop() {
    if (app.scrollTopReady) return;
    app.scrollTopReady = true;

    var btn = document.querySelector('.js-scroll-top, [data-scroll-top], .c-scroll-top');
    if (!btn) return;

    btn.addEventListener('click', function () {
      global.scrollTo({ top: 0, behavior: 'smooth' });
    });

    function onScroll() {
      if (global.pageYOffset > 300) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    }

    global.addEventListener('scroll', throttle(onScroll, 150), { passive: true });
    onScroll();
  }

  function initScrollMargins() {
    if (app.scrollMarginsReady) return;
    app.scrollMarginsReady = true;

    function applyMargins() {
      var header = document.querySelector('.l-header, header');
      var h = header ? header.getBoundingClientRect().height : 68;
      var sections = document.querySelectorAll('section[id], div[id]');
      for (var i = 0; i < sections.length; i++) {
        sections[i].style.scrollMarginTop = h + 'px';
      }
    }

    applyMargins();
    global.addEventListener('resize', debounce(applyMargins, 200));
  }

  function initNotify() {
    if (app.notifyReady) return;
    app.notifyReady = true;

    var toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'toast-container';
      toastContainer.setAttribute('role', 'status');
      toastContainer.setAttribute('aria-live', 'polite');
      toastContainer.setAttribute('aria-atomic', 'true');
      toastContainer.className = 'c-toast-container';
      document.body.appendChild(toastContainer);
    }

    app.notify = function (message, type) {
      var alertType = type || 'success';
      var toast = document.createElement('div');
      toast.className = 'alert alert-' + alertType + ' alert-dismissible shadow-sm c-toast';
      toast.setAttribute('role', 'alert');

      var msgNode = document.createTextNode(message);
      toast.appendChild(msgNode);

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn-close';
      closeBtn.setAttribute('aria-label', 'Sluiten');
      closeBtn.addEventListener('click', function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      });
      toast.appendChild(closeBtn);

      toastContainer.appendChild(toast);

      setTimeout(function () {
        toast.classList.add('is-hiding');
        setTimeout(function () {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
      }, 5000);
    };
  }

  function clearFieldError(field, errorEl) {
    field.classList.remove('is-error');
    var group = field.closest('.c-form__group, .form-group');
    if (group) group.classList.remove('has-error');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
  }

  function showFieldError(field, errorEl, message) {
    field.classList.add('is-error');
    var group = field.closest('.c-form__group, .form-group');
    if (group) group.classList.add('has-error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
    }
  }

  function validateName(value) {
    return value.trim().length > 0;
  }

  function validateEmail(value) {
    var re = /^[^s@]+@[^s@]+.[^s@]+$/;
    return re.test(value.trim());
  }

  function validatePhone(value) {
    if (!value || value.trim() === '') return true;
    var re = /^[-ds+()[]]{7,20}$/;
    return re.test(value.trim());
  }

  function validateMessage(value) {
    return value.trim().length >= 10;
  }

  function validateSelect(value) {
    return value && value.trim() !== '' && value !== '0';
  }

  function getField(form, id) {
    return form.querySelector('#' + id);
  }

  function getError(id) {
    return document.getElementById(id);
  }

  function validateContactFormIndex(form) {
    var valid = true;

    var firstName = getField(form, 'firstName');
    var firstNameError = getError('firstNameError');
    if (firstName) {
      clearFieldError(firstName, firstNameError);
      if (!validateName(firstName.value)) {
        showFieldError(firstName, firstNameError, 'Voer uw voornaam in.');
        valid = false;
      }
    }

    var lastName = getField(form, 'lastName');
    var lastNameError = getError('lastNameError');
    if (lastName) {
      clearFieldError(lastName, lastNameError);
      if (!validateName(lastName.value)) {
        showFieldError(lastName, lastNameError, 'Voer uw achternaam in.');
        valid = false;
      }
    }

    var emailAddress = getField(form, 'emailAddress');
    var emailError = getError('emailError');
    if (emailAddress) {
      clearFieldError(emailAddress, emailError);
      if (!validateEmail(emailAddress.value)) {
        showFieldError(emailAddress, emailError, 'Voer een geldig e-mailadres in.');
        valid = false;
      }
    }

    var phoneNumber = getField(form, 'phoneNumber');
    var phoneError = getError('phoneError');
    if (phoneNumber) {
      clearFieldError(phoneNumber, phoneError);
      if (!validatePhone(phoneNumber.value)) {
        showFieldError(phoneNumber, phoneError, 'Voer een geldig telefoonnummer in (7–20 tekens).');
        valid = false;
      }
    }

    var message = getField(form, 'message');
    var messageError = getError('messageError');
    if (message) {
      clearFieldError(message, messageError);
      if (!validateMessage(message.value)) {
        showFieldError(message, messageError, 'Uw bericht moet minimaal 10 tekens bevatten.');
        valid = false;
      }
    }

    var consent = getField(form, 'privacyConsent');
    var consentError = getError('consentError');
    if (consent) {
      clearFieldError(consent, consentError);
      if (!consent.checked) {
        showFieldError(consent, consentError, 'U moet akkoord gaan met het privacybeleid.');
        valid = false;
      }
    }

    return valid;
  }

  function validateContactFormContact(form) {
    var valid = true;

    var firstName = getField(form, 'firstName');
    var firstNameError = getError('firstNameError');
    if (firstName) {
      clearFieldError(firstName, firstNameError);
      if (!validateName(firstName.value)) {
        showFieldError(firstName, firstNameError, 'Voer uw voornaam in.');
        valid = false;
      }
    }

    var lastName = getField(form, 'lastName');
    var lastNameError = getError('lastNameError');
    if (lastName) {
      clearFieldError(lastName, lastNameError);
      if (!validateName(lastName.value)) {
        showFieldError(lastName, lastNameError, 'Voer uw achternaam in.');
        valid = false;
      }
    }

    var email = getField(form, 'email');
    var emailError = getError('emailError');
    if (email) {
      clearFieldError(email, emailError);
      if (!validateEmail(email.value)) {
        showFieldError(email, emailError, 'Voer een geldig e-mailadres in.');
        valid = false;
      }
    }

    var phone = getField(form, 'phone');
    var phoneError = getError('phoneError');
    if (phone) {
      clearFieldError(phone, phoneError);
      if (!validatePhone(phone.value)) {
        showFieldError(phone, phoneError, 'Voer een geldig telefoonnummer in (7–20 tekens).');
        valid = false;
      }
    }

    var subject = getField(form, 'subject');
    var subjectError = getError('subjectError');
    if (subject) {
      clearFieldError(subject, subjectError);
      if (!validateSelect(subject.value)) {
        showFieldError(subject, subjectError, 'Selecteer een onderwerp.');
        valid = false;
      }
    }

    var message = getField(form, 'message');
    var messageError = getError('messageError');
    if (message) {
      clearFieldError(message, messageError);
      if (!validateMessage(message.value)) {
        showFieldError(message, messageError, 'Uw bericht moet minimaal 10 tekens bevatten.');
        valid = false;
      }
    }

    var consent = getField(form, 'privacyConsent');
    var consentError = getError('consentError');
    if (consent) {
      clearFieldError(consent, consentError);
      if (!consent.checked) {
        showFieldError(consent, consentError, 'U moet akkoord gaan met het privacybeleid.');
        valid = false;
      }
    }

    return valid;
  }

  function submitForm(form, validateFn) {
    var honeypot = form.querySelector('.c-honeypot, [name="website"], [name="honeypot"]');
    if (honeypot && honeypot.value !== '') return;

    var submitBtn = form.querySelector('#submitBtn, [type="submit"]');
    var originalText = submitBtn ? submitBtn.textContent : '';
    var formStatus = form.querySelector('#formStatus, .c-form__status');

    var isValid = validateFn(form);
    if (!isValid) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Verzenden...';
      submitBtn.classList.add('is-loading');
    }

    if (formStatus) {
      formStatus.textContent = '';
    }

    var formData = {};
    var elements = form.elements;
    for (var j = 0; j < elements.length; j++) {
      var el = elements[j];
      if (el.name && el.type !== 'submit') {
        if (el.type === 'checkbox') {
          formData[el.name] = el.checked;
        } else {
          formData[el.name] = el.value;
        }
      }
    }

    if (!global.navigator.onLine) {
      if (app.notify) app.notify('Fout bij verbinding, probeer het later opnieuw.', 'danger');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        submitBtn.classList.remove('is-loading');
      }
      return;
    }

    setTimeout(function () {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        submitBtn.classList.remove('is-loading');
      }
      global.location.href = 'thank_you.html';
    }, 800);
  }

  function initForms() {
    if (app.formsReady) return;
    app.formsReady = true;

    var indexForm = document.getElementById('contactForm');
    if (!indexForm) return;

    var isContactPage = !!indexForm.querySelector('#email');
    var isIndexPage = !!indexForm.querySelector('#emailAddress');

    if (isContactPage) {
      indexForm.addEventListener('submit', function (e) {
        e.preventDefault();
        e.stopPropagation();
        submitForm(indexForm, validateContactFormContact);
      });
    } else if (isIndexPage) {
      indexForm.addEventListener('submit', function (e) {
        e.preventDefault();
        e.stopPropagation();
        submitForm(indexForm, validateContactFormIndex);
      });
    }
  }

  function initCookieAccordion() {
    if (app.cookieAccordionReady) return;
    app.cookieAccordionReady = true;

    var triggers = document.querySelectorAll('.c-accordion__trigger');
    if (!triggers.length) return;

    for (var i = 0; i < triggers.length; i++) {
      (function (trigger) {
        var controlsId = trigger.getAttribute('aria-controls');
        var panel = controlsId ? document.getElementById(controlsId) : null;
        if (!panel) return;

        trigger.addEventListener('click', function () {
          var expanded = trigger.getAttribute('aria-expanded') === 'true';
          if (expanded) {
            trigger.setAttribute('aria-expanded', 'false');
            panel.classList.remove('is-open');
          } else {
            trigger.setAttribute('aria-expanded', 'true');
            panel.classList.add('is-open');
          }
        });
      })(triggers[i]);
    }
  }

  function initFaqSearch() {
    if (app.faqSearchReady) return;
    app.faqSearchReady = true;

    var searchInput = document.getElementById('faqSearch');
    var noResults = document.getElementById('faqNoResults');
    if (!searchInput) return;

    var items = document.querySelectorAll('.faq-accordion__item, .accordion-item.faq-accordion__item');

    searchInput.addEventListener('input', debounce(function () {
      var query = searchInput.value.trim().toLowerCase();
      var visibleCount = 0;

      for (var i = 0; i < items.length; i++) {
        var text = items[i].textContent.toLowerCase();
        if (query === '' || text.indexOf(query) !== -1) {
          items[i].classList.remove('is-hidden');
          visibleCount++;
        } else {
          items[i].classList.add('is-hidden');
        }
      }

      if (noResults) {
        noResults.textContent = visibleCount === 0 ? 'Geen resultaten gevonden.' : '';
      }
    }, 200));
  }

  function initCountUp() {
    if (app.countUpReady) return;
    app.countUpReady = true;

    var statEls = document.querySelectorAll('.stat-block__number, [data-count-up]');
    if (!statEls.length) return;

    var started = false;

    function runCountUp() {
      if (started) return;
      started = true;

      for (var i = 0; i < statEls.length; i++) {
        (function (el) {
          var rawText = el.textContent.trim();
          var numMatch = rawText.match(/[d,]+/);
          if (!numMatch) return;

          var target = parseInt(numMatch[0].replace(/,/g, ''), 10);
          if (isNaN(target)) return;

          var suffix = rawText.replace(numMatch[0], '');
          var prefix = rawText.indexOf(numMatch[0]) > 0 ? rawText.substring(0, rawText.indexOf(numMatch[0])) : '';
          var duration = 1500;
          var start = null;

          function step(timestamp) {
            if (!start) start = timestamp;
            var progress = Math.min((timestamp - start) / duration, 1);
            var current = Math.floor(progress * target);
            el.textContent = prefix + current.toLocaleString('nl-NL') + suffix;
            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = prefix + target.toLocaleString('nl-NL') + suffix;
            }
          }

          requestAnimationFrame(step);
        })(statEls[i]);
      }
    }

    var observer = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].isIntersecting) {
          runCountUp();
          observer.disconnect();
          break;
        }
      }
    }, { threshold: 0.3 });

    for (var k = 0; k < statEls.length; k++) {
      observer.observe(statEls[k]);
    }
  }

  function initPrivacyModal() {
    if (app.privacyModalReady) return;
    app.privacyModalReady = true;

    var privacyLinks = document.querySelectorAll('a.c-link[href*="privacy"], a[data-modal="privacy"]');
    var modal = document.getElementById('privacyModal');
    var overlay = document.getElementById('modalOverlay');

    if (!modal || !privacyLinks.length) return;

    var closeBtn = modal.querySelector('.c-modal__close, [data-modal-close]');

    function openModal() {
      modal.classList.add('is-open');
      if (overlay) overlay.classList.add('is-visible');
      document.body.classList.add('u-no-scroll');
      modal.setAttribute('aria-hidden', 'false');
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      modal.classList.remove('is-open');
      if (overlay) overlay.classList.remove('is-visible');
      document.body.classList.remove('u-no-scroll');
      modal.setAttribute('aria-hidden', 'true');
    }

    for (var i = 0; i < privacyLinks.length; i++) {
      (function (link) {
        var href = link.getAttribute('href');
        if (href && href.indexOf('#') === -1 && href.indexOf('privacy') !== -1) return;
        link.addEventListener('click', function (e) {
          e.preventDefault();
          openModal();
        });
      })(privacyLinks[i]);
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    if (overlay) {
      overlay.addEventListener('click', closeModal);
    }

    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape' || e.keyCode === 27) {
        closeModal();
      }
    });
  }

  function initVideoCards() {
    if (app.videoCardsReady) return;
    app.videoCardsReady = true;

    var videoThumbs = document.querySelectorAll('[data-video-id]');
    if (!videoThumbs.length) return;

    for (var i = 0; i < videoThumbs.length; i++) {
      (function (thumb) {
        thumb.addEventListener('click', function () {
          thumb.classList.toggle('is-playing');
        });

        thumb.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ' || e.keyCode === 13 || e.keyCode === 32) {
            e.preventDefault();
            thumb.classList.toggle('is-playing');
          }
        });
      })(videoThumbs[i]);
    }
  }

  function initRipple() {
    if (app.rippleReady) return;
    app.rippleReady = true;

    var buttons = document.querySelectorAll('.c-button, .btn');

    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function (e) {
          var ripple = document.createElement('span');
          ripple.className = 'c-ripple';

          var rect = btn.getBoundingClientRect();
          var size = Math.max(rect.width, rect.height);
          var x = e.clientX - rect.left - size / 2;
          var y = e.clientY - rect.top - size / 2;

          ripple.setAttribute('data-x', Math.round(x));
          ripple.setAttribute('data-y', Math.round(y));
          ripple.setAttribute('data-size', Math.round(size));
          ripple.className = 'c-ripple';

          btn.appendChild(ripple);

          setTimeout(function () {
            if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
          }, 600);
        });
      })(buttons[i]);
    }
  }

  function initImages() {
    if (app.imagesReady) return;
    app.imagesReady = true;

    var images = document.querySelectorAll('img:not([loading])');
    for (var i = 0; i < images.length; i++) {
      var img = images[i];
      var isCritical = img.hasAttribute('data-critical');
      var isLogo = img.classList.contains('c-logo__img') || img.closest('.navbar-brand');
      if (!isCritical && !isLogo) {
        img.setAttribute('loading', 'lazy');
      }
    }
  }

  function initOfflineNotice() {
    if (app.offlineReady) return;
    app.offlineReady = true;

    global.addEventListener('offline', function () {
      if (app.notify) {
        app.notify('Fout bij verbinding, probeer het later opnieuw.', 'warning');
      }
    });
  }

  app.init = function () {
    initNotify();
    initBurger();
    initAnchors();
    initActiveMenu();
    initScrollSpy();
    initHeaderScroll();
    initScrollToTop();
    initScrollMargins();
    initForms();
    initCookieAccordion();
    initFaqSearch();
    initCountUp();
    initPrivacyModal();
    initVideoCards();
    initRipple();
    initImages();
    initOfflineNotice();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      app.init();
    });
  } else {
    app.init();
  }

}(window));
