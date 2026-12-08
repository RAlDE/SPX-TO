# BR/TOs 0.1.2 · carregador 1.0.0

Seguir a instalação do README. O ícone consulta o painel público via GitHub Contents e executa em USER_SCRIPT no SPX. O cache local guarda apenas o código do painel. Publicar o marcador de versão e a versão visível no mesmo arquivo e commit.
No Chrome ou Edge, carregue a pasta que contém manifest.json como extensão descompactada. Abra o SPX autenticado, clique em TO, cole os números e escolha Pesquisar. Clique na seta para ver os BRs. Ocultar preserva a consulta na aba até recarregar.

A LT reúne TOs. Cada TO é consultada diretamente por GET em /api/in-station/general_to/outbound/order/search com to_number, pageno a partir de 1 e count=24. O campo SPX TN corresponde a data.list[].fleet_order_id. Conferir data.total, quantity e pageno. Manter PT-BR. Consultar três TOs por vez, preservando a ordem. A cópia usa um BR por linha. Deduplicar dentro de cada TO e manter vínculos entre TOs. A soma conta esses vínculos. Consultas incompletas ficam sinalizadas.

O cabeçalho usa o gradiente do SPX-DV. O arraste respeita os limites da janela e exclui o botão de fechar. ResizeObserver reposiciona a caixa movida se a expansão dos resultados ultrapassar a área visível.
