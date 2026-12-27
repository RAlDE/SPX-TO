# SPX-TO v0.1.7

A extensão mantém **TOs → BRs** como antes. A aba **LTs da roteirização** faz duas etapas: descobre as LTs usando o filtro LH ID do SPX, depois consulta cada LT individualmente por `lh_id_list` para obter **a quantidade atual** de BRs a partir de `data.total`.

A caixa exibe e copia somente **LT, Quantidade, Data (primeiro transporte LH), Status**. Filtro de LT e status presentes; não há listas expansíveis nem cópia de BRs na aba LT.

Para confirmar a primeira data e a distribuição de status, a extensão pode precisar consultar todas as páginas **da LT específica**. Enquanto isso a data/status aparecem "a conferir". Dados com total que mudou, páginas faltantes ou duplicidades ficam marcados parciais e não são apresentados como conferidos. O SPX pode mudar as quantidades entre chamadas.

**Códigos de status confirmados:** 15 = SOC_LHTransporting; 36 = SOC_LHTransported. Os demais permanecem identificados numericamente.

**Instalação:** baixe `SPX-TO-v0.1.7.zip` em releases no GitHub, extraia, desative a extensão anterior em `chrome://extensions`, escolha Carregar sem compactação e selecione a pasta com `manifest.json`. Recarregue a aba SPX. Atualizações de código são locais, não automáticas. Não compartilhe cookies, tokens ou Request Headers.

O código foi testado localmente; o novo fluxo deve ser validado no SPX real.
