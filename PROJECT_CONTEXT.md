# BR/TOs 0.1.3
No Chrome ou Edge, carregue a pasta que contém manifest.json como extensão descompactada. Abra o SPX autenticado, clique em TO, cole os números e escolha Pesquisar. Clique na seta para ver os BRs. Ocultar preserva a consulta na aba até recarregar.

A LT reúne TOs. Cada TO é consultada diretamente por GET em /api/in-station/general_to/outbound/order/search com to_number, pageno a partir de 1 e count=24. O campo SPX TN corresponde a data.list[].fleet_order_id. Conferir data.total, quantity e pageno. Manter PT-BR. Consultar três TOs por vez, preservando a ordem. A cópia usa um BR por linha. Deduplicar dentro de cada TO e manter vínculos entre TOs. A soma conta esses vínculos. Consultas incompletas ficam sinalizadas.
A abertura é local. Manter o fluxo da 0.1.0 e os nomes BR-TO-vVERSÃO para a pasta e o ZIP. O cabeçalho permite arraste dentro da janela.
