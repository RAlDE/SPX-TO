# SPX-TO v0.1.9

A função **TOs → BRs** continua igual à versão validada. A aba **LTs da roteirização** consulta quantidades atuais de LTs através do filtro oficial do SPX, sem armazenar ou exibir listas de BR.

## Como pesquisar LTs
- **Automático:** deixe o campo de LTs vazio e clique **Pesquisar LTs**. A extensão solicita os códigos ao `get_distinct_lh_id` e consulta cada LT.
- **Em lote:** cole uma ou muitas LTs (por linha, espaços ou vírgulas) e clique **Pesquisar LTs**; só essas são consultadas, sem duplicados.
- **Filtros:** código LT e status nas consultas retornadas; **Parar** interrompe com avisos de parcial.

## Resultado e colagem
A lista exibe **LT → Quantidade → Data → Status**, com cada status em linha própria e **nome, não código**.

A cópia separa por TAB, sem cabeçalho:
```
LT0QCN...\t120\t23/12/2026\tSOC_LHTransported: 100\tLMHub_LHArrived: 20
LT0QCQ...\t35\tsem entrada\tSOC_LHTransporting: 35
```
São exemplos, não valores reais. A primeira data usa o menor `lh_transported_time` da LT. Se não houver data em consulta integral, mostrar **sem entrada**; se faltarem páginas ou houver erro, mostrar **a conferir**. Não misturar ausência de data com consulta incompleta.

**Status sem mapeamento seguro:** em vez de inventar nome ou mostrar código, exibir `Status não identificado` com a contagem; em uma futura investigação dos status reais do SPX pode-se completar o catálogo.

## Instalação
Baixe **SPX-TO-v0.1.8.zip**, extraia e carregue a pasta que contém `manifest.json` pelo `chrome://extensions`. Desative versão antiga, atualize o SPX. A extensão **não tem autoupdate remoto**, então a pasta instalada precisa ser atualizada. Não compartilhe cookies, tokens ou request headers.

Validação com respostas simuladas e inspeção estática concluída; **teste SPX real pendente**.


## Link de instalação versionado

Baixe o ZIP oficial gerado pelo GitHub da versão **v0.1.8**:

https://github.com/RAlDE/SPX-TO/archive/refs/heads/v0.1.8.zip

A pasta extraída contém `manifest.json`, `painel.js`, `abrir.js` e `to.png`, necessários à instalação em `chrome://extensions → Carregar sem compactação`. O nome do download contém o projeto e a versão. O ZIP está disponível pela branch de release `v0.1.8`; o artefato binário anterior foi retirado após verificação de integridade falhar. Não use links antigos de `releases/SPX-TO-v0.1.8.zip`.


## v0.1.9 — correção da data de LH
A data apresentada é o **primeiro horário válido de Tempo de transporte LH**, exclusivamente de registros em status de transporte LH (15, 36, 64 ou 65). O estado `LMHub_LHArrived` (880) e status não identificado não estabelecem data da LT. Sem horário elegível ao final da pesquisa: **sem entrada**; consulta incompleta: **a conferir**. Status de retorno 64/65 requerem confirmação em caso real do SPX.

Nenhuma mudança em quantidade, status, filtros, colagem de LTs, colunas de cópia nem na pesquisa de TOs.

ZIP de instalação versionado: `https://github.com/RAlDE/SPX-TO/archive/refs/heads/v0.1.9.zip`. Atualizar a pasta da extensão no Chrome e recarregar a aba SPX.
