# Perfil: Ágora Digital / Ultima Ágora

Aplicação colaborativa sobre o ÚLTIMA, com espaços de trabalho persistentes, componentes conectáveis e comunicação. Pode ser hospedada por um grupo e também ser a interface reutilizável de um sistema maior (no Inteligência Aberta, o portal a incorpora em `/agora/`). Referência para os perfis Individual, Grupo em rede local e Acesso remoto de [`01-fundamentos.md`](../01-fundamentos.md).

**Avaliação:** leitura dos repositórios e da documentação consultados na conversa de 18/12/2026. A versão instalada pode divergir. Registre aqui o commit avaliado ao atualizar este perfil.

## Capacidades

| Capacidade | Rótulo | Observação |
|---|---|---|
| Espaço de trabalho persistente | Documentada | Documento colaborativo (Yjs) por trás de uma interface `StateStore` |
| Conferência por WebRTC em malha | Documentada | Contrato `ConferenceProvider`; ver divergência com LiveKit no [README](README.md) |
| STUN/TURN | Documentada em parte | `AGORA_ICE_SERVERS` anuncia servidores aos clientes; o Compose **não inicia** um TURN |
| `agora-sync` (presença, colaboração, sinalização, recepção de partes de gravação) | Documentada | Inicia no Compose junto do proxy |
| Convite por link e QR | Documentada | O QR transporta um link para o espaço; não substitui a sinalização se o Sync está inacessível |
| Áudio gravado por participante, com consentimento | Documentada | Vídeo é pendência |
| Serviço de modelo de voz (`Transcriber`, `ChoiceBackend`) | Documentada, opcional | Trocar o modelo não deve alterar notas, chat e chamada |
| Sinalização sem servidor (oferta/resposta trocadas presencialmente) | Proposta | Ver §7 de [`01-fundamentos.md`](../01-fundamentos.md) |
| Proteção adicional configurável (pós-quântica) | Proposta | Hipótese de engenharia; exige revisão especializada |

## Conformidade

| Série | Estado |
|---|---|
| A01 a A13 | Não executados. Prioridade: A05, A06, A07 e A08 (rede local, queda do Sync, ingresso sem Sync, TURN) |
| T01 a T19 | Fora do escopo deste perfil |

## Documentos de origem

- [Visão geral e contratos](https://github.com/bonafe/ultima-agora/blob/main/README.md) e [índice da especificação](https://github.com/bonafe/ultima-agora/blob/main/docs/especificacao/00-indice.md)
- [Composição da pilha](https://github.com/bonafe/ultima-agora/blob/main/docker-compose.yml), [guia de hospedagem](https://github.com/bonafe/ultima-agora/blob/main/hospedar.html) e [responsabilidades do agora-sync](https://github.com/bonafe/ultima-agora/blob/main/server/agora-sync/README.md)

## Verificações recomendadas

Medir a perda do Sync, testar a partir de duas redes, documentar um perfil com TURN e prototipar a sinalização sem servidor.
