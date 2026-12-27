## 27/12/2026 — v0.2.0 GitHub direto, SEM processos de outras extensões

**Instrução obrigatória do usuário:** não colocar nada dos processos das outras extensões no SPX-TO. A nova implementação é totalmente própria, em `RAlDE/SPX-TO`, e só altera atualização/abertura do seu painel. Nenhum endpoint de outro projeto, cópia de módulos, import, autorização ou regra de negócio adicional.

**Problema:** v0.1.9 usava `chrome.scripting.executeScript(files:['painel.js'])`, executando arquivo instalado localmente; cada atualização exigia substituir pasta/ZIP. **Solução v0.2.0:** carregador próprio `abrir.js` usa `chrome.userScripts.execute` (MAIN, tab SPX) após ler **somente** `https://raw.githubusercontent.com/RAlDE/SPX-TO/main/catalog.json` e `painel.js`. Valida schema, versão e URL exata e desabilita cache. Não executa fora de SPX, nem pega código de outras extensões. Manifesto com permissão `userScripts`, `activeTab`, host_permissions restritas SPX/GitHub e versão Chrome >=135. Para Chrome moderno, usuário ativa `Permitir scripts de usuário` uma única vez nos detalhes.

**Abertura:** segue pelo clique no ícone. Se o painel for da mesma versão, apenas alterna ocultar/mostrar. Se nova versão, substitui a caixa quando nenhuma consulta estiver ativa; se estiver pesquisando, pede para concluir/parar sem destruir resultados. As funções centrais TO/LT e endpoints ficaram **byte a byte iguais à v0.1.9** (comparação textual e testes). Marcador e cabeçalho passaram a 0.2.0.

**Pacote de bootstrap:** branch `v0.2.0`, ZIP automático do GitHub versionado `https://github.com/RAlDE/SPX-TO/archive/refs/heads/v0.2.0.zip`, para instalar **só uma vez**; futuras atualizações do painel são `painel.js` + `catalog.json` no mesmo commit, sem ZIP. Mudanças no próprio carregador/manifesto são exceção e exigem reinstalação.

**Teste local:** 16 verificações JS e rede simulada, com download dos dois arquivos, injeção MAIN, versão/origem exata, rejeição de sites externos, falha de GitHub, permissão, interface busy, e isolamento completo de funções TO/LT. Teste no Chrome/SPX real pendente.

## 27/12/2026 — SPX-TO v0.1.9: somente transporte LH pode definir data da LT

**Caso real apresentado pelo operador:** LT `LT0QCN02Q9CA1` com 4866 BRs; status `LMHub_LHArrived (880)` para 4858 e status não identificado para 8; coluna `Tempo de transporte LH` com hífen nos itens visíveis. A v0.1.8 exibia **20/12/2026**. O operador informou que essa LT ainda não foi recebida e reforçou que **data deve seguir o campo Tempo de transporte LH**, caso contrário `sem entrada`.

**Causa do comportamento antigo:** `ingestPage` tomava o menor `lh_transported_time` não vazio sem verificar o status operacional. Isso pode usar um horário residual de BR de chegada (880) ou status desconhecido como se fosse a data de transporte da LT. Não temos acesso ao SPX autenticado para confirmar qual BR específico gerou a data.

**Regra v0.1.9:** manter exclusivamente tempos válidos de registros cujo `tracking_status` esteja em estado de transporte LH **15 (SOC_LHTransporting), 36 (SOC_LHTransported), 64/65 (transporte LH de retorno, provenientes de mapeamento de referência)**. Não estabelecer data por registros de `880 LMHub_LHArrived` ou códigos desconhecidos, mesmo que tragam `lh_transported_time` não nulo. A data da LT é o mínimo entre registros de transporte elegíveis; se nenhum registro elegível tiver horário após leitura de todas as páginas => `sem entrada`; se leitura incompleta => `a conferir`. Contadores agregados `validLHTimeCount` e `ignoredOtherStatusTimeCount`, sem guardar BRs.

**Atenção:** esta é uma regra conservadora para não atribuir datas de outros estados. Uma LT com data legítima registrada em um status não identificado ficará `sem entrada` até mapear o status. A interpretação dos códigos de retorno 64/65 precisa de validação em caso real.

**Preservado:** todos os endpoints, paginação, quantidades `data.total`, total/status por LT, pesquisa em massa, filtros, exportação de status em colunas, interface, TOs→BRs, permissão/extensão. Nenhuma escrita no SPX.

**Testes locais:** 15 testes de regressão passaram, incluindo simulação de 4866 BRs (4858 com 880 e 8 com status 885, um timestamp residual de 20/12), resultado `sem entrada`; transporte 36 válido preserva data, status/quantidade inalterados, retorno, consulta parcial, dados sem BR persistido. **Teste real SPX da v0.1.9 pendente**.

