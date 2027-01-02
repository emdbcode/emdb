(function setupSongPersonnel(){
  if (!location.pathname.startsWith('/songs/') || document.getElementById('personnelContent')) return;

  const album = document.querySelector('.album-container');
  const releaseInfo = album && album.querySelector('.release-info');
  const credits = document.getElementById('creditsContent');
  const block = document.getElementById('creditsBlock');
  if (!album || !releaseInfo || !credits || !block) {
    console.error('Unable to set up song personnel card');
    return;
  }

  const mobile = window.matchMedia('(max-width: 767px)');
  const card = document.createElement('div');
  card.className = 'song-meta-section emdb-personnel-card';
  const preview = document.createElement('div');
  preview.id = 'personnelContent';
  preview.className = 'personnel-preview';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'personnel-toggle';
  button.setAttribute('aria-controls', preview.id);
  button.hidden = true;
  const originalTabIndexes = new WeakMap();
  let releaseStart = null;
  let expanded = false;
  let frame = 0;

  function syncPreview() {
    frame = 0;
    if (!mobile.matches || !preview.isConnected) return;
    const height = parseFloat(getComputedStyle(preview).fontSize) * 11;
    const expandable = preview.scrollHeight > height + 1;
    const collapsed = expandable && !expanded;
    preview.classList.toggle('is-expandable', expandable);
    preview.classList.toggle('is-collapsed', collapsed);
    button.hidden = !expandable;
    button.setAttribute('aria-expanded', String(expandable && expanded));
    button.setAttribute('aria-label', expanded ? 'Collapse personnel credits' : 'Expand personnel credits');
    const bottom = preview.getBoundingClientRect().bottom;
    preview.querySelectorAll('a, button, [tabindex]').forEach(element => {
      if (collapsed && element.getBoundingClientRect().bottom > bottom) {
        if (!originalTabIndexes.has(element)) originalTabIndexes.set(element, element.getAttribute('tabindex'));
        element.setAttribute('tabindex', '-1');
      } else if (originalTabIndexes.has(element)) {
        const original = originalTabIndexes.get(element);
        if (original === null) element.removeAttribute('tabindex');
        else element.setAttribute('tabindex', original);
        originalTabIndexes.delete(element);
      }
    });
  }

  function schedulePreview() {
    if (!frame) frame = requestAnimationFrame(syncPreview);
  }

  function toggle() {
    expanded = !expanded;
    syncPreview();
  }

  button.addEventListener('click', toggle);
  preview.addEventListener('click', event => {
    if (!preview.classList.contains('is-expandable') ||
        event.target.closest('a, button, input, select, textarea, [role="button"], [contenteditable="true"]') ||
        window.getSelection().toString()) return;
    toggle();
  });
  new MutationObserver(schedulePreview).observe(preview, {childList: true, subtree: true});
  if (window.ResizeObserver) new ResizeObserver(schedulePreview).observe(preview);

  function placeCard() {
    if (mobile.matches) {
      if (!preview.isConnected) {
        releaseStart = Array.from(credits.children).find(element =>
          element.classList.contains('released-row') &&
          element.querySelector('strong')?.textContent.trim().toLowerCase() === 'released'
        ) || credits.querySelector(':scope > .meta-inline');
        while (credits.firstChild && credits.firstChild !== releaseStart) preview.appendChild(credits.firstChild);
        credits.insertBefore(preview, releaseStart);
        credits.insertBefore(button, releaseStart);
        if (releaseStart) releaseStart.classList.add('emdb-release-start');
      }
      if (!block.contains(credits)) block.appendChild(credits);
      if (block.parentElement !== card) card.appendChild(block);
      if (card.previousElementSibling !== album) album.after(card);
      album.querySelectorAll('.song-meta-section').forEach(wrapper => {
        if (!wrapper.children.length) wrapper.remove();
      });
      album.querySelectorAll('.mobile-divider').forEach(divider => divider.remove());
      schedulePreview();
    } else if (preview.isConnected) {
      preview.querySelectorAll('a, button, [tabindex]').forEach(element => {
        if (!originalTabIndexes.has(element)) return;
        const original = originalTabIndexes.get(element);
        if (original === null) element.removeAttribute('tabindex');
        else element.setAttribute('tabindex', original);
        originalTabIndexes.delete(element);
      });
      while (preview.firstChild) credits.insertBefore(preview.firstChild, preview);
      preview.remove();
      button.remove();
      if (releaseStart) releaseStart.classList.remove('emdb-release-start');
      if (!block.contains(credits)) block.appendChild(credits);
      if (block.parentElement !== releaseInfo) releaseInfo.appendChild(block);
      card.remove();
    }
  }

  // Existing page-specific resize handlers can move the credits back into the header.
  new MutationObserver(() => { if (mobile.matches) placeCard(); })
    .observe(album, {childList: true, subtree: true});
  window.addEventListener('resize', placeCard);
  placeCard();
})();

