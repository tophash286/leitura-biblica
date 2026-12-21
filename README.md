# Leitura Bíblica

Aplicação web para acompanhar a leitura dos 66 livros e 1.189 capítulos da Bíblia. Registre onde parou, consulte as datas de conclusão e continue usando o aplicativo mesmo sem internet.

**[Acessar a aplicação](https://tophash286.github.io/leitura-biblica/)**

## Como usar

Na aba **Bíblia**, escolha um livro. Cada toque em um capítulo avança o estado da leitura.

- **Cinza** indica que a leitura ainda não começou.
- **Laranja** indica que a leitura está em andamento.
- **Verde** indica que a leitura foi concluída. A aplicação registra a data de hoje automaticamente.

Ao tocar em um capítulo verde, você pode confirmar se deseja reiniciar a leitura. A confirmação também apaga a data de conclusão.

O livro fica laranja assim que você inicia ou conclui algum capítulo. Quando todos os capítulos estão concluídos, o livro fica verde.

## Funcionalidades

- **Filtros** — exiba todos os livros, apenas os que estão em andamento ou os concluídos.
- **Seleção múltipla** — mantenha um capítulo pressionado ou toque em **Selecionar**. Escolha um ou mais capítulos e toque em **Alterar** para mudar o estado ou a data de conclusão.
- **Livro inteiro** — use o menu **⋯** dentro de um livro para atualizar todos os capítulos de uma vez.
- **Histórico** — consulte as conclusões por dia, da mais recente para a mais antiga. Toque em um capítulo para editar a data.
- **Backup** — exporte e importe o progresso em um arquivo JSON.

## Uso offline

Abra a aplicação com acesso à internet e aguarde até aparecer **Disponível offline** na aba **Backup**, junto à versão do aplicativo. Depois, abra o mesmo endereço no mesmo navegador, mesmo sem conexão. Não é preciso instalar o aplicativo na tela inicial.

## Privacidade e armazenamento

A aplicação salva o progresso automaticamente no navegador do dispositivo. Não exige cadastro ou login. Os registros não são sincronizados automaticamente entre dispositivos.

Antes de trocar de aparelho ou limpar os dados do navegador, salve uma cópia do progresso.

1. Abra **Backup** e toque em **Exportar**.
2. No iPhone, escolha **Salvar em Arquivos** e selecione o iCloud Drive.
3. Confira se o arquivo foi salvo.

Após 30 dias da primeira utilização ou da última solicitação de exportação, a aplicação exibe um lembrete ao abrir a página.

**Ao confirmar a importação de um backup**, todo o progresso atual é substituído pelo conteúdo do arquivo.

## Tecnologias

- HTML5, CSS3 e JavaScript com módulos ES.
- `localStorage` para armazenar o progresso.
- Service Worker e Cache API para acesso offline.
- GitHub Actions para testes e publicação no GitHub Pages.

## Arquitetura

O projeto usa uma arquitetura modular. O catálogo de livros, as regras de leitura, o armazenamento e os textos da interface ficam em módulos separados para facilitar a manutenção e a tradução.

O desenvolvimento é orientado por especificações, com controle de versões e testes automatizados antes da publicação.

## Documentação

- [Especificações funcionais](SPEC.md)
- [Arquitetura do sistema](ARCHITECTURE.md)
- [Padrões de interface](DESIGN.md)
- [Planejamento do desenvolvimento](TASKS.md)
- [Critérios de aceitação](ACCEPTANCE.md)