**Pacote:** criar branch `v0.1.9` com `manifest.version=0.1.9`; ZIP oficial versionado gerado pelo GitHub em `https://github.com/RAlDE/SPX-TO/archive/refs/heads/v0.1.9.zip` para evitar ZIP binário manual (a v0.1.8 teve problema com isso).

## 27/12/2026 — investigação: LT0QCN02Q9CA1 exibe data mas página SPX mostra hífens

**Evidência enviada pelo operador:** screenshot da v0.1.8 mostrando a LT **LT0QCN02Q9CA1**, **4866 BRs**, **Data: 20/12/2026**, status **LMHub_LHArrived: 4858** e **Status não identificado: 8**. Na página `#/lmRouteCollectionPool`, filtro **LH ID** da mesma LT está selecionado; as linhas visíveis da coluna **Tempo de transporte LH** mostram `-`.

**Verificação do código real `painel.js` v0.1.8:** `ingestPage(g,page,data)` lê `item.lh_transported_time`, passa por `parseLHTransportTime` e preserva a **menor data válida não nula de todos os BRs da LT** em `g.date`. O `ltDate(g)` formata em dia/mês/ano. `g.checked` comprova apenas que páginas/contagem/duplicidade foram concluídas, **não prova** que todos os BRs tenham data nem que a data seja de **recebimento**. O valor no painel é um mínimo de **transporte LH**, não o dia de recebimento no LM Hub. A coluna visível no SPX é só uma página/subconjunto da LT; portanto `-` nas linhas mostradas não prova que todos os 4866 registros têm horário nulo. Também não prova que algum possua: precisamos capturar evidência que ligue o dia 20/12 a pelo menos um registro real.

**Incerteza importante:** a v0.1.8 não mostra número de registros com `lh_transported_time` válido, nem o status do registro que originou a data. Possível que só poucos BRs tenham tempo preenchido; como status principais eram 880, observar especialmente os 8 em status não identificado, mas **não presumir a origem sem validação**. Se 0 registros têm tempo válido e painel mostra data, há erro a investigar.

**Próximo ajuste recomendado, PENDENTE DE APROVAÇÃO/VALIDAÇÃO:** instrumentar contadores efêmeros `withLHTime` / `withoutLHTime` por LT e eventual evidência mínima de fonte da data (status e identificador do registro somente em diagnóstico local sob demanda, sem exportar nem persistir BRs). Separar claramente rótulo `Primeiro transporte LH` de `Recebimento da LT`; `sem entrada` só após leitura completa se nenhum horário válido, `a conferir` em leitura parcial. NÃO alterar regras de contagem, status, varredura, TOs→BRs ou manifest sem teste. **Nenhuma mudança funcional nesta investigação**; release segue v0.1.8.


## Instalação — arquivo ZIP versionado gerado pelo GitHub

- Os arquivos de **código da v0.1.8** foram publicados em main, e a branch versionada **`v0.1.8`** aponta para a versão conferida. Link de instalação: https://github.com/RAlDE/SPX-TO/archive/refs/heads/v0.1.8.zip.
- O primeiro ZIP binário escrito manualmente em `releases/SPX-TO-v0.1.8.zip` **não passou no teste de integridade e foi removido**. Ele NÃO deve ser distribuído. Usa-se em vez disso o **ZIP automático do GitHub** da branch versionada, que contém os arquivos da extensão e documentação.
- A atualização funciona por extração e carregamento da pasta com `manifest.json`, como antes. O fluxo principal TOs→BRs não sofreu mudança.
- Verificação adicional: **16 testes simulados de ponta a ponta** com três LTs coladas (deduplicadas), descoberta automática ignorada no modo manual, retorno data sem hora, `sem entrada`, duas páginas de uma LT, status nomeados em colunas e cópia de quatro informações passaram. Validação real SPX da v0.1.8 pendente.

## 27/12/2026 — SPX-TO v0.1.8, múltiplas LTs coladas, status em colunas e data sem hora

**Pedido do operador, validado com screenshot real v0.1.7:** preservar consulta `TOs → BRs` e melhorar somente aba `LTs da roteirização`. A tela anterior já havia encontrado **43/43 LTs com data e status conferidos**, em 904 páginas por LT; o usuário deseja **colar lista de várias LTs** para consulta em massa, **mostrar os nomes dos status em vez dos códigos**, **data DD/MM/AAAA sem horário**, **data ausente/zero = `sem entrada`**, e, na cópia TSV, **cada status em uma coluna própria**, não concatenado.

