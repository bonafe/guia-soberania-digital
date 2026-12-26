# Glossário português ↔ inglês

Termos normativos e técnicos usados no guia, com o equivalente em inglês para quem implementar a partir de outro idioma. “Deve” corresponde a *should* (requisito recomendado, não o *must* da RFC 2119) e “pode” a *may*, conforme a convenção de [`01-fundamentos.md`](01-fundamentos.md).

| Português | English | Observação |
|---|---|---|
| aplicação de página única (SPA) | single-page application | Cliente que roda no navegador |
| autonomia / offline-first | offline-first | O núcleo útil funciona sem rede |
| reabertura a frio | cold reopen | Fechar abas, desligar o servidor e abrir de novo |
| acervo local | local library / local store | Dados autorizados que ficam com a pessoa |
| manifesto | manifest | Lista do que foi preservado e do que ficou de fora |
| implementação de referência | reference implementation | Demonstra viabilidade; não é a especificação |
| testes de conformidade | conformance tests | Séries A e T em [`conformidade/`](conformidade/README.md) |
| perfil (de implantação) | (deployment) profile | Individual, grupo em rede local, acesso remoto, processamento, federação |
| sinalização | signaling | Troca de parâmetros para estabelecer uma conexão |
| malha (WebRTC) | mesh | Cada participante conectado a cada outro |
| SFU | selective forwarding unit | Recebe fluxos e os encaminha seletivamente |
| STUN / TURN | STUN / TURN | Descoberta de endereço / retransmissão |
| janela de ingresso | join window | Intervalo em que a pessoa aceita pedidos de entrada |
| alteração de domínio | domain change | Criação, revisão, associação ou retratação de um objeto |
| revisão | revision | Estado versionado ou contribuição imutável de um objeto |
| revisão-base | base revision | Revisão conhecida em que a alteração se apoia |
| alteração concorrente | concurrent change | Duas alterações sem relação causal entre si |
| conflito | conflict | Alterações concorrentes incompatíveis, preservadas e resolvidas por nova revisão |
| idempotência | idempotency | Repetir a operação com o mesmo ID não duplica o efeito |
| cursor | cursor | Marca opaca de até onde as alterações foram confirmadas |
| pendência | pending operation / outbox entry | Alteração local ainda não confirmada |
| artefato | artifact | Registro com significado e identidade próprios |
| projeção | projection | Visão reconstruível para consulta (mapa, histórico, índice) |
| espaço | space | Recorte de participação e política de acesso e replicação |
| instância | instance | Nó autônomo da plataforma |
| federação | federation | Intercâmbio entre instâncias independentes, com regras |
| retratação | retraction | Marcar um registro como retirado, sem apagar sua história |
| blob | blob | Conteúdo binário verificável por hash (foto, anexo) |
| base inicial / snapshot | snapshot | Estado consistente que um dispositivo novo recebe |
| ida e volta (round-trip) | round-trip | Criar, sincronizar, gerar backup, restaurar e comparar |
| proveniência | provenance | Autoria, origem, data e método de um dado |
| titular | data subject / owner | A quem o dado se refere; não é o mesmo que o autor |
| proteção adicional | additional protection | Camada acima do mínimo exigido pelo transporte |
| ficha de decisão arquitetural | architecture decision record (ADR) | Modelo em [`decisoes/modelo.md`](decisoes/modelo.md) |
