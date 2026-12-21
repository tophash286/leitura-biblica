// A posição canónica (1–66) identifica o livro, independentemente do idioma.
const catalogo = [
 ['Génesis','Gén',50], ['Êxodo','Êx',40], ['Levítico','Le',27],
 ['Números','Núm',36], ['Deuteronómio','De',34], ['Josué','Jos',24],
 ['Juízes','Jz',21], ['Rute','Ru',4], ['1 Samuel','1Sa',31],
 ['2 Samuel','2Sa',24], ['1 Reis','1Rs',22], ['2 Reis','2Rs',25],
 ['1 Crónicas','1Cr',29], ['2 Crónicas','2Cr',36], ['Esdras','Esd',10],
 ['Neemias','Ne',13], ['Ester','Est',10], ['Jó','Jó',42],
 ['Salmos','Sal',150], ['Provérbios','Pr',31], ['Eclesiastes','Ec',12],
 ['Cântico de Salomão','Cân',8], ['Isaías','Is',66], ['Jeremias','Je',52],
 ['Lamentações','La',5], ['Ezequiel','Ez',48], ['Daniel','Da',12],
 ['Oseias','Os',14], ['Joel','Jl',3], ['Amós','Am',9],
 ['Obadias','Ob',1], ['Jonas','Jon',4], ['Miqueias','Miq',7],
 ['Naum','Na',3], ['Habacuque','Hab',3], ['Sofonias','Sof',3],
 ['Ageu','Ag',2], ['Zacarias','Za',14], ['Malaquias','Mal',4],
 ['Mateus','Mt',28], ['Marcos','Mr',16], ['Lucas','Lu',24],
 ['João','Jo',21], ['Atos','At',28], ['Romanos','Ro',16],
 ['1 Coríntios','1Co',16], ['2 Coríntios','2Co',13], ['Gálatas','Gál',6],
 ['Efésios','Ef',6], ['Filipenses','Fil',4], ['Colossenses','Col',4],
 ['1 Tessalonicenses','1Te',5], ['2 Tessalonicenses','2Te',3],
 ['1 Timóteo','1Ti',6], ['2 Timóteo','2Ti',4], ['Tito','Tit',3],
 ['Filémon','Flm',1], ['Hebreus','He',13], ['Tiago','Tg',5],
 ['1 Pedro','1Pe',5], ['2 Pedro','2Pe',3], ['1 João','1Jo',5],
 ['2 João','2Jo',1], ['3 João','3Jo',1], ['Judas','Ju',1], ['Apocalipse','Ap',22]
];
export const livros = Object.freeze(catalogo.map(([nome, sigla, capitulos], i) =>
  Object.freeze({id:i+1, nome, sigla, capitulos, grupo:i<39 ? 'hebraico' : 'grego'})
));
