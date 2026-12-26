# Perfil: Inteligência Aberta

Plataforma que coleta, processa, relaciona e apresenta informações com fontes e políticas de acesso. Referência para [`02-sincronizacao.md`](../02-sincronizacao.md) e para os perfis Processamento e Federação de [`01-fundamentos.md`](../01-fundamentos.md).

**Avaliação:** leitura dos repositórios e da documentação em 25/12/2026. Sem validação de instâncias em produção nem de aparelhos físicos. Registre aqui o commit avaliado ao atualizar este perfil.

## Núcleo

| Capacidade | Rótulo | Fonte |
|---|---|---|
| Porta genérica de entrada por aplicativo (`/entrada/<chave>/`) | Documentada | ADR 025 |
| Instância como provedor OIDC, com PKCE e escopos por entrada | Documentada | ADRs 029, 030, 031 |
| Três degraus de integração: arquivo, envio e sincronização de ida e volta | Documentada; o terceiro degrau não está implementado, segundo a especificação proposta | ADR 030 |
| Identidade global de objetos, espaços, proveniência e eventos assinados | Documentada; implementação com limitações registradas no documento de federação | ADRs 010, 011, 018 |
| Federação entre instâncias (F1b) | Implementada, com testes simulados | `federacao.md` |
| Pareamento de instâncias com convite de uso único e conferência de impressões digitais | Documentada | ADR 012 |
| Pacote offline | Divergente entre fontes (ver [README](README.md)) | `federacao.md`, roteiro geral |
| Portal incorpora o Ágora em `/agora/` | Documentada | `docs/componentes/interfaces/agora.md` |
| Limite de corpo de envio na porta atual | cerca de 5 MiB | ADR 030 |

## Aplicações de exemplo

**PlantaTerra**
- Dados operacionais locais; o exportador produz o formato `plantaterra-backup` v1.
- Na versão 94 (commit de 07/12/2026) o aplicativo passou a usar uma cópia rastreável do cliente JavaScript de entrada.
- A entrada `plantaterra.projeto` envia um projeto escolhido e as fichas de espécies que ele usa, não o backup de toda a conta.
- O servidor guarda o JSON original, materializa um artefato por projeto e por ficha de espécie e mantém projeções de plantios, linhas e histórico. O histórico derivado distingue registros que apareceram, mudaram ou desapareceram, e a data dessa comparação é a da exportação, não a do acontecimento no campo.
- A importação preserva IDs de origem, detecta conteúdo igual e não substitui um projeto por outro exportado antes. **Não é uma solução de mesclagem concorrente.**

**NossoTreino**
- A extensão declara a entrada `nossotreino.registros`, com envio por POST e leitura por GET, apoiada pela API 8 do núcleo.
- Registros individualizados por organização, aluno, tipo e ID; ainda não são artefatos pesquisáveis no Inteligência Aberta nem no Ágora.
- Medidas e fotos têm tratamento confidencial; os demais registros são restritos conforme a implementação documentada.
- Convites e vínculos limitados a um aluno. Excluir um registro no aplicativo não o exclui na instância, e não há política de replicação específica para esses dados.
- A ADR 031 relata teste de conexão e leitura em HTTPS local com dois usuários, não validação de produção em celular.

## Conformidade

| Série | Estado |
|---|---|
| A01 a A13 | Não executados |
| T01 a T19 | Não executados. T04 a T10 e T13 exigem o terceiro degrau (sincronização de ida e volta), ainda não implementado |

## Documentos de origem

Os links acompanham a evolução dos repositórios. Para auditoria reproduzível, registre também o commit da versão avaliada.

- [Manifesto e arquitetura](https://github.com/bonafe/inteligencia-aberta/blob/main/README.md) e [índice da especificação](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/especificacao.md)
- [Integração do Ágora e limites do modo offline](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/componentes/interfaces/agora.md)
- [Federação e pacote offline](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/arquitetura/federacao.md)
- ADRs: [010 federação por log assinado](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/arquitetura/decisoes/010-federacao-por-log-assinado.md), [011 política de replicação](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/arquitetura/decisoes/011-politica-de-replicacao.md), [012 controle de instâncias pares](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/arquitetura/decisoes/012-controle-de-instancias-pares.md), [015 Ágora offline-first](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/arquitetura/decisoes/015-agora-offline-first.md), [018 casos de uso pessoais](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/arquitetura/decisoes/018-federacao-casos-de-uso-pessoais.md), [025 entrada de dispositivos](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/arquitetura/decisoes/025-entrada-de-dispositivos.md), [029 provedor OIDC](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/arquitetura/decisoes/029-instancia-como-provedor-oidc.md), [030 envio de dados](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/arquitetura/decisoes/030-envio-de-dados-pelos-apps.md), [031 conexão persistente e leitura](https://github.com/bonafe/inteligencia-aberta/blob/main/docs/arquitetura/decisoes/031-conexao-persistente-e-leitura-por-apps.md)
- [Cliente JavaScript de entrada](https://github.com/bonafe/inteligencia-aberta/tree/main/clients/js/entrada-cliente)
- PlantaTerra: [commit de integração v94](https://github.com/bonafe/plantaterra/commit/e1a015964c1a6310656ee45783082ed87d2d5e3e), [exportador de projeto](https://github.com/bonafe/plantaterra/blob/main/src/html/js/db/exportador_projeto.js), [integração com servidor](https://github.com/bonafe/plantaterra/blob/main/src/html/js/integracao/servidor.js)
- Extensões: [PlantaTerra](https://github.com/bonafe/inteligencia-aberta-extensoes/blob/main/docs/plantaterra.md), [importação de artefatos](https://github.com/bonafe/inteligencia-aberta-extensoes/blob/main/ia_plantaterra/importacao.py), [NossoTreino](https://github.com/bonafe/inteligencia-aberta-extensoes/blob/main/docs/nossotreino.md)

## Verificações recomendadas

Restaurar uma investigação em ambiente limpo, verificar a cobertura do acervo e testar a federação com duas máquinas reais.
