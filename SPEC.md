# Leitura bíblica · Especificação 1.0

Acompanhar a leitura dos 66 livros no iPhone. A aplicação regista o progresso sem incluir o texto bíblico.

## Funcionalidades
- RF01 — Abrir na Bíblia. As três telas principais compartilham um cabeçalho fixo com título azul centralizado. Na lista de livros, mostrar “Leitura bíblica” acima dos filtros. Dentro do livro, manter o nome e os controles de navegação. Barra inferior fixa com Bíblia, Histórico e Backup.
- RF02 — Grelha escura de seis colunas. Usar as siglas de pt-PT.js. Separar Escrituras Hebraico-Aramaicas e Escrituras Gregas Cristãs. Filtros superiores Todos, Em progresso e Concluídos. Começar em Todos. Usar desenho próprio, sem reproduzir a interface de referência.
- RF03 — Tocar num livro abre os capítulos numerados em seis colunas. Cinza significa não iniciado, laranja em progresso e verde concluído. Inclusive as caixas cinza são interativas. Identificar também os estados por texto acessível.
- RF04 — Um toque avança de cinza para laranja e de laranja para verde, registando a data local nesse segundo toque. No verde, confirmar antes de reiniciar e remover a data. Cancelar mantém a conclusão. No modo de seleção, Alterar abre o menu mesmo para um único capítulo. Mostrar a data como texto, com hoje por padrão ou a data existente numa conclusão individual. Abrir o seletor apenas ao tocar na data.
- RF05 — Toque prolongado inicia seleção múltipla. Toques adicionais alternam a seleção. Aplicar estado e, quando pertinente, data só à seleção. Cancelar descarta a operação.
- RF06 — Menu ⋯ do livro permite alterar o livro inteiro com confirmação. Ao concluir, escolher data e preservar por padrão datas anteriores ou substituí-las explicitamente. Em progresso e Reiniciar afetam todos os capítulos e removem as datas. Avisar antes de confirmar.
- RF07 — Histórico de conclusões agrupado por dia, mais recente primeiro, com edição da data. Exibir DD/MM/AAAA.
- RF08 — Guardar automaticamente no dispositivo. Exportar JSON manualmente para guardar em Arquivos/iCloud Drive. Registar a última exportação solicitada sem garantir sincronização. Após 30 dias desde a última exportação ou primeira utilização, lembrar ao abrir. Importação válida substitui tudo após confirmação. Validar versão, livros, quantidades, estados e datas antes de alterar dados. Confirmar separadamente a limpeza integral.

## Regras
1. Cada capítulo começa em 0 (não iniciado).
2. Com alguma atividade e pelo menos um capítulo por concluir, o livro fica em progresso.
3. Todos concluídos tornam o livro concluído, inclusive em livros de capítulo único.
4. Apenas o estado 2 (concluído) tem data. Estados 0 e 1 (em progresso) apagam a data.
5. Vários capítulos podem estar em progresso simultaneamente.
6. Manter um único registo por capítulo. O histórico deriva das datas atuais.
7. Calcular o estado do livro a partir dos capítulos, sem o guardar separadamente.

## Dados e arquitetura
HTML, CSS e JavaScript em módulos, sem dependências externas. GitHub Pages por HTTPS. Service Worker com cache versionado para uso offline após preparação. localStorage para dados, separado do cache da aplicação. Sem login, instalação obrigatória, sincronização automática, calendário, estatísticas ou percentagens.

books.js contém o catálogo em ordem canónica. reading.js contém as regras independentes do navegador. createProgress() cria o estado em memória. O formato persistido mantém os campos versao, inicio, ultimaExportacao e livros. As chaves são os números canónicos 1–66. Cada valor é um vetor de capítulos com estado e conclusao (AAAA-MM-DD ou null). O primeiro elemento representa o capítulo 1. Os identificadores permanecem estáveis ao mudar a apresentação.

storage.js valida e converte os dados. reading.js agrupa o histórico. offline.js acompanha a disponibilidade e sw.js mantém o cache. Não colocar dados pessoais ou cópias de segurança no repositório público.

## Versão do app
A última seção de Backup mostra a versão do módulo carregado, mesmo sem rede. Usar o mesmo número em index.html para app.js e style.css e no título do commit de versão (vX.Y - Resumo). O fluxo da main confere a versão antes de publicar. Commits de manutenção sem prefixo de versão mantêm o número anterior. O formato dos backups tem versão independente.

## Navegação e cores
Durante a sessão, a aba Bíblia retoma o livro e a rolagem anteriores ao sair para Histórico ou Backup. O link Livros retorna à lista com a posição e o filtro preservados. Azul indica navegação, seleção e ações. Verde e laranja indicam estados na Bíblia. No Histórico, cada conclusão usa uma caixa neutra com marca azul.

O padrão de cores, tipografia, componentes e interação está em [DESIGN.md](DESIGN.md).

## Uso offline
Após a primeira abertura online em HTTPS, o navegador guarda apenas os arquivos da aplicação no escopo do projeto. Backup mostra “Disponível offline” junto à versão quando todos estão no cache. O app não precisa ser adicionado à tela inicial. Manter a versão de sw.js em sincronia com a de index.html em cada entrega.

O progresso continua no localStorage. Limpar dados do site ou perder o armazenamento pode remover tanto os arquivos quanto o progresso. Guardar cópias externas regularmente. A transferência para o iCloud depende do dispositivo e da conexão. Uma atualização completa aguarda o fechamento das abas anteriores antes de remover o cache antigo.
