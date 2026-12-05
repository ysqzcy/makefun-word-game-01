// Word Bridge: keyboard and mouse input. Typing goes to the word box; Enter plays the
// word, Escape clears it, H asks for a hint. Buttons do the same for mouse players.
export function createInput(box, onSubmit, onHint) {
  box.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      onSubmit();
    } else if (event.key === 'Escape') {
      box.value = '';
    } else if (event.key === 'h' || event.key === 'H') {
      if (event.ctrlKey || event.metaKey) return;
      onHint();
    }
  });
  box.addEventListener('input', () => {
    box.value = box.value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 6);
  });
  return {
    read() {
      return box.value.trim();
    },
    clear() {
      box.value = '';
    },
    focus() {
      box.focus();
    },
  };
}
