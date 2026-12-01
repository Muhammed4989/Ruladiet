(() => {
  const picker = document.getElementById('picker');
  const answer = document.getElementById('answer');
  const theme = document.querySelector('meta[name="theme-color"]');
  const initialColor = theme.content;
  let activeChoice = null;

  function returnToChoices() {
    if (!activeChoice) return;
    answer.hidden = true;
    picker.hidden = false;
    theme.content = initialColor;
    activeChoice.focus({ preventScroll: true });
    activeChoice = null;
    if (document.fullscreenElement === answer) {
      document.exitFullscreen().catch(() => {});
    }
  }

  for (const button of picker.querySelectorAll('[data-vote]')) {
    button.addEventListener('click', () => {
      activeChoice = button;
      answer.dataset.vote = button.dataset.vote;
      answer.querySelector('.label').textContent = button.querySelector('.label').textContent;
      answer.querySelector('.mark').textContent = button.querySelector('.mark').textContent;
      picker.hidden = true;
      answer.hidden = false;
      theme.content = getComputedStyle(answer).backgroundColor;
      answer.focus({ preventScroll: true });
      // The fixed answer panel also fills the viewport on phones without fullscreen support.
      if (document.fullscreenEnabled && answer.requestFullscreen) {
        answer.requestFullscreen().catch(() => {});
      }
    });
  }

  answer.addEventListener('click', returnToChoices);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') returnToChoices();
  });
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) returnToChoices();
  });
})();
