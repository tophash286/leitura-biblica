# Critérios de aceitação · 1.0

Testes do modelo de dados com Node.js 24: executar `node --test` na pasta do projeto. Cobrem a lógica de CA01–05. A validação visual e os testes completos no iPhone continuam pendentes.

- CA01 — Sem dados, abrir Bíblia mostra 66 livros cinza selecionáveis em duas secções (39 e 27).
- CA02 — Em Génesis vazio, iniciar o capítulo 1 torna ambos laranja.
- CA03 — Concluir apenas esse capítulo torna-o verde com data local e mantém Génesis laranja.
- CA04 — Concluir o último capítulo pendente torna o livro verde. Repetir com Judas, que tem só um capítulo.
- CA05 — Num livro concluído, voltar um capítulo a em progresso remove a data e deixa o livro laranja. Reiniciar o único capítulo ativo deixa o livro cinza.
- CA06 — Selecionar 1 e 3 por toque prolongado e toque adicional, concluir com data escolhida e verificar que 2 ficou intacto. Cancelar uma nova seleção não altera dados.
- CA07 — Num livro parcialmente concluído, concluir em lote com outra data. Testar preservar datas e substituir todas. Cancelar deve conservar o estado original.
- CA08 — Fechar e reabrir no mesmo navegador e origem com armazenamento preservado recupera estados e datas.
- CA09 — Após o primeiro carregamento e cache completo, reabrir sem rede, alterar dados e confirmar persistência. A sincronização do iCloud não faz parte deste teste.
- CA10 — Exportar, alterar dados e importar a cópia. Cancelar preserva as alterações. Confirmar restaura o conteúdo exportado sem mesclar.
- CA11 — JSON malformado, versão incompatível, capítulos em falta, estado ou data inválidos produzem erro sem modificar dados.
- CA12 — Ao abrir no dia 29 não há lembrete. No dia 30 há, contando da primeira utilização ou última exportação. Nova exportação reinicia o prazo.
- CA13 — Conclusões aparecem agrupadas por data decrescente. Editar muda o agrupamento. Reiniciar retira a entrada.
- CA14 — Com livros nos três estados, validar cada filtro. Todos repõe a lista integral.
- CA15 — Cancelar a exclusão mantém o progresso. Confirmar deixa todos os capítulos cinza e o histórico vazio.

## Revisão 3.1
- CA16 — Tocar duas vezes, em sequência, num capítulo cinza. Deve passar por laranja e ficar verde com data local, sem abrir o menu. No terceiro toque, cancelar mantém a data e confirmar elimina-a.
- CA17 — Manter pressionado e soltar seleciona sem alterar o estado. Alterar (1) abre o menu sem calendário. Apenas tocar na data abre o seletor. Confirmar uma nova data e conferir ao reabrir.

## Etapa 4
- CA18 — No Safari, exportar, salvar em Arquivos no iCloud Drive e conferir o JSON. Alterar um capítulo e importar a cópia. Verificar a restauração da data original.
- CA19 — Abrir duas abas, alterar na primeira e tentar gravar na segunda. A segunda deve solicitar recarga sem sobrescrever o progresso.

- CA20 — Comparar os títulos Leitura bíblica, Histórico e Backup. Devem ter a mesma altura, cor e tipografia. Rolar a lista e verificar se título e filtros seguem visíveis sem sobreposição. Conferir também um filtro vazio e o retorno de um livro.
- CA21 — Abrir com internet, verificar “Disponível offline” em Backup, fechar a aba e reabrir a mesma URL sem rede. Marcar um capítulo, recarregar e consultar o histórico. Repetir no Safari do iPhone.
- CA22 — Ao publicar uma versão nova, aguardar a preparação online e fechar todas as abas do app. Reabrir e conferir versão, disponibilidade offline e progresso anterior.
