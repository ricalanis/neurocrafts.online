(() => {
  const map = document.querySelector('.mapa');
  if (!map) return;
  const controls = map.querySelector('.mapa-controls');
  const [down, up] = controls.querySelectorAll('button');
  const caption = map.querySelector('figcaption');
  const levels = Array.from(map.querySelectorAll('thead th'), (th) => th.textContent);
  const examples = {
    quoting: [
      'You track exact quote turnaround times and where deals stall.',
      'The agent drafts the quote from governed pricing rules; your team reviews before sending.',
      'Standard quotes go out automatically under policy rules while exceptions route to humans.'
    ],
    proposing: [
      'You know proposal win rates and the exact reasons deals are lost.',
      'The agent drafts proposals from structured past work; you review and tailor them.',
      'The agent runs scheduled proposal follow-ups on agreed milestones.'
    ],
    documenting: [
      'You see in seconds which fields or files are missing on any active record.',
      'The agent extracts structured data from documents; your team confirms before commit.',
      'The system flags anomalies and halts downstream execution until a human resolves them.'
    ]
  };

  function select(input) {
    if (!input) return;
    const row = input.closest('tr');
    const level = input.closest('td').cellIndex - 1;
    const task = row.querySelector('th').textContent;
    input.checked = true;
    caption.querySelector('strong').textContent = task + ' at ' + levels[level] + '.';
    caption.lastChild.textContent = ' ' + examples[input.name][level];
    controls.dataset.task = input.name;
    down.disabled = level === 0;
    up.disabled = level === levels.length - 1;
  }

  map.querySelectorAll('input').forEach((input) => {
    input.addEventListener('click', () => select(input));
    input.addEventListener('change', () => select(input));
  });

  for (const button of [down, up]) {
    button.addEventListener('click', () => {
      const row = Array.from(map.querySelectorAll('input[name="' + controls.dataset.task + '"]'));
      const level = row.findIndex((input) => input.checked);
      select(row[level + Number(button.dataset.step)]);
      if (button.disabled) (button === down ? up : down).focus();
    });
  }

  select(map.querySelector('input[name="proposing"]:checked'));
  controls.hidden = false;
})();