(function setupSectionMenu(){
  if (location.pathname.startsWith('/songs/')) {
    const trivia = Array.from(document.querySelectorAll('.song-extra h3, .song-trivia h3'))
      .find(heading => heading.textContent.trim().toLowerCase() === 'trivia');
    if (trivia || document.querySelector('.song-extra .fancy-quote')) {
      document.body.setAttribute('data-emdb-song-preview', '');
      document.body.setAttribute('data-scroll-collapsed-sections', '');
      document.body.setAttribute('data-mobile-facts-toggle', '');

      const stylesheet = document.createElement('link');
      stylesheet.rel = 'stylesheet';
      stylesheet.href = '/beatles-project/songs/quote-preview.css?v=emdb-trivia-title-arrow';
      stylesheet.addEventListener('load', () => {
        const script = document.createElement('script');
        script.src = '/beatles-project/songs/quote-preview.js?v=emdb-trivia-title-arrow';
        script.addEventListener('error', () => console.error('Unable to load song previews'));
        document.head.appendChild(script);
      });
      stylesheet.addEventListener('error', () => console.error('Unable to load song preview styles'));
      document.head.appendChild(stylesheet);
    }
  }

  const menu = document.getElementById('sectionMenu');
  const closeButton = menu.querySelector('.section-menu-close');
  const mobile = window.matchMedia('(max-width: 767px)');
  let touchStart = null;
  let previousFocus = null;

  if (menu.hasAttribute('data-track-menu')) {
    const links = menu.querySelector('.menu-links');
    const filters = Array.from(document.querySelectorAll('button.filter-btn[data-filter]'));
    const allFilter = filters.find((filter) => filter.dataset.filter === 'all');
    const tracks = Array.from(document.querySelectorAll('main .track-card')).map((card, index) => {
      const title = card.querySelector('.track-title, .album-title');
      title.id = `section-song-${index + 1}`;
      return { card, title: title.textContent.trim(), id: title.id };
    });
    tracks.sort((a, b) => a.title.localeCompare(b.title, 'en', {
      sensitivity: 'base',
      numeric: true,
      ignorePunctuation: true
    })).forEach((track) => {
      const link = document.createElement('a');
      link.href = `#${track.id}`;
      link.textContent = track.title;
      link.addEventListener('click', (event) => {
        if (track.card.getClientRects().length) return;
        const candidates = allFilter ? [allFilter, ...filters.filter((filter) => filter !== allFilter)] : filters;
        for (const filter of candidates) {
          filter.click();
          if (track.card.getClientRects().length) return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
        console.error('Unable to show collection item:', track.title);
      });
      links.appendChild(link);
    });
  }

  function openMenu(){
    if (!mobile.matches || menu.classList.contains('open')) return;
    previousFocus = document.activeElement;
    menu.inert = false;
    menu.setAttribute('aria-hidden', 'false');
    menu.classList.add('open');
    closeButton.classList.add('initial-focus');
    closeButton.focus({preventScroll:true});
  }

  function closeMenu(restoreFocus = true){
    if (!menu.classList.contains('open')) return;
    if (restoreFocus && previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus({preventScroll:true});
    else if (menu.contains(document.activeElement)) document.activeElement.blur();
    menu.classList.remove('open');
    menu.inert = true;
    menu.setAttribute('aria-hidden', 'true');
    previousFocus = null;
  }

  closeButton.addEventListener('click', () => closeMenu());
  closeButton.addEventListener('blur', () => closeButton.classList.remove('initial-focus'));
  document.addEventListener('click', event => {
    if (menu.classList.contains('open') && !menu.contains(event.target)) closeMenu();
  });
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', (event) => {
      const target = document.getElementById(link.hash.slice(1));
      closeMenu(false);
      if (target) {
        if (menu.hasAttribute('data-track-menu') && event.button === 0 &&
            !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          event.preventDefault();
          history.replaceState(history.state, '', link.hash);
          target.scrollIntoView({block: 'start'});
        }
        target.setAttribute('tabindex', '-1');
        target.focus({preventScroll:true});
      }
    });
  });
  document.addEventListener('keydown', event => {
    if (!menu.classList.contains('open')) return;
    if (event.key === 'Tab') closeButton.classList.remove('initial-focus');
    if (event.key === 'Escape') {
      closeMenu();
    } else if (event.key === 'Tab') {
      const items = menu.querySelectorAll('a[href], button');
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  document.addEventListener('touchstart', event => {
    if (!mobile.matches || event.touches.length !== 1) {
      touchStart = null;
      return;
    }
    const touch = event.touches[0];
    touchStart = {x:touch.clientX, y:touch.clientY, edge:touch.clientX >= window.innerWidth - 24};
  }, {passive:true});
  document.addEventListener('touchend', event => {
    if (!touchStart || event.changedTouches.length !== 1) {
      touchStart = null;
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (!menu.classList.contains('open') && touchStart.edge && dx < 0) openMenu();
      else if (menu.classList.contains('open') && dx > 0) closeMenu();
    }
    touchStart = null;
  }, {passive:true});
  document.addEventListener('touchcancel', () => { touchStart = null; }, {passive:true});
  window.addEventListener('resize', () => { if (!mobile.matches) closeMenu(false); });
})();
