# SPX-TO
Extensão SPX para consulta em massa de TOs, extração e contagem de BRs.

## Instalação da versão 0.1.1

1. Baixe o repositório em **Code → Download ZIP** e extraia a pasta.
2. Abra `chrome://extensions` ou `edge://extensions` e ative o modo de desenvolvedor.
3. Clique em **Carregar sem compactação** e selecione a pasta que contém `manifest.json`.

## Consulta

No SPX, clique no ícone **TO**, cole os números das TOs e selecione **Pesquisar**. Abra a seta de cada TO para conferir e copiar os BRs. A cópia geral segue a ordem das TOs, com um BR por linha.

O painel confere a quantidade extraída com o total do SPX. Se aparecer **Incompleto**, consulte novamente a TO indicada. Um BR presente em duas TOs conta uma vez em cada grupo.

Arraste a faixa laranja para mover a caixa preta. Ao ocultar e reabrir na mesma página, a caixa conserva a posição. Recarregar a página restaura a posição inicial.

## Continuidade

Consulte [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) e [HANDOFF.md](HANDOFF.md) antes de alterar a extensão.