**Mudanças:** input `lt-input` permite colar LTs separadas por linhas, vírgulas, espaços ou misturadas com texto, extração por regex `LT...` e deduplicação. Com campo vazio, mantém descoberta automática pelo endpoint oficial `get_distinct_lh_id` (count 50); com lista, consulta **somente as LTs coladas**, sem descoberta e sem validação de alteração da lista global. Aceita até 500 por consulta (erro explícito se passar, sem truncamento). A consulta continua usando `lh_id_list`, `data.total`, e verificação paginada para primeira data/status global. Nenhuma lista de BR retida após a consulta.

**Nomes de status:** 15 `SOC_LHTransporting`, 36 `SOC_LHTransported`, 880 `LMHub_LHArrived` (observados nas capturas do SPX); 1 `LMHub_Received`, 64 `Return_SOC_LHTransport`, 65 `Return_SOC_LHTransported` são mapeamentos de referência externa de status de pedido (conferir em SPX real, pois `order_status` e `tracking_status` podem diferir). **885 e outros desconhecidos NÃO recebem tradução inventada**: texto `Status não identificado` sem código na interface/cópia; contagem preservada separadamente por código subjacente. Fonte para mapeamento secundário: `Charles787205/IntAuditApp`, `app/api/shopee/update-parcels/route.ts` (GitHub); não tratar como prova oficial de status 64/65 nesta tela.

**Data:** utilizar o menor `lh_transported_time` de BRs da LT; `formatLTTransportTime().split(' ')[0]` retira hora. Data validada ausente mostra `sem entrada`; consulta parcial continua `a conferir` para não confundir falta de evidência com ausência real.

**Cópia:** colunas tabuladas, sem cabeçalho, por LT: `LT\tQuantidade\tData\tStatus 1: contagem\tStatus 2: contagem\t...` com status em ordem decrescente de quantidade, com nomes (sem códigos). Filtros de LT e status refletem a cópia. A tela mostra cada status em linha separada. **Sem quebrar TOs → BRs**. Módulo/manifest versão `0.1.8`. ZIP obrigatório `SPX-TO-v0.1.8.zip`.

**Limitação consciente:** a API de roteirização fornece status numericamente; não há prova do nome de todos os códigos (ex.: 885). Para esses, não afirmar nome desconhecido como real. É necessário inspecionar a tabela/lista de códigos oficial do SPX para completar o mapeamento. Testes locais de interface/formatação/dedup e consulta mock realizados; validar operação no SPX real.

## 27/12/2026 — v0.1.7: descoberta de LTs e quantidades atuais por LT

**Nova evidência:** `POST /api/spx/lmroute/adminapi/collection_pool/get_distinct_lh_id` com `{"count":50}` respondeu `data.list` com **43 códigos LT únicos**, sem paginação nem indicação de total no JSON. 43<50 é evidência de que a lista não atingiu o limite solicitado, mas não prova exaustividade global. A consulta filtrada `POST /spx_delivery/admin/delivery/route/collection_pool/list/v2` com `lh_id_list:"LT0QCQ02QBUO1"` já confirmou `data.total:332` naquele momento.

**Implementação:** fluxo da aba LT agora usa primeiro a API de descoberta e depois **uma consulta página 1 por LT** para obter quantidade `data.total` atual. Só para confirmar o primeiro `lh_transported_time` e a distribuição exata dos status, consulta as páginas adicionais **daquela LT**, não as 1900 páginas gerais. Status 15=SOC_LHTransporting e 36=SOC_LHTransported; outros aparecem com código. Data e status de LT incompleta são exibidos como não conferidos, sem inventar valores. Exibe/copiar somente **LT, Quantidade, Data, Status** com filtros; nunca cria listas ou cópias de BRs na aba LT. Um mapa de hashes de BR existe só durante a verificação de cada LT e é descartado depois/parada, para detectar sobreposições; nenhum BR é persistido. LT total que muda na paginação fica parcial. Se 50 opções ou lista alterada, conclusão global fica parcial. Máximo 2500 páginas por LT, 2 workers e pausa, respeito a HTTP403/429.

**Compatibilidade:** `TOs → BRs` original, `abrir.js`, manifesto Manifest V3, tema preto/laranja e arraste permanecem. Nova versão local 0.1.7; ZIP sempre `SPX-TO-v0.1.7.zip`. Testes JS locais e simulações de API realizados; **validação real SPX pendente**.

## 27/12/2026 — Payload da descoberta LT: somente `count: 50`

**Evidência:** print do DevTools `Network → get_distinct_lh_id → Payload` feito com o filtro de `LH ID` aberto em `#/lmRouteCollectionPool`.

