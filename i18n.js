import {books as catalog} from './books.js';
import * as portuguese from './pt-PT.js';

// One language module supplies the labels, messages and date conventions.
export function createTranslator({locale, messages, bookLabels}) {
  const dates = new Intl.DateTimeFormat(locale, {
    day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC'
  });
  const books = catalog.map(book => {
    const [name, abbreviation] = bookLabels[book.id] ?? [];
    if (!name || !abbreviation) throw Error('Missing book label '+book.id);
    return {...book, name, abbreviation};
  });

  function t(key, values = {}) {
    const template = messages[key];
    if (typeof template !== 'string') throw Error('Missing translation: '+key);
    return template.replace(/\{(\w+)\}/g, (_, field) => {
      if (!Object.hasOwn(values, field)) throw Error('Missing value: '+field);
      return values[field];
    });
  }

  function localizePage(page) {
    if (!page.documentElement) return;
    page.documentElement.lang = locale;
    page.querySelector('[data-menu]').setAttribute('aria-label', t('menu'));
    for (const label of page.querySelectorAll('[data-message]')) {
      label.textContent = t(label.dataset.message);
    }
  }

  return {books, t, localizePage, formatDate: day => dates.format(new Date(day+'T00:00:00Z'))};
}

export const {books, t, localizePage, formatDate} = createTranslator(portuguese);
