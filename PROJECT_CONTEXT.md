## PESQUISA — nova aba LTs da roteirização

**Data da solicitação:** 23/12/2026. **Origem:** vídeo `20261223-2137-29.1689100.mp4` enviado pelo operador; navegação real no SPX `https://spx.shopee.com.br/#/lmRouteCollectionPool` em **Roteirizar → Pedidos para roteirizar**. **Status:** proposta/análise de viabilidade; não implementado.

**Pedido atualizado:** adicionar **na extensão TO existente (RAlDE/SPX-TO)** uma segunda opção/aba `LTs da roteirização` (em vez de adicionar ao SPX AGING). Preservar integralmente o fluxo `TO → BRs` validado na v0.1.3.

**Colunas observadas no vídeo:**
- `SPX TN` — BR, `LH ID` — LT, `PARA ID` — TO vinculada ao pedido quando houver, `Status` — estado **do BR**, não necessariamente um único estado da LT.
- Vários BRs compartilham a **mesma LT** em múltiplas páginas. Agrupar por `LH ID`, **uma linha por LT** e contagem de BRs **únicos** (`LT + BR`, sem somar novamente duplicidades de páginas). Para cada LT apresentar quantidade por status e, opcionalmente, lista expansível de BRs com status, e TO se disponível.
- Linhas com `LH ID` vazio ou `-` não devem ser convertidas em LT fictícia; contabilizar/exibir como `Sem LT` separadamente, se necessário.
- Permitir copiar `LT\tQuantidade\tStatus(es)` para planilha (formato a validar com operador). Quando houver diferentes status entre BRs da LT, representar a distribuição com contagens, **não inventar status agregado único**.

**Escala observada:** o vídeo mostra, em um filtro/estado da página, **49.051** BRs distribuídos em **2.044 páginas**, com `24` por página. Não afirmar que esse total é constante; filtros alteram o conjunto. Uma varredura ingênua de milhares de páginas seria cara, lenta e sujeita a alteração dos resultados durante paginação. Há botão **Exportar** visível. **Prioridade de pesquisa:** identificar, de maneira autorizada, o endpoint de consulta da roteirização e/ou a exportação oficial; conferir suporte a paginação, filtros, limites, total e campos exatos antes de implementar. Não confundir com endpoint já conhecido de consulta **por TO** (`/api/in-station/general_to/outbound/order/search`), que resolve outro problema.

**Regras de integridade:** manter todas as páginas consultadas dentro do mesmo critério de filtros/estação; comparar quantidade processada com total informado; sinalizar `Parcial/Incompleto` se faltar página, houver interrupção, respostas inconsistentes ou mutação da base. Não alegar quantidades completas sem comprovação. Respeitar limites de acesso e volume do SPX, não contornar throttling, evitar dados privados em GitHub. Preservar UX preto/laranja, arraste, listas, cópia e PT-BR.

**Estado técnico:** no commit consultado, repositório `RAlDE/SPX-TO` possui `manifest.json` `0.1.3`, `abrir.js` que injeta `painel.js`, e consulta por TO via GET `/api/in-station/general_to/outbound/order/search?to_number=...&pageno=...&count=24`; **não há ainda API de roteirização identificada** no código. A nova consulta deve ser isolada em aba/módulo, sem modificar o fluxo de TO nem SPX AGING.

**Próximos passos:** identificar na rede do navegador a rota oficial de listagem e eventual exportação da página `lmRouteCollectionPool`; obter resposta **sanitizada** (somente esquema dos campos, contagem/paginação/status, nenhum cookie/token/header de autenticação); implementar parser e agrupador separadamente; testar em dados simulados com LT repetida em páginas diferentes, BR duplicado, LT ausente, status mistos, paginação incompleta; testar SPX real com operador; publicar versão nova apenas após aprovação/validação.

# BR/TOs 0.1.3
No Chrome ou Edge, carregue a pasta que contém manifest.json como extensão descompactada. Abra o SPX autenticado, clique em TO, cole os números e escolha Pesquisar. Clique na seta para ver os BRs. Ocultar preserva a consulta na aba até recarregar.

A LT reúne TOs. Cada TO é consultada diretamente por GET em /api/in-station/general_to/outbound/order/search com to_number, pageno a partir de 1 e count=24. O campo SPX TN corresponde a data.list[].fleet_order_id. Conferir data.total, quantity e pageno. Manter PT-BR. Consultar três TOs por vez, preservando a ordem. A cópia usa um BR por linha. Deduplicar dentro de cada TO e manter vínculos entre TOs. A soma conta esses vínculos. Consultas incompletas ficam sinalizadas.
A abertura é local. Manter o fluxo da 0.1.0 e os nomes BR-TO-vVERSÃO para a pasta e o ZIP. O cabeçalho permite arraste dentro da janela.