- O corpo enviado ao endpoint confirmado `POST /api/spx/lmroute/adminapi/collection_pool/get_distinct_lh_id` é **`{"count":50}`**. Nenhum `pageno`, `offset`, `keyword` ou filtro aparece no Payload visível desse teste.
- **Consequência:** a API está sendo solicitada com um parâmetro `count` limitado a 50; o vídeo anterior comprovou resposta `data.list` com códigos LT, mas NÃO foi demonstrado que esse array cobre **todas** as LTs da estação. Não inferir uma lista completa nem automatizar uma coleta que perca LTs.
- **Teste seguinte recomendado:** inspecionar se a resposta da chamada contém exatamente 50 itens e metadados de paginação (retorno final da Response, removendo RequestID); investigar se o filtro nativo faz chamadas adicionais ao **digitar trecho de LT** ou rolar a lista, verificando se aparecem `keyword` ou `count` diferentes. Se necessário, testar somente chamada GET/POST de leitura com `count` maior e sem contornar limites do serviço, porém respeitar o comportamento suportado pelo SPX.
- **Quantidade conhecida:** `list/v2` com `lh_id_list:"LT0QCQ02QBUO1"` retornou `data.total:332` para a LT naquele momento. Isso é quantidade atual daquele filtro, mas NÃO fornece por si só todos os status ou a data mais antiga (a primeira página pode ter 24 de 332 itens).
- **Objetivo preservado:** descobrir todas as LTs sem percorrer o global de 45–50 mil BRs; consultar quantidade por LT no momento; exibir somente `LT | Quantidade | Data | Status`, com filtro e cópia, sem BRs na caixa. Código e manifesto **v0.1.6 sem alterações**. Pacotes sempre com versão no nome `SPX-TO-vX.Y.Z.zip`.

## 27/12/2026 — endpoint confirmado para descobrir LTs distintas (get_distinct_lh_id)

**Capturas de rede enviadas pelo operador:** página `#/lmRouteCollectionPool` com filtro nativo `LH ID` aberto, requisição `get_distinct_lh_id` selecionada em `Network → Headers → General` e `Response`.

- **Request URL exata:** `https://spx.shopee.com.br/api/spx/lmroute/adminapi/collection_pool/get_distinct_lh_id`
- **Método:** `POST`; **HTTP 200 OK**.
- **Estrutura da resposta:** JSON com `retcode:0`, `message:"ok. RequestID ..."` e `data.list`, array de strings com códigos `LT...`. A lista de opções do filtro `LH ID` mostra os mesmos códigos. Não reproduzir os RequestIDs nem credenciais em arquivos.
- **Ainda não conferidos:** o `Payload` desse POST, eventual `station_id`, filtros/critério da descoberta, limites/paginação, e se `data.list` contém **todas** as LTs ou só opções limitadas. A resposta visualizada não prova completude da listagem (mesmo sem paginação aparente).
- **Integração futura planejada:** (1) consultar `get_distinct_lh_id` com o Payload **exato** observado no DevTools e validar resposta; (2) para cada LT conhecida, consultar `POST /spx_delivery/admin/delivery/route/collection_pool/list/v2` com filtro `lh_id_list:"LT..."` para obter `data.total` atual; (3) determinar primeira data `lh_transported_time` e distribuição completa dos status por mecanismo verificado (se a resposta filtrada possui várias páginas, página 1 não prova o mínimo global nem todos os status); (4) mostrar somente **LT | Quantidade | Data | Status**, filtro de status e cópia, sem persistir BRs. Fazer requisições com controle de volume e limites, sem burlar regras do SPX.
- **Próxima captura necessária:** selecionando `get_distinct_lh_id`, enviar APENAS `Network → Payload` (mesmo que o corpo seja `{}`) e, se possível, o fim de `Response → data` para verificar `total`, `has_more`, `page` ou ausência deles. **Não enviar Request Headers nem Cookie.**
- **Estado do repositório:** código/manifest **v0.1.6 intactos**; investigação registrada apenas em documentação. Próximo ZIP deve ter nome `SPX-TO-vX.Y.Z.zip`, nunca arquivo sem versão.


## 27/12/2026 — FILTRO LT COMPROVADO: `lh_id_list` e `data.total=332`

**Evidência enviada pelo usuário:** capturas DevTools de `#/lmRouteCollectionPool`, vídeo `20261227-1152-07.6361122.mp4` (~26s) e JSON `Texto colado(10).txt`, todos do teste com filtro **LH ID** selecionado. Sem armazenar no repositório nomes/identificadores pessoais, cookies, tokens ou BRs individuais.

**Descoberta decisiva:** `POST /spx_delivery/admin/delivery/route/collection_pool/list/v2` suporta o parâmetro textual **`lh_id_list:"LT0QCQ02QBUO1"`**; o Payload do caso contém `pageno:1`, `count:24`, `delivery_success_label_list:[]`, dimensões `-1`. A resposta do SPX foi `retcode:0`, `data.total:332`, `data.list.length:24`, com 24 BRs únicos, todos da mesma LT. Assim, **`data.total` é a quantidade de registros da LT quando se pesquisa essa LT específica** (332 no momento da captura), não 45.595 do conjunto global. Isso permite contar **cada LT conhecida** com só uma consulta página 1, sem varrer 1900 páginas gerais. A cifra é instantânea, não um valor fixo.

