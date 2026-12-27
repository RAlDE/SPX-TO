# 0.1.3 · 08/12/2026
Teste local simulado aprovado para abertura, arraste, ocultação, reabertura e cópia de 129 BRs em duas TOs. Falta validar no SPX.
Após relato de painel ausente, restaurados abrir.js e permissões da 0.1.0. Mantidos tema preto, faixa laranja e arraste. A causa exata no navegador do operador segue sem confirmação. Instalar a pasta local seguindo o README. O histórico do carregador abaixo foi substituído.

# Carregador 1.0.0 e painel 0.1.2 · 08/12/2026
Migração única das instalações locais 0.1.0 e 0.1.1. Seguir o README. Nas próximas alterações de painel, publicar painel.js na main com versão nova no marcador e no cabeçalho. Manter o carregador estável. Validar no Chrome do operador a permissão, abertura e atualização após F5.

# 0.1.1 · 08/12/2026
O usuário confirmou o funcionamento da 0.1.0 no SPX. A 0.1.1 adota fundo preto e o cabeçalho laranja do DV. Arraste pela faixa superior com mouse ou toque. A posição dura até recarregar a página. Conferir o movimento e a aparência no portal. A consulta e a cópia seguem a versão validada.

# 0.1.0 · 08/12/2026
Ler PROJECT_CONTEXT.md. Teste local em Node com interface e rede simuladas, usando a resposta fornecida da segunda página (24 de 75). Conferidas quatro páginas, lote, cópia, falha HTTP, duplicidade e TO vazia. Validar a instalação, sessão e área de transferência no portal. Conferir uma TO de 75 pedidos (24 + 24 + 24 + 3) e outra de 54. Manter os dados reais fora do repositório.


## 23/12/2026 — pesquisa nova função LT da roteirização (SEM CÓDIGO)

Vídeo de ~69s mostra página `#/lmRouteCollectionPool` com colunas `SPX TN` (BR), `LH ID` (LT), `PARA ID` (TO) e `Status` (do BR), repetição de uma LT em muitas linhas e várias páginas; trecho mostra 49.051 BRs / 2.044 páginas de 24. Operador quer adicionar aba na própria extensão TO: **uma LT única, quantidade de BRs únicos e distribuição dos status**, lista expansível/cópia; preservar extração por TO existente. **Endpoint list/export ainda não confirmado**. Não varrer 2.044 páginas cegamente nem inventar totais; priorizar endpoint/exportação autorizados e sinalização de parcial. Detalhes e plano em `PROJECT_CONTEXT.md`. Manifest/painel permanecem v0.1.3, intocados.


## 23/12/2026 — estrutura real do JSON da listagem (página 2)

Captura da aba Network/Response e JSON `Texto colado(7).txt` fornecidos. `retcode=0`, `data.total=49042`, `data.list.length=50`. Nos 50 registros: 50 `shipment_id` diferentes, **a mesma LT `LT0QCN02Q3CL1`**, 17 TOs diferentes e `tracking_status=15` (rótulo `SOC_LHTransporting` visível na página). Campos relevantes: `shipment_id`, `lh_id`, `TO_id`, `tracking_status`, `destination_station_id`. O total 49.042 é dos BRs do conjunto, não da LT. Paginando com 50, são ~981 páginas. **A URL, método e Payload da requisição selecionada `v2` ainda não foram fornecidos.** Pedir SOMENTE screenshot de General (Request URL/Method) e Payload sanitizado, sem Request Headers, Cookies, tokens. Planejar consulta e agrupamento confiável LT→BR único→status. Código/versão 0.1.3 preservados. Detalhes em PROJECT_CONTEXT.md.


## 23/12/2026 — URL e método da listagem de LTs confirmados

Print da requisição `v2` em `Network > Headers > General`: **POST** `/spx_delivery/admin/delivery/route/collection_pool/list/v2`, HTTP **200**. A resposta já fornecida tem `data.total=49042`, página com 50 registros e campos BR/LT/TO/status. **Payload ainda pendente** para determinar paginação/filtros. Não armazenar cookies, `Pg-I`, tokens ou Request Headers. O endpoint existente de consulta TO é separado e permanece intocado; manifest/painel **0.1.3**. Ver PROJECT_CONTEXT.md.


## 23/12/2026 — implementada aba LTs (painel v0.1.4, testes locais)

Payload de `POST /spx_delivery/admin/delivery/route/collection_pool/list/v2` confirmado em print: `pageno:2`, `count:50`, min/max dimensões=-1. Adicionada aba `LTs da roteirização` ao painel sem trocar `TOs → BRs`. Pesquisa pagina em duas filas com limites, pausa, parada, checagem de total e incompletude; agrupa LT uma vez por BR distinto, distribui códigos de status (15 = SOC_LHTransporting confirmado), preserva TOs e lista amostral de BRs/cópia; filtros sem LT ignorados. **Testes locais e parse JS concluídos, validação SPX real pendente**; atenção a volume 981 páginas. Extensão 0.1.4 local, sem atualização automática; repo da TO isolado. Detalhes no PROJECT_CONTEXT.md.


