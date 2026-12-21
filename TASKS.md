# Plano de implementação · 1.0

Ler SPEC.md e ACCEPTANCE.md antes de iniciar. Concluir uma etapa por vez e registar testes e pendências.


## Etapa 1 — Dados

- [x] T01 — Catálogo canónico
- [x] T02 — Siglas e quantidades de capítulos
- [x] T03 — Estrutura de estados e datas
- [x] T04 — Cálculo do estado dos livros

## Etapa 2 — Interface

- [x] T05 — Estrutura HTML
- [x] T06 — Tema escuro
- [x] T07 — Grelha responsiva de seis colunas
- [x] T08 — Barras de navegação
- [x] T09 — Navegação livros e capítulos

## Etapa 3 — Interatividade

- [x] T10 — Alteração individual na interface
- [x] T11 — Seletor de datas
- [x] T12 — Seleção múltipla
- [x] T13 — Ações de livro inteiro
- [x] T14 — Filtros

## Etapa 4 — Persistência

- [x] T15 — Gravação automática
- [x] T16 — Recuperação ao abrir
- [x] T17 — Histórico
- [x] T18 — Exportação e importação JSON
- [x] T19 — Validação integral do backup
- [x] T20 — Lembrete e exclusão integral

## Etapa 5 — Offline

- [x] T21 — Service Worker
- [x] T22 — Versões de cache
- [x] T23 — Teste sem rede

## Etapa 6 — Validação e publicação

- [ ] T24 — Executar CA01–15
- [ ] T25 — Testar no Safari do iPhone
- [ ] T26 — Corrigir e repetir testes
- [ ] T27 — Publicar no GitHub Pages

Etapa 1 validada com node --test (5 testes aprovados).

Etapa 2 implementada. Seis testes em Node, incluindo navegação simulada. Validação visual em Safari pendente. Filtros e capítulos ainda sem ações. Histórico e Backup mostram apenas os painéis iniciais. Próxima etapa: T10–T14.

Revisão 2.1: grade compacta, abas superiores fixas, siglas à esquerda, fundo escuro e seleção lilás. Ações dos filtros previstas em T14.

Etapa 3: 8 testes em Node aprovados. Conferir toque prolongado e seletores no Safari. Dados temporários até à etapa 4.

3.1 — Toque rápido e data opcional. Validar CA16 e CA17 no Safari. Sem persistência até à etapa 4.

Etapa 4 implementada. 13 testes em Node aprovados, incluindo simulações de recarga e backup. Validar o compartilhamento e a restauração no Safari. Próxima etapa T21–23.

Revisões 4.1–4.3 — Controle de versão, navegação entre abas, tema azul e cabeçalho comum. Validação visual pelo usuário a cada versão no iPhone. Testar CA20 na 4.3. Próxima etapa funcional T21–23, uso offline.

Etapa 5 — Cache versionado e teste CA09 em Chrome no GitHub Actions. Validação CA21 e CA22 no Safari do iPhone pendente. Manter a cópia de segurança externa.
