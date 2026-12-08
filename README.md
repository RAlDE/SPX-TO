# SPX-TO
Extensão SPX para consulta em massa de TOs, extração e contagem de BRs.

## Instalação única do carregador 1.0.0

1. Baixe e extraia o repositório. Se já usa a versão 0.1.x, substitua os arquivos na pasta instalada e clique em **Recarregar** em `chrome://extensions`. Para uma instalação nova, ative o modo de desenvolvedor e carregue a pasta descompactada que contém manifest.json.
2. Em **Detalhes** da extensão TO, ative **Permitir scripts de usuário** (Chrome 138 ou superior).
3. Atualize o SPX com F5 e clique em **TO**. A primeira versão do painel compatível é 0.1.2.

## Atualização pelo GitHub

Cada clique no ícone consulta painel.js da branch main deste repositório público. O carregador executa esse arquivo como script de usuário apenas no portal SPX. A consulta de versão dispensa token e envia ao GitHub somente a solicitação do arquivo. O número no cabeçalho identifica o painel. O número em Extensões identifica o carregador.

- **F5** indica mudança de versão com painel já aberto. Copie os resultados, recarregue a página e clique em TO.
- **LOC** indica uso da última cópia local ou da versão incluída na instalação. Clique novamente para consultar o GitHub.
- **ON?** indica que é preciso ativar a permissão de scripts de usuário.

Mudanças no próprio carregador ou nas permissões podem exigir nova instalação.

## Consulta

No SPX, clique no ícone **TO**, cole os números das TOs e selecione **Pesquisar**. Abra a seta de cada TO para conferir e copiar os BRs. A cópia geral segue a ordem das TOs, com um BR por linha.

O painel confere a quantidade extraída com o total do SPX. Se aparecer **Incompleto**, consulte novamente a TO indicada. Um BR presente em duas TOs conta uma vez em cada grupo.

Arraste a faixa laranja para mover a caixa preta. Ao ocultar e reabrir na mesma página, a caixa conserva a posição. Recarregar a página restaura a posição inicial.

## Continuidade

Consulte [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) e [HANDOFF.md](HANDOFF.md) antes de alterar a extensão.
