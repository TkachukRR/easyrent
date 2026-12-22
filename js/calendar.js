// Date range picker: the first click sets the start, the second one the end.
import { daysFromToday, formatDay } from './format.js';

const WEEKDAYS = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Nie'];
const monthTitle = new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric' });

export function createCalendar(root, onChange) {
  let firstDay = daysFromToday(0);
  let month;
  let from = null;
  let to = null;

  root.classList.add('calendar');
  root.innerHTML = `
    <div class="calendar__header">
      <button type="button" class="calendar__nav" data-step="-1" aria-label="Poprzedni miesiąc">‹</button>
      <p class="calendar__title" aria-live="polite"></p>
      <button type="button" class="calendar__nav" data-step="1" aria-label="Następny miesiąc">›</button>
    </div>
    <div class="calendar__weekdays" aria-hidden="true">${WEEKDAYS.map((day) => `<span>${day}</span>`).join('')}</div>
    <div class="calendar__days"></div>`;

  const title = root.querySelector('.calendar__title');
  const days = root.querySelector('.calendar__days');
  const [previous] = root.querySelectorAll('.calendar__nav');

  function render() {
    title.textContent = monthTitle.format(month);
    previous.disabled = month <= firstDay;

    const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    days.replaceChildren(
      ...Array.from({ length }, (_, index) => {
        const date = new Date(month.getFullYear(), month.getMonth(), index + 1);
        const button = document.createElement('button');
        const isStart = +date === +from;
        const isEnd = +date === +to;
        button.type = 'button';
        button.className = 'calendar__day';
        button.textContent = index + 1;
        button.setAttribute('aria-label', formatDay(date));
        button.setAttribute('aria-pressed', isStart || isEnd);
        button.disabled = date < firstDay;
        button.classList.toggle('calendar__day--between', Boolean(to) && date > from && date < to);
        // Monday is the first column.
        if (index === 0) button.style.gridColumnStart = ((date.getDay() + 6) % 7) + 1;
        button.addEventListener('click', () => select(date, index));
        return button;
      }),
    );
  }

  function select(date, index) {
    if (!from || to || date < from) {
      from = date;
      to = null;
    } else {
      to = date;
    }
    render();
    days.children[index].focus();
    onChange({ from, to });
  }

  root.querySelectorAll('.calendar__nav').forEach((button) =>
    button.addEventListener('click', () => {
      month = new Date(month.getFullYear(), month.getMonth() + Number(button.dataset.step), 1);
      render();
    }),
  );

  // Clears the range; days before `start` cannot be picked.
  function reset(start) {
    firstDay = start;
    month = new Date(start.getFullYear(), start.getMonth(), 1);
    from = to = null;
    render();
    onChange({ from, to });
  }

  return { reset };
}