## 23/12/2026 — validação adicional de payload v0.1.4

Após publicar v0.1.4, a rotina `fetchLTPage` foi executada com respostas de API simuladas. **10/10 verificações passaram:** POST no endpoint confirmado; `pageno=2` e `count=50`; 10 filtros de dimensão em `-1`; `credentials:'same-origin'`; URL limitada ao endpoint de listagem; decodificação de `total=49042` e página 50; ausência de tokens/cookies manuais nos cabeçalhos; exceção em HTTP 429; exceção para JSON com `list` inválida. Agrupamento de LT: **13/13 testes locais passaram**. A implementação TO antiga foi verificada estática e mantida. **Teste real no SPX ainda pendente**; não presumir que a API aceitará todas as solicitações a partir de script da extensão ou que volumes grandes serão autorizados. Endpoint requer POST para leitura; respeitar limites. A versão continua v0.1.4.


## 23/12/2026 — BR/TOs 0.1.5 — data do transporte LH e filtro de status

## 23/12/2026 — BR/TOs v0.1.5: data LH inicial, filtro de status e cópia

**Pedido e evidência:** página de roteirização mostra a mesma LT `LT0QCN02Q7CZ1` com `Tempo de transporte LH` em 23/12/2026 às **15:25** e **16:00**; mostrar na LT **a menor data válida**, 23/12/2026 15:25 no exemplo, se não houver evento anterior nas outras páginas. Listar cada LT uma vez, quantidade de BRs únicos, status, data, filtro por status e botão de cópia.

**Implementação:** `painel.js` v0.1.5 lê `lh_transported_time` de cada item de `POST /spx_delivery/admin/delivery/route/collection_pool/list/v2`, aceita Unix segundos/milissegundos, string local `DD-MM-YYYY HH:mm`/`DD/MM/YYYY HH:mm` e ISO com timezone; ignora `0`, vazios e inválidos. Mantém `firstLHTransportMs` mínimo por LT, inclusive em BR repetido; exibe data em `America/Sao_Paulo` ou `—`. A resposta anterior com status 15 tinha `lh_transported_time=0`, logo não inventar data nesses registros.

**Filtro:** dropdown populado pelos `tracking_status` realmente retornados, com `Todos os status`; somente o código `15` tem mapeamento confirmado `SOC_LHTransporting`, demais `Código N`. Ao filtrar, a **quantidade de BRs por LT** passa a contar somente os BRs daquele status e a cópia de BRs por LT também segue o filtro. A primeira data da LT continua a mais antiga de todo o conjunto, **não** é alterada pelo filtro. Filtro de código LT pode ser combinado. Cópia do resumo (apenas LTs visíveis): `LT\tData inicial LH\tQuantidade de BRs do filtro\tStatus com quantidades`, sem cabeçalho, e indicador PARCIAL se a pesquisa estiver incompleta.

**Escala e integridade:** pesquisa paginada anterior preservada e só se considera globalmente completa se todas páginas forem validadas. Nenhum dado externo obtido fora do SPX; nenhuma alteração de pedidos. Fluxo antigo TO→BR preservado. **24 testes locais de data/filtro/duplicidade e sintaxe JS passaram.** Teste operacional no SPX ainda pendente, incluindo a interpretação real de tempos não nulos da API. Apenas repositório SPX-TO alterado, sem autoupdate remoto na v0.1.5.



## 23/12/2026 — v0.1.6, ordem LT/Quantidade/Data/Status

Alteração apenas de apresentação e cópia, mantendo todos os cálculos da v0.1.5. Cada LT mostra código, quantidade, primeira data LH e status; o botão Copiar LTs usa TSV **LT\tQuantidade\tData\tStatus**. Sem cabeçalhos; filtros existentes preservados. Instalação local precisa atualizar painel.js + manifest.json. Validação SPX real pendente. Consultar PROJECT_CONTEXT.md.


## 23/12/2026 — novo plano LT on-demand (pendente de Payload LH ID)

A pedido do operador, abandonar a tentativa de varrer e armazenar 49 mil BRs para totais de LT; a base muda durante o dia e causou erro na página 279 na v0.1.6. Objetivo: **consulta atual por LT** (se LH ID filter do endpoint confirmado existir), retornar **LT, quantidade atual, primeira data LH, distribuição de status**, somente resumos, filtro/cópia; nenhuma lista de BRs. Capturar primeiro o `Payload` após escolher uma LT no filtro nativo **LH ID**, confirmar `data.total` filtrado. **Não inventar parâmetro de filtro** e não publicar alteração funcional antes de comprovar. Código permanece v0.1.6; ZIP sempre versionado `SPX-TO-vX.Y.Z.zip`. Detalhes em PROJECT_CONTEXT.md.


