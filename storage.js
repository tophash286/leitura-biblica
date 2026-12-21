import {books} from './books.js';
import {validateDate, localDate} from './reading.js';

// These identifiers belong to the v1 file format, not to the interface.
const storageKey = 'leitura-biblica.progresso.v1';
export const readSaved = () => window.localStorage.getItem(storageKey);
export const writeSaved = text => window.localStorage.setItem(storageKey, text);

export function serializeProgress(progress) {
  const records = {};
  for (const {id} of books) {
    records[id] = progress.books[id].map(({status, completedOn}) =>
      ({estado: status, conclusao: completedOn}));
  }
  return JSON.stringify({
    versao: progress.version,
    inicio: progress.startedOn,
    ultimaExportacao: progress.lastExport,
    livros: records
  });
}

function ensure(condition) {
  if (!condition) throw Error('Invalid backup');
}

export function parseBackup(text) {
  const data = JSON.parse(text);
  ensure(data?.versao === 1 && Object.keys(data).length === 4);
  validateDate(data.inicio);
  if (data.ultimaExportacao !== null) validateDate(data.ultimaExportacao);
  const records = data.livros;
  ensure(records && !Array.isArray(records) && Object.keys(records).length === books.length);
  const restored = {};
  for (const {id, chapters} of books) {
    const entries = records[id];
    ensure(Array.isArray(entries) && entries.length === chapters);
    restored[id] = entries.map(entry => {
      ensure(entry && Object.keys(entry).length === 2 && [0,1,2].includes(entry.estado));
      if (entry.estado === 2) validateDate(entry.conclusao);
      else ensure(entry.conclusao === null);
      return {status: entry.estado, completedOn: entry.conclusao};
    });
  }
  return {version: 1, startedOn: data.inicio, lastExport: data.ultimaExportacao, books: restored};
}

export function isBackupDue(progress, today = localDate()) {
  const last = progress.lastExport || progress.startedOn;
  return Date.parse(today) - Date.parse(last) >= 30 * 86400000;
}
