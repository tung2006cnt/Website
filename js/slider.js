(() => {
  const sliders = document.querySelectorAll('[data-slider]');

  sliders.forEach((slider) => {
    const track = slider.querySelector('.image-slider__track');
    const prevBtn = slider.querySelector('.image-slider__arrow--prev');
    const nextBtn = slider.querySelector('.image-slider__arrow--next');
    const bar = slider.querySelector('.image-slider__scrollbar');
    const thumb = slider.querySelector('.image-slider__thumb');
    const allCards = Array.from(slider.querySelectorAll('.image-slider__card'));

    if (!track || !prevBtn || !nextBtn || !bar || !thumb || allCards.length === 0) return;

    slider.classList.add('image-slider--stage');
    let activeIndex = 0;

    const getActiveCategory = () => {
      const bodyScope = slider.closest('.gallery-body');
      if (!bodyScope) return 'all';
      if (bodyScope.querySelector('#gal-team:checked')) return 'team';
      if (bodyScope.querySelector('#gal-event:checked')) return 'event';
      if (bodyScope.querySelector('#gal-awards:checked')) return 'awards';
      return 'all';
    };

    const getVisibleCards = () => {
      const cat = getActiveCategory();
      if (cat === 'all') return allCards;
      return allCards.filter((card) => card.dataset.cat === cat);
    };

    const render = () => {
      const cards = getVisibleCards();
      const count = cards.length;

      allCards.forEach((c) => c.classList.remove('is-prev', 'is-active', 'is-next'));

      if (count === 0) {
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        thumb.style.width = '100%';
        thumb.style.transform = 'translateX(0)';
        return;
      }

      if (activeIndex >= count) activeIndex = 0;

      cards[activeIndex].classList.add('is-active');

      if (count >= 3) {
        const prevIdx = (activeIndex - 1 + count) % count;
        const nextIdx = (activeIndex + 1) % count;
        cards[prevIdx].classList.add('is-prev');
        cards[nextIdx].classList.add('is-next');
      } else if (count === 2) {
        const otherIdx = activeIndex === 0 ? 1 : 0;
        cards[otherIdx].classList.add(activeIndex === 0 ? 'is-next' : 'is-prev');
      }

      prevBtn.disabled = count <= 1;
      nextBtn.disabled = count <= 1;

      const thumbWidth = Math.max(100 / count, 18);
      const maxOffset = bar.clientWidth * (1 - thumbWidth / 100);
      const progress = count > 1 ? activeIndex / (count - 1) : 0;
      thumb.style.width = `${thumbWidth}%`;
      thumb.style.transform = `translateX(${progress * maxOffset}px)`;
    };

    prevBtn.addEventListener('click', () => {
      const count = getVisibleCards().length;
      if (count <= 1) return;
      activeIndex = (activeIndex - 1 + count) % count;
      render();
    });

    nextBtn.addEventListener('click', () => {
      const count = getVisibleCards().length;
      if (count <= 1) return;
      activeIndex = (activeIndex + 1) % count;
      render();
    });

    allCards.forEach((card) => {
      card.addEventListener('click', () => {
        const cards = getVisibleCards();
        const idx = cards.indexOf(card);
        if (idx !== -1 && idx !== activeIndex) {
          activeIndex = idx;
          render();
        }
      });
    });

    let dragging = false;
    const seekByClientX = (clientX) => {
      const count = getVisibleCards().length;
      if (count <= 1) return;
      const rect = bar.getBoundingClientRect();
      const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      activeIndex = Math.round(pct * (count - 1));
      render();
    };

    bar.addEventListener('pointerdown', (e) => {
      dragging = true;
      bar.setPointerCapture(e.pointerId);
      seekByClientX(e.clientX);
    });

    bar.addEventListener('pointermove', (e) => {
      if (dragging) seekByClientX(e.clientX);
    });

    bar.addEventListener('pointerup', (e) => {
      dragging = false;
      if (bar.hasPointerCapture(e.pointerId)) {
        bar.releasePointerCapture(e.pointerId);
      }
    });

    window.addEventListener('resize', render);

    const bodyScope = slider.closest('.gallery-body');
    if (bodyScope) {
      bodyScope.querySelectorAll('.filter-radio').forEach((radio) => {
        radio.addEventListener('change', () => {
          activeIndex = 0;
          requestAnimationFrame(render);
        });
      });
    }

    render();
  });
})();
