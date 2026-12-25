const KEY = 'resume-v2';
const singles = ['name', 'role', 'email', 'phone', 'location', 'link', 'summary', 'template', 'font', 'accent'];

// The boxes each entry has, in order
const lists = {
  education: ['Degree', 'School or college', 'Years', 'Details'],
  skills: ['Category', 'Skills'],
  projects: ['Project name', 'Tech used', 'Date', 'What you did'],
  experience: ['Job title', 'Company', 'Dates', 'What you did']
};

function $(id) {
  return document.getElementById(id);
}

/* ---------- Form ---------- */
function addEntry(section, values = []) {
  const entry = document.createElement('div');
  entry.className = 'entry';

  lists[section].forEach((hint, i) => {
    // the 4th box is a big text area
    const box = document.createElement(i === 3 ? 'textarea' : 'input');
    box.placeholder = hint;
    box.value = values[i] || '';
    entry.appendChild(box);
  });

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove';
  remove.textContent = 'Remove';
  remove.addEventListener('click', () => {
    entry.remove();
    update();
  });
  entry.appendChild(remove);

  $(section).appendChild(entry);
}

// Read what is typed in a section, as an array of arrays
function getEntries(section) {
  const entries = $(section).querySelectorAll('.entry');
  return Array.from(entries).map((entry) => {
    const boxes = entry.querySelectorAll('input, textarea');
    return Array.from(boxes).map((box) => box.value);
  });
}

/* ---------- Preview ---------- */
function add(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.appendChild(element);
  return element;
}

function showSection(parent, section, title) {
  // skip entries where every box is empty
  const entries = getEntries(section).filter((values) => values.join('') !== '');
  if (entries.length === 0) return;

  add(parent, 'h3', title);
  entries.forEach((values) => {
    const item = add(parent, 'div', '', 'item');
    if (section === 'skills') {
      add(item, 'strong', values[0]);
      add(item, 'div', values[1]);
    } else {
      const top = add(item, 'div', '', 'item-head');
      add(top, 'strong', values[0]);
      add(top, 'span', values[2]);
      add(item, 'div', values[1]);
      add(item, 'div', values[3], 'text');
    }
  });
}

function render() {
  const resume = $('resume');
  resume.textContent = ''; // empty it, then draw again
  resume.className = $('template').value;
  resume.style.fontFamily = $('font').value;
  resume.style.setProperty('--accent', $('accent').value);

  const head = add(resume, 'div', '', 'head');
  add(head, 'h2', $('name').value || 'Your Name');
  add(head, 'div', $('role').value);
  const contact = add(head, 'div', '', 'contact');
  ['email', 'phone', 'location', 'link'].forEach((id) => add(contact, 'span', $(id).value));
  add(head, 'p', $('summary').value, 'text');

  const side = add(resume, 'div', '', 'side');
  showSection(side, 'education', 'Education');
  showSection(side, 'skills', 'Skills');

  const main = add(resume, 'div', '', 'main');
  showSection(main, 'experience', 'Experience');
  showSection(main, 'projects', 'Projects');
}

/* ---------- Save and load ---------- */
function save() {
  const data = {};
  singles.forEach((id) => (data[id] = $(id).value));
  Object.keys(lists).forEach((section) => (data[section] = getEntries(section)));
  localStorage.setItem(KEY, JSON.stringify(data));
}

function load() {
  const data = JSON.parse(localStorage.getItem(KEY));

  if (data) {
    singles.forEach((id) => ($(id).value = data[id]));
  }

  Object.keys(lists).forEach((section) => {
    const entries = data ? data[section] : [[]]; // first visit: one empty entry
    entries.forEach((values) => addEntry(section, values));
  });
}

function update() {
  render();
  save();
}

// Shrink the A4 page on small screens (210mm is about 794px)
function fitPage() {
  const space = $('resume').parentElement.clientWidth - 32;
  $('resume').style.zoom = Math.min(1, space / 794);
}

/* ---------- Events ---------- */
document.addEventListener('input', update);

document.querySelectorAll('[data-section]').forEach((button) => {
  button.addEventListener('click', () => {
    addEntry(button.dataset.section);
    update();
  });
});

$('download').addEventListener('click', () => window.print());

$('clear').addEventListener('click', () => {
  if (confirm('Delete everything you have typed?')) {
    localStorage.removeItem(KEY);
    location.reload();
  }
});

window.addEventListener('resize', fitPage);

load();
render();
fitPage();
