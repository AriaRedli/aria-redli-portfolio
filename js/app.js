'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initAccordion();
  initArtsCarousel();
  initContactForm();
  initScrollAnimations();
});

function initMobileMenu() {
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('#main-nav');

  if (!burger || !nav) return;

  const toggleMenu = (forceState) => {
    const isExpanded = typeof forceState === 'boolean'
      ? forceState
      : burger.getAttribute('aria-expanded') !== 'true';

    burger.setAttribute('aria-expanded', String(isExpanded));
    nav.classList.toggle('is-open', isExpanded);
  };

  burger.addEventListener('click', () => toggleMenu());

  nav.addEventListener('click', (event) => {
    if (event.target.closest('.nav__link')) {
      toggleMenu(false);
    }
  });
}

function initAccordion() {
  const accordion = document.querySelector('#about-accordion');
  if (!accordion) return;

  accordion.addEventListener('click', (event) => {
    const trigger = event.target.closest('.accordion__trigger');
    if (!trigger) return;

    const currentItem = trigger.closest('.accordion__item');
    const panelId = trigger.getAttribute('aria-controls');
    const panel = document.getElementById(panelId);
    const isOpen = trigger.getAttribute('aria-expanded') === 'true';

    accordion.querySelectorAll('.accordion__item').forEach((item) => {
      const btn = item.querySelector('.accordion__trigger');
      const content = document.getElementById(btn.getAttribute('aria-controls'));
      item.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      if (content) content.hidden = true;
    });

    if (!isOpen && currentItem && panel) {
      currentItem.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
    }
  });
}

function initArtsCarousel() {
  const track = document.querySelector('#arts-carousel-track');
  const prevBtn = document.querySelector('.carousel__btn--prev');
  const nextBtn = document.querySelector('.carousel__btn--next');

  if (!track || !prevBtn || !nextBtn) return;

  const slides = Array.from(track.querySelectorAll('.carousel__slide'));
  const total = slides.length;
  if (total === 0) return;

  let activeIndex = total > 1 ? 1 : 0;
  track.classList.add('is-initialized');

  const renderSlides = () => {
    const prevIndex = (activeIndex - 1 + total) % total;
    const nextIndex = (activeIndex + 1) % total;

    slides.forEach((slide, index) => {
      slide.classList.remove('is-prev', 'is-active', 'is-next');

      if (index === activeIndex) {
        slide.classList.add('is-active');
      } else if (index === prevIndex) {
        slide.classList.add('is-prev');
      } else if (index === nextIndex) {
        slide.classList.add('is-next');
      }
    });
  };

  prevBtn.addEventListener('click', () => {
    activeIndex = (activeIndex - 1 + total) % total;
    renderSlides();
  });

  nextBtn.addEventListener('click', () => {
    activeIndex = (activeIndex + 1) % total;
    renderSlides();
  });

  track.addEventListener('click', (event) => {
    const clickedSlide = event.target.closest('.carousel__slide');
    if (!clickedSlide) return;

    if (clickedSlide.classList.contains('is-prev')) {
      activeIndex = (activeIndex - 1 + total) % total;
      renderSlides();
    } else if (clickedSlide.classList.contains('is-next')) {
      activeIndex = (activeIndex + 1) % total;
      renderSlides();
    }
  });

  renderSlides();
}

function initContactForm() {
  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  if (!form || !status) return;

  const STORAGE_KEY = 'aria_redli_contact_draft';
  const nameInput = form.querySelector('#sender-name');
  const contactInput = form.querySelector('#sender-contact');
  const messageInput = form.querySelector('#sender-message');

  const restoreDraft = async () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (draft.name) nameInput.value = draft.name;
      if (draft.contact) contactInput.value = draft.contact;
      if (draft.message) messageInput.value = draft.message;
    } catch (error) {
      console.warn('Не удалось восстановить черновик формы:', error);
    }
  };

  const saveDraft = async () => {
    try {
      const payload = {
        name: nameInput.value.trim(),
        contact: contactInput.value.trim(),
        message: messageInput.value.trim()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (error) {
      console.warn('Не удалось сохранить черновик формы:', error);
    }
  };

  restoreDraft();

  form.addEventListener('input', () => {
    saveDraft();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const contact = contactInput.value.trim();
    const message = messageInput.value.trim();

    if (name.length < 2) {
      status.textContent = 'Пожалуйста, укажите имя (минимум 2 символа).';
      nameInput.focus();
      return;
    }

    if (contact.length < 3) {
      status.textContent = 'Укажите почту или ник в Telegram для ответа.';
      contactInput.focus();
      return;
    }

    if (message.length < 5) {
      status.textContent = 'Напишите пару слов о задаче или проекте.';
      messageInput.focus();
      return;
    }

    try {
      await new Promise((resolve) => setTimeout(resolve, 250));
      localStorage.removeItem(STORAGE_KEY);
      form.reset();
      status.textContent = 'Спасибо! Сообщение подготовлено, скоро отвечу.';
    } catch (error) {
      status.textContent = 'Не удалось отправить форму. Попробуйте ещё раз.';
    }
  });
}

function initScrollAnimations() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (typeof window.gsap === 'undefined') return;

  if (typeof window.ScrollTrigger !== 'undefined') {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  window.gsap.from('.hero__inner > *', {
    y: 22,
    opacity: 0,
    duration: 0.7,
    stagger: 0.12,
    ease: 'power2.out'
  });

  window.gsap.utils.toArray('.section').forEach((section) => {
    window.gsap.from(section, {
      y: 28,
      opacity: 0,
      duration: 0.65,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 84%',
        once: true
      }
    });
  });
}