**Data e status:** os 24 itens do JSON filtrado tinham `tracking_status:36` = **SOC_LHTransported** comprovado na UI. Menor `lh_transported_time` observado nessa primeira página: `1798336510` = **26/12/2026 22:55:10 America/Sao_Paulo**. Não afirmar que 332 registros têm todos status 36 ou que esse é o primeiro horário global da LT: é só a primeira página. Para **data global mais antiga** e **distribuição real de todos os status** é preciso investigar agregação da API, filtros por status ou consultar as páginas filtradas da LT quando necessário.

**Descoberta sobre COMO ENCONTRAR TODAS AS LTs:** o vídeo mostrou o campo pesquisável **LH ID** com dropdown e **DUAS requisições de Network chamadas `get_distinct_lh_id`** ao abrir/interagir com o filtro, ambas HTTP 200. Elas são a **principal candidata a endpoint da lista de LTs distintas**. A URL/método/Payload/Response dessas requisições **ainda não foram capturados**: não presumir que retorna todas as LTs nem inventar seu esquema. PRÓXIMO PASSO: selecionar uma dessas `get_distinct_lh_id` em Network → enviar `Headers → General` (URL e método somente), `Payload` (quando houver) e `Response` saneado (lista de códigos e eventuais campos de paginação/total), SEM abrir/capturar Request Headers, cookies e tokens. Verificar se é lista completa, paginada ou autocomplete (pode exigir busca incremental). O dropdown do vídeo mostra pelo menos uma LT selecionável, mas **não comprova a listagem exaustiva**.

**Arquitetura pretendida, ainda NÃO implementada:** descobrir lista completa de LTs da estação na fonte oficial; fazer a consulta atual por `lh_id_list` para cada uma, tomar `data.total` como contagem corrente para a mesma filtragem e obter data/status com método validado; apresentar somente **LT | Quantidade | Data | Status**, filtro e cópia, sem salvar/exportar BRs nessa aba. Se dados mudarem enquanto busca, marcar resultado como fotografia por consulta e explicitar possíveis diferenças de horário. Preservar `TOs → BRs` sem alterações. Código/manifest permanecem **v0.1.6** até validar `get_distinct_lh_id`; ZIP futuro sempre `SPX-TO-vX.Y.Z.zip`.

## 27/12/2026 — página 6 real: 24 BRs, LT única, status 36 e horário LH

**Evidência enviada:** prints do DevTools da página `#/lmRouteCollectionPool` e arquivo `Texto colado(8).txt` com resposta JSON da consulta `POST /spx_delivery/admin/delivery/route/collection_pool/list/v2`, payload visível `pageno:6, count:24`, dez filtros de dimensão em `-1`. **Não registrar BRs, cookies, tokens ou cabeçalhos sensíveis.**

**Apuração local do JSON completo (sem reproduzir dados pessoais):** `retcode:0`, `data.total:45595`, `data.list.length:24`, **24 BRs únicos**, todos na LT **`LT0QCQ02QBUO1`**, status numérico `tracking_status:36` em todos, `destination_station_id:5459`. Na tela SPX, esses pedidos aparecem com status **`SOC_LHTransported`**, logo **36 → SOC_LHTransported** foi confirmado, complementando o mapeamento anterior 15 → SOC_LHTransporting. `lh_transported_time` tem valores positivos; o menor dentre os 24 foi `1798336510` = **26/12/2026 22:55:10** em America/Sao_Paulo; o maior `1798336637` = 26/12/2026 22:57:17. Esse é o **primeiro horário desta página**, não prova ser o primeiro horário de toda a LT nas outras páginas.

**Escala atual observada:** na captura, 45.595 BRs no conjunto não filtrado por LT. Com `count:24`, são `ceil(45595/24)=1900` páginas; o total é dinâmico. Esse número é global, **não a quantidade da LT**, que pode continuar em outras páginas. A varredura manual de páginas sem snapshot não garante quantidade global estável.

**Ponto ainda não comprovado:** a requisição enviada não contém filtro explícito por LH ID; portanto a evidência **não permite ainda** obter diretamente `data.total` de uma LT individual, nem descobrir a lista completa de LTs sem varrer tudo. O filtro nativo `LH ID` aparece na página, mas o parâmetro exato e o comportamento ao selecionar uma LT não foram capturados.

