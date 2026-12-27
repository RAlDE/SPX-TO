# SPX-TO v0.2.0 — carregador próprio do GitHub

**Somente SPX-TO.** Nenhum código, processo, endpoint ou funcionalidade de outras extensões foi incorporado.

## Instalação única
Instale uma vez pelo ZIP oficial da branch versionada:
https://github.com/RAlDE/SPX-TO/archive/refs/heads/v0.2.0.zip

Em `chrome://extensions`, desative/remova **apenas a versão antiga do SPX-TO**, carregue a pasta extraída que contém `manifest.json` e nos detalhes do SPX-TO ative **Permitir scripts de usuário**. Não altere suas outras extensões.

Ao clicar no ícone BR/TOs no SPX, o carregador baixa o `catalog.json` e `painel.js` do **mesmo repositório SPX-TO**, sem cache. Se a caixa já tiver a mesma versão, alterna visível/oculto. Se uma nova versão estiver disponível, aplica a atualização ao clicar, desde que não exista pesquisa TO/LT em andamento.

**Futuras correções de painel:** publicar `painel.js` e `catalog.json` no mesmo commit do GitHub. No próximo clique do ícone, a extensão executa a versão nova **sem baixar/extrair ZIP e sem atualizar a pasta instalada**. Excepcionalmente, alterações estruturais no manifesto/carregador podem exigir nova instalação; evitar isso.

Tudo relativo a TOs → BRs, LTs da roteirização, quantidades, datas, status, filtros e cópia permanece sem qualquer mudança lógica em relação à v0.1.9.

Se o GitHub estiver indisponível, a versão divergir ou a permissão de scripts estiver desativada, o carregador avisa pelo ícone, sem executar versão inconsistente. Requer Chrome com API userScripts.execute (Chrome 135+). Testes locais passaram, validação no SPX real pendente.
