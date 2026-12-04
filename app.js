const form = document.getElementById('form');
const question = document.getElementById('question');
const answer = document.getElementById('answer');
const list = document.getElementById('cards');
const message = document.getElementById('message');
let cards;

function showCard(card) {
  const item = document.createElement('li');
  const title = document.createElement('strong');
  const text = document.createElement('p');
  title.textContent = card.question;
  text.textContent = card.answer;
  item.append(title, text);
  list.append(item);
}

try {
  cards = JSON.parse(localStorage.getItem('flashcards') || '[]');
  if (!Array.isArray(cards) || !cards.every(card => card && typeof card.question === 'string' && typeof card.answer === 'string')) throw new Error('Invalid data');
  cards.forEach(showCard);
} catch {
  cards = undefined;
  message.textContent = 'Не удалось прочитать сохранённые карточки. Проверьте доступ к хранилищу браузера.';
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const card = { question: question.value.trim(), answer: answer.value.trim() };
  if (!card.question || !card.answer) {
    message.textContent = 'Заполните вопрос и ответ.';
    return;
  }
  if (!cards) {
    message.textContent = 'Не удалось сохранить карточку: хранилище недоступно.';
    return;
  }
  try {
    localStorage.setItem('flashcards', JSON.stringify([...cards, card]));
  } catch {
    message.textContent = 'Не удалось сохранить карточку. Проверьте доступ к хранилищу браузера.';
    return;
  }
  cards.push(card);
  showCard(card);
  form.reset();
  message.textContent = 'Карточка добавлена.';
});