**Teste mínimo necessário:** escolher uma LT específica no campo `LH ID`, clicar `Pesquisar`, então fotografar somente `Network → v2 → Payload` e `Response → data.total`, **sem Headers/Cookie/credenciais**. Alternativamente inspecionar a chamada que popula as opções do filtro LH ID, para descobrir como listar as LTs. Validar que `data.total` filtrado refere-se a BRs da LT e que data/status estejam disponíveis. Objetivo final do operador: somente **LT | Quantidade | Data inicial LH | Status**, filtro de status e copiar, sem listas/histórico BR; conservar função antiga TO→BR. **Nenhuma implementação funcional nova nesta investigação**; versão em main segue `0.1.6`.


## 23/12/2026 — redefinição do fluxo LT: consulta direta e atualizada por LH ID

**Contexto:** operador testou v0.1.6 em `#/lmRouteCollectionPool` e a coleta por página parou em **278/982 páginas** porque o total do SPX variou durante a leitura. A tela da extensão exibia quantidades parciais (ex. 5.237 BRs em LT específica) e guardava listas expansíveis de BRs, que o usuário **não quer**.

**Nova preferência:** consultar cada **LT na hora**, obtendo sua quantidade corrente e data/status diretamente do SPX, sem guardar ou exibir BRs em lista. Painel deve mostrar **somente LT | Quantidade | Primeira data de transporte LH | Status** e oferecer filtro por status e botão de copiar resumo (mesmas quatro colunas). Evitar varredura de todas as ~981 páginas para contar cada LT, preferindo consulta **filtrada por LH ID**, caso oficialmente suportada pelo endpoint já identificado. Diferenciar *descoberta de quais LTs existem* de *consulta atual da quantidade de cada LT*: pode ser necessária lista/filtro de opções de LH ID ou API de referência. Respeitar permissões, limites e acesso; não inventar método de consulta além do comprovado.

**API já comprovada:** `POST /spx_delivery/admin/delivery/route/collection_pool/list/v2` com `pageno:2`, `count:50`, filtros de dimensão=-1, resposta `data.total` e `data.list` com `shipment_id`, `lh_id`, `TO_id`, `tracking_status`, `lh_transported_time`. O parâmetro do filtro **LH ID ainda não foi capturado** no Payload: **não assumir** `lh_id`, `lh_ids`, `lhId` etc. Para comprovar, usuário deve escolher uma LT no filtro **LH ID** na página de roteirização, clicar **Pesquisar** e capturar no DevTools a aba **Network → v2 → Payload** (somente campos da busca, nunca Headers/cookies/tokens). Conferir se `data.total` é realmente por LT e se retorna data/status na resposta. Se houver uma API própria de lista de LTs, investigá-la. Sem evidência do parâmetro, não publicar código especulativo.

**Estado:** pesquisa/decisão arquitetural registrada; nenhuma modificação de `painel.js` ou `manifest.json` desde **0.1.6**. A versão 0.1.6 continua instalada até confirmar a abordagem. Próxima distribuição deve ter nome curto **`SPX-TO-vX.Y.Z.zip`**, com versão no nome.

## REGRA PERMANENTE DE DISTRIBUIÇÃO — arquivo com versão no nome

O usuário reiterou explicitamente: **toda distribuição de extensões deve conter número da versão no nome do arquivo**. Usar apenas **nome curto da extensão + `-vX.Y.Z`**, como `SPX-TO-v0.1.6.zip`, nunca `main.zip`, `SPX-TO.zip` sem versão nem sufixos longos. Ao disponibilizar, enviar URL do artefato já nomeado corretamente, sem pedir ao usuário para renomear. Os fontes seguem no GitHub; cada ZIP de instalação, quando necessário, fica versionado em `releases/`, contendo a pasta de extensão já pronta para instalar. Exemplo publicado: `releases/SPX-TO-v0.1.6.zip`, com manifest, background, painel, ícone e README correspondentes. A exigência vale também para futuras extensões SPX, sem alterar módulos funcionais somente por isso.

## 23/12/2026 — v0.1.6: ordem da caixa e cópia LT → Quantidade → Data → Status

**Pedido:** priorizar quantidade e data no painel de LTs; manter filtro de status e botão de cópia. A apresentação de cada LT foi estruturada como **código da LT, Quantidade de BRs, Data do primeiro transporte LH, Status com contagens**. O total de TOs segue no resumo da quantidade, sem alterar a contagem de BRs. A exportação TSV foi alterada da ordem `LT, Data, Quantidade, Status` para **`LT, Quantidade, Data, Status`**, sem cabeçalho, obedecendo os filtros ativos. Nenhuma mudança na busca paginada, status, cálculo da menor data válida, regra de duplicidade, endpoint da TO ou configuração do carregador. Nova versão local **0.1.6**, deve substituir a pasta instalada e recarregar no Chrome; não existe autoupdate remoto. Testes de sintaxe, preservação do módulo TO e formato de cópia; validação real do SPX pendente.

