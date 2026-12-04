const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function page(storage) {
  const elements = {};
  for (const id of ['form', 'question', 'answer', 'cards', 'message']) {
    elements[id] = { value: '', textContent: '', children: [], append(child) { this.children.push(child); }, addEventListener(_, fn) { this.submit = fn; }, reset() { elements.question.value = ''; elements.answer.value = ''; } };
  }
  const document = { getElementById: id => elements[id], createElement: () => ({ textContent: '', children: [], append(...children) { this.children.push(...children); } }) };
  vm.runInNewContext(fs.readFileSync('app.js', 'utf8'), { document, localStorage: storage });
  return elements;
}

function store(initial = null) {
  let value = initial;
  return { getItem: () => value, setItem: (_, next) => { value = next; } };
}

test('rejects whitespace-only question or answer', () => {
  const storage = store();
  const el = page(storage);
  el.question.value = '  '; el.answer.value = 'answer';
  el.form.submit({ preventDefault() {} });
  assert.equal(storage.getItem(), null);
  assert.ok(el.message.textContent);
});

test('saves and restores multiple cards as text', () => {
  const storage = store();
  const el = page(storage);
  el.question.value = '<img src=x>'; el.answer.value = 'Ответ';
  el.form.submit({ preventDefault() {} });
  const reopened = page(storage);
  assert.equal(reopened.cards.children[0].children[0].textContent, '<img src=x>');
  reopened.question.value = 'Вопрос 2'; reopened.answer.value = 'Ответ 2';
  reopened.form.submit({ preventDefault() {} });
  assert.equal(JSON.parse(storage.getItem()).length, 2);
});

test('reports storage failure without clearing input or adding a card', () => {
  const el = page({ getItem: () => null, setItem: () => { throw Error('full'); } });
  el.question.value = 'Вопрос'; el.answer.value = 'Ответ';
  el.form.submit({ preventDefault() {} });
  assert.equal(el.cards.children.length, 0);
  assert.equal(el.question.value, 'Вопрос');
  assert.ok(el.message.textContent);
});

test('does not overwrite invalid stored data', () => {
  const storage = store('[{}]');
  const el = page(storage);
  el.question.value = 'Вопрос'; el.answer.value = 'Ответ';
  el.form.submit({ preventDefault() {} });
  assert.equal(storage.getItem(), '[{}]');
  assert.ok(el.message.textContent);
});
