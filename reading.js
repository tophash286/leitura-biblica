import { books } from './books.js';

export const Status = Object.freeze({ INITIAL:0, IN_PROGRESS:1, COMPLETED:2 });

export function localDate(now = new Date()) {
  const pad = number => String(number).padStart(2, '0');
  return [now.getFullYear(), pad(now.getMonth()+1), pad(now.getDate())].join('-');
}

export function validateDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    throw new RangeError('Invalid date format');
  const parsed = new Date(date+'T00:00:00Z');
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0,10) !== date)
    throw new RangeError('Invalid date');
  return date;
}

export function createProgress(startedOn = localDate()) {
  return {
    version: 1, startedOn: validateDate(startedOn), lastExport: null,
    books: Object.fromEntries(books.map(book => [book.id,
      Array.from({length:book.chapters}, () => ({status:0, completedOn:null}))
    ]))
  };
}

function getChapters(progress, id) {
  if (!Number.isInteger(id) || id<1 || id>books.length)
    throw new RangeError('Invalid book');
  return progress.books[id];
}

// Chapter numbers start at one. Convert to an array index here.
export function updateChapter(progress, id, number, status, date = localDate()) {
  const chapters = getChapters(progress,id);
  if (!Number.isInteger(number) || number<1 || number>chapters.length)
    throw new RangeError('Invalid chapter');
  if (!Object.values(Status).includes(status)) throw new RangeError('Invalid status');
  const completedOn = status === Status.COMPLETED ? validateDate(date) : null;
  chapters[number-1] = {status, completedOn};
}

export function getBookStatus(progress, id) {
  const chapters = getChapters(progress,id);
  if (chapters.every(c => c.status === Status.COMPLETED)) return Status.COMPLETED;
  if (chapters.some(c => c.status !== Status.INITIAL)) return Status.IN_PROGRESS;
  return Status.INITIAL;
}

export function updateChapters(progress,id,numbers,status,date,preserve=false){
  const originals=getChapters(progress,id);
  const copy={books:{[id]:originals.slice()}};
  for(const n of numbers){
    if(preserve && status===2 && originals[n-1]?.status===2) continue;
    updateChapter(copy,id,n,status,date);
  }
  progress.books[id]=copy.books[id];
}

// History uses stable IDs so that the display language can change independently.
export function groupByDate(progress) {
  const days = new Map();
  for (const {id} of books) {
    progress.books[id].forEach(({completedOn}, index) => {
      if (!completedOn) return;
      if (!days.has(completedOn)) days.set(completedOn, []);
      days.get(completedOn).push({bookId: id, number: index + 1});
    });
  }
  return [...days].sort(([a],[b]) => b.localeCompare(a));
}