## 23/12/2026 — BR/TOs v0.1.5: data LH inicial, filtro de status e cópia

**Pedido e evidência:** página de roteirização mostra a mesma LT `LT0QCN02Q7CZ1` com `Tempo de transporte LH` em 23/12/2026 às **15:25** e **16:00**; mostrar na LT **a menor data válida**, 23/12/2026 15:25 no exemplo, se não houver evento anterior nas outras páginas. Listar cada LT uma vez, quantidade de BRs únicos, status, data, filtro por status e botão de cópia.

**Implementação:** `painel.js` v0.1.5 lê `lh_transported_time` de cada item de `POST /spx_delivery/admin/delivery/route/collection_pool/list/v2`, aceita Unix segundos/milissegundos, string local `DD-MM-YYYY HH:mm`/`DD/MM/YYYY HH:mm` e ISO com timezone; ignora `0`, vazios e inválidos. Mantém `firstLHTransportMs` mínimo por LT, inclusive em BR repetido; exibe data em `America/Sao_Paulo` ou `—`. A resposta anterior com status 15 tinha `lh_transported_time=0`, logo não inventar data nesses registros.

**Filtro:** dropdown populado pelos `tracking_status` realmente retornados, com `Todos os status`; somente o código `15` tem mapeamento confirmado `SOC_LHTransporting`, demais `Código N`. Ao filtrar, a **quantidade de BRs por LT** passa a contar somente os BRs daquele status e a cópia de BRs por LT também segue o filtro. A primeira data da LT continua a mais antiga de todo o conjunto, **não** é alterada pelo filtro. Filtro de código LT pode ser combinado. Cópia do resumo (apenas LTs visíveis): `LT\tData inicial LH\tQuantidade de BRs do filtro\tStatus com quantidades`, sem cabeçalho, e indicador PARCIAL se a pesquisa estiver incompleta.

**Escala e integridade:** pesquisa paginada anterior preservada e só se considera globalmente completa se todas páginas forem validadas. Nenhum dado externo obtido fora do SPX; nenhuma alteração de pedidos. Fluxo antigo TO→BR preservado. **24 testes locais de data/filtro/duplicidade e sintaxe JS passaram.** Teste operacional no SPX ainda pendente, incluindo a interpretação real de tempos não nulos da API. Apenas repositório SPX-TO alterado, sem autoupdate remoto na v0.1.5.

## 23/12/2026 — BR/TOs v0.1.4, nova aba LTs da roteirização

**Evidência final do operador:** Payload da requisição POST `/spx_delivery/admin/delivery/route/collection_pool/list/v2` mostrou `pageno:2`, `count:50` e todos os filtros de dimensões em `-1` (`min/max_length`, `min/max_width`, `min/max_height`, `min/max_weight`, `min/max_any_dimension`). Response da mesma consulta: `retcode=0`, `data.total=49042`, `list` de 50 BRs; cada item fornece `shipment_id`, `lh_id`, `TO_id`, `tracking_status`. No recorte, LT `LT0QCN02Q3CL1` e status 15, rótulo observado `SOC_LHTransporting`.

**Implementação v0.1.4:** sem alterar handlers, API nem cálculo da pesquisa por TO anterior, adicionada aba "LTs da roteirização" em `painel.js`. POST de leitura acionado apenas pelo botão do operador, `count=50`, `pageno=1..ceil(total/50)`, filtros observados em -1, **duas requisições concorrentes**, pausa de 250ms entre páginas por trabalhador, interrupção e timeout de 30s. Máximo preventivo de 2500 páginas. Sem manipulação direta de cookies, sem movimentar pedidos. No retorno, agrupar por LT (`lh_id`) e contar BRs únicos por LT; status em contagem, com label `SOC_LHTransporting (15)` comprovada e `Código N` nos demais (não inventar mapeamento). Itens sem LH ID não viram LT. Duplicidade/página ausente, total variável, falha HTTP ou interrupção deixam resultado **PARCIAL**. Cópia TSV do resumo `LT\tBRs\tStatus`, sem cabeçalho, e lista expansível de BRs com botão de cópia por LT. Interface preta/laranja e arraste preservados.

**Escala:** no print 49.042 registros e 50 por página = 981 páginas. Essa primeira implementação usa a listagem oficial e é destinada a teste controlado; **não foi validada no SPX real**. Não afirmar que captura todas as LTs de outras estações ou outros filtros. Havendo restrição de consulta, resposta inesperada, limite 429/403 ou erro de autorização, sinalizar parcial e investigar, sem contornar mecanismos de segurança.

**Testes:** compilação JS do `painel.js` e teste de agrupamento local (13 cenários). **Validação operacional no SPX pendente.** O instalador é carregado localmente (v0.1.4) e **não atualiza automaticamente pelo GitHub**; atualizar a pasta instalada no Chrome. SPX AGING, SPX-DV e OnHold não modificados.

