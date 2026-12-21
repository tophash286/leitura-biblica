import { livros } from './livros.js';

export const Estado = Object.freeze({ INICIAL:0, EM_PROGRESSO:1, CONCLUIDO:2 });

export function dataLocal(agora = new Date()) {
  const dois = numero => String(numero).padStart(2, '0');
  return [agora.getFullYear(), dois(agora.getMonth()+1), dois(agora.getDate())].join('-');
}

export function validarData(dia) {
  if (typeof dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dia))
    throw new RangeError('Data inválida');
  const data = new Date(dia+'T00:00:00Z');
  if (Number.isNaN(data.getTime()) || data.toISOString().slice(0,10) !== dia)
    throw new RangeError('Data inexistente');
  return dia;
}

export function criarProgresso(inicio = dataLocal()) {
  return {
    versao: 1, inicio: validarData(inicio), ultimaExportacao: null,
    livros: Object.fromEntries(livros.map(livro => [livro.id,
      Array.from({length:livro.capitulos}, () => ({estado:0, conclusao:null}))
    ]))
  };
}

function obterLivro(dados, id) {
  if (!Number.isInteger(id) || id<1 || id>livros.length)
    throw new RangeError('Livro inválido');
  return dados.livros[id];
}

// A interface conta de 1 em diante. Só aqui convertemos para índice de vetor.
export function alterarCapitulo(dados, id, numero, estado, dia = dataLocal()) {
  const capitulos = obterLivro(dados,id);
  if (!Number.isInteger(numero) || numero<1 || numero>capitulos.length)
    throw new RangeError('Capítulo inválido');
  if (!Object.values(Estado).includes(estado)) throw new RangeError('Estado inválido');
  const conclusao = estado === Estado.CONCLUIDO ? validarData(dia) : null;
  capitulos[numero-1] = {estado, conclusao};
}

export function estadoLivro(dados, id) {
  const capitulos = obterLivro(dados,id);
  if (capitulos.every(c => c.estado === Estado.CONCLUIDO)) return Estado.CONCLUIDO;
  if (capitulos.some(c => c.estado !== Estado.INICIAL)) return Estado.EM_PROGRESSO;
  return Estado.INICIAL;
}

export function alterarGrupo(dados,id,numeros,estado,dia,preservar=false){
  const originais=obterLivro(dados,id);
  const copia={livros:{[id]:originais.slice()}};
  for(const n of numeros){
    if(preservar && estado===2 && originais[n-1]?.estado===2) continue;
    alterarCapitulo(copia,id,n,estado,dia);
  }
  dados.livros[id]=copia.livros[id];
}
