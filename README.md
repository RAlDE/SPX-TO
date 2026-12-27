# SPX-TO v0.1.8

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
