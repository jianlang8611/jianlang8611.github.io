(() => {
  const popup = document.getElementById('paper-popup');
  const citations = JSON.parse(document.getElementById('paper-citations').textContent);
  const panel = popup.querySelector('.bib-panel');
  const copy = popup.querySelector('.bib-copy');
  const code = panel.querySelector('pre');
  const figure = popup.querySelector('.figure-preview');
  const enlarged = figure.querySelector('img');
  let anchor;

  // Absolute coordinates keep the preview with its paper as the reader scrolls.
  function position() {
    if (!popup.matches(':popover-open')) return;
    const rect = anchor.getBoundingClientRect();
    const isBib = anchor.classList.contains('paper-bib');
    const { offsetWidth: width, offsetHeight: height } = popup;
    const x = rect.left + (rect.width - width) / 2;
    const y = isBib
      ? (rect.bottom + height + 8 <= innerHeight ? rect.bottom + 6 : rect.top - height - 6)
      : rect.top + (rect.height - height) / 2;
    popup.style.left = scrollX + Math.max(8, Math.min(x, innerWidth - width - 8)) + 'px';
    popup.style.top = scrollY + Math.max(8, Math.min(y, innerHeight - height - 8)) + 'px';
  }

  function connect(button, prepare) {
    button.popoverTargetElement = popup;
    button.addEventListener('click', () => {
      anchor = button;
      prepare();
      requestAnimationFrame(position);
    });
  }

  document.querySelectorAll('.paper-bib').forEach(bib => {
    const paper = bib.closest('.paper-box');
    const image = paper.querySelector('.paper-box-image img');
    const title = paper.querySelector('.paper-box-text a').textContent;
    bib.setAttribute('aria-label', 'BibTeX for ' + title);
    connect(bib, () => {
      popup.setAttribute('aria-label', 'BibTeX');
      panel.hidden = false;
      figure.hidden = true;
      code.textContent = citations[bib.dataset.bib];
      code.scrollTop = 0;
      copy.textContent = 'Copy';
    });

    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'figure-zoom';
    zoom.setAttribute('aria-label', 'Enlarge figure for ' + title);
    image.replaceWith(zoom);
    zoom.append(image);
    connect(zoom, () => {
      popup.setAttribute('aria-label', title);
      panel.hidden = true;
      figure.hidden = false;
      enlarged.src = image.currentSrc || image.src;
      enlarged.alt = image.alt === 'sym' ? title : image.alt;
    });
  });

  enlarged.addEventListener('load', position);
  window.addEventListener('resize', position);
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = 'Copied!';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = document.execCommand('copy') ? 'Copied!' : 'Select & copy';
    }
  });
})();