## 27/12/2026 — resposta completa página 6, mapeamento status 36 e próximo teste

Payload do SPX: `pageno:6`, `count:24`, filtros dimensionais -1. Resposta `data.total=45595`, 24 linhas e **24 BRs únicos**, todos na `LT0QCQ02QBUO1`, `tracking_status=36` (rótulo na UI `SOC_LHTransported`), estação 5459. Menor `lh_transported_time` da página 6 = `1798336510` = **26/12/2026 22:55:10** (São Paulo), ainda não o mínimo de toda LT. Com 24/página, ~1900 páginas; não basta para conhecer todas as LTs ou quantidades por LT. Ainda falta comprovar filtro LH ID no Payload e se `data.total` passa a ser o total filtrado da LT. Solicitar print apenas de Payload+total após escolher LT no campo nativo. Sem código modificado, ver PROJECT_CONTEXT.md.


## 27/12/2026 — comprovado filtro LT direto e descoberta de possível lista de LTs

A resposta JSON filtrada do SPX prova: POST `/spx_delivery/admin/delivery/route/collection_pool/list/v2`, Payload `lh_id_list:"LT0QCQ02QBUO1"`, `pageno:1`, `count:24`, `delivery_success_label_list:[]`; `data.total=332`, primeira página com 24 BRs da LT, status 36=SOC_LHTransported, menor tempo da página `1798336510` (26/12/2026 22:55:10 SP). **Para quantidade atual de LT conhecida basta consultar página 1 com filtro**, mas status/data global podem exigir mais dados. Vídeo mostra duas chamadas `get_distinct_lh_id` HTTP 200 ao abrir filtro LH ID: possível API para descobrir todas as LTs. **Ainda falta URL, método e formato Response** desse endpoint, sem os quais não prometer lista exaustiva. Próximo print: selecionar `get_distinct_lh_id` no DevTools e enviar só Headers > General, Payload e Response sem headers/cookies/tokens. Nenhum código alterado: v0.1.6; ZIP futuro versionado. Consulte PROJECT_CONTEXT.md.


## 27/12/2026 — a fonte dos códigos LT foi identificada no filtro LH ID

Nova captura comprova POST `/api/spx/lmroute/adminapi/collection_pool/get_distinct_lh_id` HTTP 200, resposta `retcode:0` com `data.list` de strings `LT...`; isso alimenta as opções do seletor de LH ID. Continua comprovada consulta direta `list/v2` com `lh_id_list` e `data.total` específico da LT. **Pendências:** Payload exato da API de LTs distintas e se ela retorna a lista completa; data e distribuição de status de toda LT não podem ser deduzidas da página 1. Próximo print só aba Payload e final de Response, nunca Request Headers/Cookie. Não mexer no código v0.1.6 até validar. Nome de pacote sempre versionado. Detalhes no PROJECT_CONTEXT.md.


## 27/12/2026 — Payload de get_distinct_lh_id comprovado

Print da requisição com filtro nativo aberto: `POST /api/spx/lmroute/adminapi/collection_pool/get_distinct_lh_id` usa corpo **`{"count":50}`** e não tem `pageno`, `offset` ou `keyword` visíveis. API entrega `data.list` com LTs, mas **ainda não comprova lista completa**. Próximo passo: verificar tamanho e fim da resposta, campos de paginação; testar se digitação no filtro altera payload/opções. Não implementar lista incompleta como “todas as LTs”. O endpoint `list/v2` com `lh_id_list` já foi validado para quantidade (332 no exemplo), mas data e status globais seguem pendentes. Nenhuma alteração funcional (v0.1.6).


## 27/12/2026 — v0.1.7, descoberta de 43 LTs, quantidade por filtro direto

## 27/12/2026 — v0.1.7: descoberta de LTs e quantidades atuais por LT

**Nova evidência:** `POST /api/spx/lmroute/adminapi/collection_pool/get_distinct_lh_id` com `{"count":50}` respondeu `data.list` com **43 códigos LT únicos**, sem paginação nem indicação de total no JSON. 43<50 é evidência de que a lista não atingiu o limite solicitado, mas não prova exaustividade global. A consulta filtrada `POST /spx_delivery/admin/delivery/route/collection_pool/list/v2` com `lh_id_list:"LT0QCQ02QBUO1"` já confirmou `data.total:332` naquele momento.

