# BR-TO v0.1.6

**Duas opções na mesma caixa:**
- **TOs → BRs:** o processo anterior de consultar TOs e expandir/copiar os BRs, preservado.
- **LTs da roteirização:** consulta apenas de leitura da lista SPX, agrupa LT por BR distinto, exibe status com quantidades, TOs, lista parcial dos BRs e cópia do resumo.

## Instalação e atualização
Desative a versão anterior em `chrome://extensions`, extraia a nova pasta, clique em **Carregar sem compactação** e selecione a pasta com `manifest.json`. Fixe o ícone TO na barra, abra o SPX e clique nele.

A extensão **não possui atualização remota**: para atualizar, substitua os arquivos locais e clique em recarregar no Chrome; depois recarregue a página SPX. O painel preto e laranja continua arrastável e ocultável.

## Consulta de LTs
No SPX, selecione a estação adequada. Abra a aba **LTs da roteirização**, clique em **Pesquisar LTs**. O sistema consulta o endpoint `POST /spx_delivery/admin/delivery/route/collection_pool/list/v2` como na página de roteirização, com `count:50` e filtros de dimensão `-1`, a partir de `pageno:1`. São duas solicitações simultâneas, com pausa para reduzir carga e limite de até 2500 páginas. Pode demorar para ~49 mil BRs; não interrompa a operação normal por volume indevido.

**Cada LT é mostrada apenas uma vez** com BRs únicos, TOs distintas e distribuição de status. Um BR com status conflitante fica sinalizado. O estado `PARCIAL` indica interrupção, falha de paginação ou duplicação entre páginas e **não pode ser interpretado como quantidade final**. O botão de cópia usa linhas `LT<TAB>Quantidade de BRs<TAB>Status com contagens`, sem cabeçalho; também é possível copiar BRs de uma LT individual. Filtrar LT não altera os totais consultados.

**Status:** só o código `15` foi visto junto ao rótulo `SOC_LHTransporting`. Os outros aparecem como `Código N` até confirmação de seus respectivos nomes. O status pertence ao BR, não necessariamente à LT inteira.

## Segurança e testes
Esta função faz POST **somente de consulta de listagem**, sem enviar alterações de pedidos. Não utiliza cookies explicitamente nem envia BRs ao GitHub. Nunca enviar tokens ou cabeçalhos de autenticação ao histórico do projeto. A API e o esquema foram identificados no DevTools pelo operador; a nova chamada **ainda necessita validação real no navegador**. O modo TO antigo foi preservado.

## Novidade 0.1.5: data e status das LTs

- Exibe por LT o **primeiro Tempo de transporte LH válido**, encontrado em qualquer BR/página, em `DD/MM/AAAA HH:mm` (São Paulo). Valor ausente ou zero = `—`.
- Filtro **Status dos BRs**, combinado com filtro por código LT. Selecionando status, a quantidade é de BRs distintos daquele status e a cópia reflete a seleção.
- Botão **Copiar LTs** entrega quatro colunas tabuladas, sem cabeçalho: **LT, Data LH, Quantidade de BRs do filtro, Status/contagens**.
- Nenhuma modificação na função de consultar TOs; listagem de LTs só exibe total completo se todas páginas forem processadas.
- **Atualização local obrigatória:** baixar arquivos da versão nova, substituir a pasta instalada e recarregar em chrome://extensions. Módulo 0.1.5 ainda não validado no SPX real.

## v0.1.6 — prioridade para Quantidade e Data

A aba **LTs da roteirização** exibe, para cada LT, nesta ordem: **LT → Quantidade de BRs → Data do primeiro transporte LH → Status**. A quantidade considera o filtro de status quando selecionado, e a primeira data é a mais antiga válida entre os BRs da LT. O botão **Copiar LTs** acompanha a mesma ordem, em colunas tabuladas **LT, Quantidade, Data, Status**, sem cabeçalho. A consulta TO → BR, filtros, segurança, paginação, demais ações e processamento permanecem iguais.
