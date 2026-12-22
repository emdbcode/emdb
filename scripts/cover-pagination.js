(() => {
  window.setupCoverPagination = (cover, pagination, covers, onShow) => {
    const image = cover.querySelector('img');
    let currentIndex = 0;
    const dotCount = Math.min(covers.length, 3);
    const buttons = Array.from({ length: dotCount }, (_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = '•';
      button.setAttribute('aria-label', dotCount === 3 && index === 1
        ? 'Show a middle cover'
        : index === 0 ? 'Show first cover' : 'Show last cover');
      pagination.appendChild(button);
      return button;
    });
    const flashIndicator = dotCount === 3 ? window.setupBeatlesCoverIndicator(buttons) : null;
    const showCover = (index) => {
      const previousIndex = currentIndex;
      currentIndex = index;
      if (onShow) {
        onShow(index);
      } else {
        image.src = covers[index].src;
        image.alt = covers[index].alt;
      }
      const selectedDot = index === 0 ? 0 : index === covers.length - 1 ? dotCount - 1 : 1;
      buttons.forEach((button, buttonIndex) => {
        button.setAttribute('aria-pressed', String(buttonIndex === selectedDot));
      });
      if (flashIndicator) flashIndicator(previousIndex, currentIndex, covers.length - 1);
    };

    cover.addEventListener('click', () => {
      showCover((currentIndex + 1) % covers.length);
    });
    window.setupBeatlesCoverSwipe(cover, (direction) => {
      showCover((currentIndex + direction + covers.length) % covers.length);
    });
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => {
        showCover(index === 0 ? 0 : index === dotCount - 1 ? covers.length - 1 : 1);
      });
    });
    showCover(0);
  };

  window.setupExistingCoverPagination = (cover, covers, nextCover) => {
    const pagination = document.createElement('div');
    pagination.className = 'emdb-cover-pagination';
    pagination.setAttribute('role', 'group');
    pagination.setAttribute('aria-label', 'Cover selection');

    if (cover.parentElement.classList.contains('album-container')) {
      const column = document.createElement('div');
      column.className = 'emdb-cover-column';
      cover.before(column);
      column.append(cover, pagination);
    } else {
      cover.after(pagination);
    }

    let displayedIndex = 0;
    window.setupCoverPagination(cover, pagination, covers, (index) => {
      const steps = (index - displayedIndex + covers.length) % covers.length;
      for (let i = 0; i < steps; i++) nextCover();
      displayedIndex = index;
    });
  };
})();
