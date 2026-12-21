# Como acompanhar uma leitura no código

A aplicação é um site estático. O GitHub Pages entrega os arquivos. O Safari executa o JavaScript e guarda o progresso no próprio navegador. O repositório não recebe as leituras.

## Do toque à gravação

1. **Entrada** — `index.html` carrega `app.js`. Na abertura, `readSaved()` lê o armazenamento. Se houver dados, `parseBackup()` valida e converte o conteúdo. Na primeira utilização, `createProgress()` cria os registros.
2. **Tela** — `navigate()` escolhe a tela pelo endereço. `renderBooks()` mostra a lista. `chapters()` monta a grade do livro.
3. **Evento** — Um toque no capítulo 1 de Génesis chega a `panel.onclick`. Fora do modo de seleção, `handleTap()` escolhe o próximo estado. O segundo toque registra a data local.
4. **Regra** — `applyChanges()` prepara uma cópia. Em `reading.js`, `updateChapters()` usa `updateChapter()` para atualizar os capítulos. O capítulo 1 ocupa a posição 0 do vetor. `getBookStatus()` calcula o estado do livro. `groupByDate()` deriva o histórico.
5. **Gravação** — `saveProgress()` verifica se outra aba alterou os dados. `serializeProgress()` converte o estado e `writeSaved()` grava no localStorage. Se falhar, a interface preserva o estado anterior.

## Onde investigar

- Livro errado ou total de capítulos incorreto — `books.js` e `reading.test.js`.
- Texto, sigla ou data exibida — `pt-PT.js`, `i18n.js` e `i18n.test.js`.
- Toque ou navegação — `app.js`, `gestures.test.js` e `navigation.test.js`.
- Progresso ou backup — `storage.js` e `storage.test.js`. Antes de limpar dados, exporte uma cópia e confira o arquivo.
- Abertura sem rede — `offline.js` acompanha a preparação. `sw.js` mantém os arquivos no cache. O teste `check-offline.mjs` interrompe a rede no Chrome.
- Visual — `DESIGN.md`, `style.css` e `design.test.js`.

## Como traduzir

O nome técnico da preparação é internacionalização (i18n). A adaptação para um idioma é localização.

- Use `pt-PT.js` como modelo. Traduza os valores de `messages` e os nomes e siglas de `bookLabels`. Preserve as chaves, os números dos livros e marcadores como `{number}`. A posição dos marcadores pode mudar. Use apenas texto simples.
- Em `i18n.js`, `createTranslator()` combina as informações com o catálogo numérico e formata as datas. Por exemplo, `t('completed')` devolve “Concluído”. A versão atual inicia em português e não inclui seletor de idioma.
- Ao adicionar um arquivo de idioma, registre a importação em `i18n.js`, inclua o arquivo no cache, na publicação e nos testes. Execute `node --test` e verifique textos longos no iPhone. Para novas entregas, atualize as versões em `index.html` e `sw.js`.
- Não traduza os endereços existentes, a chave do localStorage ou os campos do backup. O identificador 1 continua representando Génesis em qualquer idioma. A data armazenada usa AAAA-MM-DD.