## 23/12/2026 — endpoint e método confirmados na requisição v2

**Nova evidência:** print da aba `Network → Headers → General` da requisição `v2` ligada à listagem `#/lmRouteCollectionPool`.

- **Request URL:** `https://spx.shopee.com.br/spx_delivery/admin/delivery/route/collection_pool/list/v2`
- **Request Method:** `POST`.
- **Status Code:** `200 OK`.
- **Resposta vinculada à consulta anterior:** `retcode:0`, `data.total:49042`, `data.list` com 50 BRs na página 2, campos `shipment_id`, `lh_id`, `TO_id`, `tracking_status`, `destination_station_id`.
- **Ainda não observado:** corpo **Payload/Request Payload**, seus campos de paginação, tamanho de página, estação e filtros. Não presumir `page`, `pageno`, `count`, autenticação ou valores de outros parâmetros.
- Esse POST é **consulta de listagem**, não ação de alteração de pedidos, conforme o fluxo visto no SPX. Mesmo assim, antes de automatizar, reproduzir apenas a requisição de leitura exata com os filtros reais e validar limites/volume. Dar preferência ao fluxo oficial de exportação se compatível.
- Os headers exibidos na captura incluem campos de sessão e autenticação: **não registrar/copiar valores** de `Pg-I`, cookies ou tokens. Apenas URL e método foram guardados.
- **Próxima ação:** operador abrir a mesma requisição em `Network → Payload` e enviar só os parâmetros de busca/paginação (ocultando credenciais, dados pessoais e identificadores sensíveis). Confirmar comportamento por página. O código `painel.js` e `manifest.json` versão **0.1.3** permanecem **intocados**.

## 23/12/2026 — evidência real da API de roteirização (Response página 2)

**Fonte:** captura Network/Response e arquivo JSON do usuário `Texto colado(7).txt` (23/12/2026), da página SPX `#/lmRouteCollectionPool`. A requisição selecionada foi identificada no Network somente pelo rótulo `v2`; **Request URL, método e Payload ainda não foram mostrados**, logo **endpoint não confirmado**. Não inferir rota, parâmetros nem método.

**Estrutura factual da resposta:** `{"retcode":0,"message":"Success","data":{"list":[...],"total":49042,"not_found_shipment_id_list":null}}`. Cada item da lista tem `shipment_id` (BR), `lh_id` (LT), `TO_id` (TO), `tracking_status` (status numérico), `destination_station_id` (estação), além de campos auxiliares. No print o status de BRs nessa página aparece como `SOC_LHTransporting`, compatível com `tracking_status:15` na amostra; **mapeamento de outros códigos não foi fornecido**.

**Conferência local do JSON enviado:** `data.total=49.042` (total de BRs do conjunto, **não total da LT**), `data.list.length=50`, `50` BRs únicos, `1` LT única **`LT0QCN02Q3CL1`** em todos os 50 itens, `17` `TO_id` distintos, e `tracking_status=15` em todos os 50 itens. Tamanho de página efetivo observado: 50, equivalente a `ceil(49042/50)=981` páginas se a paginação efetivamente usar 50 itens por página; o print mostra página 2 de 981. **Não confundir os 50 registros desse recorte com a quantidade global da LT**; a LT pode aparecer em outras páginas.

**Algoritmo planejado:** consultar todas as páginas do filtro e estação aplicáveis (ou exportação oficial se o SPX a disponibilizar); agrupar por `lh_id` normalizada; dentro de cada LT manter `Map<shipment_id, {tracking_status,TO_id}>`, sem duplicar BR em páginas diferentes. Registrar todas as divergências de dados para o mesmo BR (ex.: status distintos) em vez de inventar último status sem timestamp. LT vazia, traço ou nula não entra como LT válida. Exibir `LT | BRs únicos | Distribuição de status` e TOs opcionais. Preservar consulta antiga `TO -> BR` e UX existente.

**Integridade e volume:** com 49.042 BRs, execução pode exigir muitas páginas; consultar exportação oficial ou filtros/paginação confirmados e manter controle de progresso, interrupção, limites e estado `incompleto` quando qualquer página faltar. Não alegar total completo com apenas 50 itens. Nunca copiar/persistir dados pessoais da resposta em repositório.

**Próxima evidência necessária:** no DevTools selecionar a requisição `v2` que mostra essa resposta, enviar somente captura de `Headers → General` (**Request URL + Request Method**) e `Payload` (**parâmetros de página/contagem e filtros**), omitindo Cookies, Request Headers, tokens, credenciais. Depois identificar se `Exportar` produz fonte mais eficiente; só então conectar novo módulo ao endpoint. **Nenhum código da extensão alterado nesta etapa.**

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
