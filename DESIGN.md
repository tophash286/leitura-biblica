# Leitura bíblica · Guia visual

A referência é a interface escura aprovada na versão 4.3. As variáveis em `:root` de `style.css` definem as cores e medidas compartilhadas. Use a variável da função visual ao criar uma tela.

## Cores

- Fundo quase preto e superfícies cinza-azuladas. Texto principal claro e texto secundário reservado a orientações.
- Azul claro (`--destaque`) indica navegação, foco, seleção e ações. O filtro ativo também tem sublinhado e a aba ativa usa fundo próprio.
- Na Bíblia, cinza indica por iniciar, laranja indica em progresso e verde indica concluído. Atualizar o nome acessível junto com cada estado.
- No Histórico, todas as leituras já estão concluídas. Usar caixa neutra e marca azul. Vermelho fica reservado a ações destrutivas.
- Conferir contraste mínimo de 4,5 para 1 nos textos comuns. A grade ainda depende da cor para distinguir estados visualmente. Avaliar símbolos em uma revisão futura.

## Composição

- Fonte do sistema, base de 16 px. Conteúdo centralizado com até 600 px e margens de 7 a 14 px.
- Usar a função `cabecalho()` nas três abas. Título azul centralizado de 18 px, altura mínima de 46 px. Respeitar a área segura do iPhone uma única vez no topo.
- Seções em maiúsculas, negrito, de 15 a 23 px. Espaço de 25 px antes da primeira e 30 px entre seções, com 10 px antes do conteúdo.
- Grade de seis colunas com intervalo de 2 px. Livros com siglas à esquerda e capítulos centralizados, ambos quadrados. Cada registro do Histórico ocupa duas colunas. As ações de backup ocupam três cada.
- Barra inferior fixa com três abas, ícones de 25 px e legendas de 12 px. Reservar espaço para a área segura inferior. A seleção múltipla substitui a barra temporariamente.

## Comportamento e revisão

Manter título e filtros visíveis ao rolar. Ao voltar à Bíblia, restaurar livro, posição e filtro. Ações comuns usam toque simples. A seleção usa toque prolongado ou Selecionar. Confirmar operações destrutivas.

Ao mudar a interface, revisar as três abas, filtros vazios, livros longos, seleção e diálogos em tela estreita. Verificar que o último item continua acessível. Atualizar a especificação e os testes quando mudar um comportamento.