**Implementação:** fluxo da aba LT agora usa primeiro a API de descoberta e depois **uma consulta página 1 por LT** para obter quantidade `data.total` atual. Só para confirmar o primeiro `lh_transported_time` e a distribuição exata dos status, consulta as páginas adicionais **daquela LT**, não as 1900 páginas gerais. Status 15=SOC_LHTransporting e 36=SOC_LHTransported; outros aparecem com código. Data e status de LT incompleta são exibidos como não conferidos, sem inventar valores. Exibe/copiar somente **LT, Quantidade, Data, Status** com filtros; nunca cria listas ou cópias de BRs na aba LT. Um mapa de hashes de BR existe só durante a verificação de cada LT e é descartado depois/parada, para detectar sobreposições; nenhum BR é persistido. LT total que muda na paginação fica parcial. Se 50 opções ou lista alterada, conclusão global fica parcial. Máximo 2500 páginas por LT, 2 workers e pausa, respeito a HTTP403/429.

**Compatibilidade:** `TOs → BRs` original, `abrir.js`, manifesto Manifest V3, tema preto/laranja e arraste permanecem. Nova versão local 0.1.7; ZIP sempre `SPX-TO-v0.1.7.zip`. Testes JS locais e simulações de API realizados; **validação real SPX pendente**.



## 27/12/2026 — v0.1.8 status nomeado / colunas TSV / data sem hora / LTs em massa

Implementado na aba LT: textarea de múltiplas LTs deduplicadas (vazio = descoberta automática, preenchido = apenas LTs coladas); até 500 códigos, sem truncar. Data mostrada/copied DD/MM/AAAA sem hora; se grupo conferido sem data, `sem entrada`; se não conferido, `a conferir`. Status por nome (15,36,880 confirmados; 1,64,65 referência externa sujeita a validação) e desconhecidos sem código, `Status não identificado`. Cada status em coluna TAB separada na cópia, e uma linha por status no painel. Filtros preservados e consulta TO→BR original não modificada. ZIP: **SPX-TO-v0.1.8.zip**. Requer teste SPX real, especialmente nome dos códigos não mapeados.


## 27/12/2026 — pacote ZIP v0.1.8 corrigido

A tentativa inicial de criar ZIP binário com o conector GitHub falhou na integridade; o arquivo corrompido `releases/SPX-TO-v0.1.8.zip` foi deletado. Em vez de distribuí-lo, foi criada branch congelada `v0.1.8`, cujo ZIP de origem o GitHub gera automaticamente: https://github.com/RAlDE/SPX-TO/archive/refs/heads/v0.1.8.zip. Nome do download inclui versão; instalar selecionando a pasta com manifest.json. Confirmado em simulação: 16 checks do fluxo múltiplas LTs → quantidade → dia sem hora → status nomeados por coluna → copiar; função TO original preservada. Real SPX ainda pendente.


## 27/12/2026 — suspeita de data incorreta na LT0QCN02Q9CA1

Na v0.1.8, LT0QCN02Q9CA1 com 4866 BRs aparece com data 20/12/2026, mas linhas mostradas do SPX têm `Tempo de transporte LH = -`. Inspeção `ingestPage` mostra que a data é o **mínimo `lh_transported_time` não nulo de todas as páginas da LT**, não data de recebimento. Screenshot mostra só uma amostra; não prova que todos 4866 estão sem timestamp. Nenhum contador de registros com data existente na v0.1.8; é necessário evidenciar qual status/linha gerou essa data, validar com resposta real e rotular corretamente. Não mudar código ainda. Consulte PROJECT_CONTEXT.md.


## 27/12/2026 — correção data LH em v0.1.9

LT0QCN02Q9CA1 mostrava 20/12 na v0.1.8 apesar da coluna Tempo de transporte LH vazia e maioria dos BRs em LMHub_LHArrived (880). Antigo `ingestPage` aceitava timestamp em qualquer status. Agora só considera 15/36/64/65, exclui 880/desconhecidos. Sem timestamp elegível, `sem entrada`; pesquisa incompleta, `a conferir`. Contadores agregados de data sem guardar BR. 15 checks locais passaram (inclui 4866 itens e situação com data residual em status desconhecido). TO antigo intacto; validar caso em SPX. ZIP versionado pela branch v0.1.9.


## 27/12/2026 — v0.2.0, atualizar direto do GitHub sem misturar extensões

Usuário proibiu trazer processos de outras extensões. Feita implementação PRÓPRIA do SPX-TO: loader `abrir.js` lê exclusivamente `SPX-TO/main/catalog.json` + `painel.js` ao clicar e executa via `chrome.userScripts.execute(world:'MAIN')`. Manifesto v0.2.0 com userScripts, activeTab e host permissions exatas SPX + GitHub. Painel v0.2.0 só altera guard de versionamento, sem modificar qualquer linha de lógica TO/LT. Uma instalação inicial via branch `v0.2.0`; atualizações de painel vêm depois diretamente da main. Testes locais 16; validar SPX real. Manter isolado. 
