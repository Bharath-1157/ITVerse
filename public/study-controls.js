for (const quiz of document.querySelectorAll('[data-study-quiz]')) {
  const panel = quiz.querySelector('[data-quiz-progress]');
  if (!panel) continue;
  const questions = [...quiz.querySelectorAll('[data-study-question]')];
  const progress = panel.querySelector('progress');
  const count = panel.querySelector('[data-quiz-count]');
  function update() {
    const answered = questions.filter(question => question.querySelector('input:checked')).length;
    progress.value = answered;
    count.textContent = answered + ' of ' + questions.length + ' answered';
  }
  quiz.addEventListener('change', update);
  panel.hidden = false;
  update();
}

const prompts = document.querySelector('[data-mentor-prompts]');
if (prompts) {
  const input = document.querySelector('#mentor-question');
  prompts.hidden = false;
  for (const prompt of prompts.querySelectorAll('[data-mentor-prompt]')) {
    prompt.addEventListener('click', () => {
      const text = prompt.textContent.trim() + ': ';
      input.value = (text + input.value.trimStart()).slice(0, input.maxLength);
      input.focus();
    });
  }
}
