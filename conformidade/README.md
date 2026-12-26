# Conformidade

Ensaios que uma implementação executa com código próprio contra as interfaces públicas, para provar que cumpre o guia. Cada ensaio tem uma ficha. Nenhum foi executado ainda: a coluna "Estado" das fichas de resultado em [`../referencias/`](../referencias/README.md) é o lugar de registrar o que foi provado, em qual versão e em que condições.

## Duas séries

| Série | Escopo | Capítulo | Ensaios |
|---|---|---|---|
| **A** | Autonomia do cliente, perfis de implantação, conferência, proteção e portabilidade | [`01-fundamentos.md`](../01-fundamentos.md) | A01 a A13 |
| **T** | Sincronização de aplicativos, conflitos, blobs, backup e federação | [`02-sincronizacao.md`](../02-sincronizacao.md) | T01 a T19 |

Os identificadores são estáveis: não se reaproveita nem se renumera um ID. Um ensaio de uma série pode exercitar o mesmo comportamento de outra (por exemplo A03, repetição de operação após reconectar, e T06, resposta perdida); nesse caso a implementação registra os dois resultados.

## Série A

| ID | Ensaio | Critério |
|---|---|---|
| [A01](A01.md) | Abrir o cliente preparado, com abas fechadas e rede desligada | A tarefa local prometida pode ser concluída sem baixar dependências |
| [A02](A02.md) | Desligar o backend depois de salvar uma investigação | A pessoa explora o recorte, distingue evidência de inferência e identifica itens ausentes |
| [A03](A03.md) | Alterar uma nota offline e reenviar a mesma operação após reconectar | A alteração aparece uma vez e o estado pendente é resolvido |
| [A04](A04.md) | Editar o mesmo item em dois aparelhos desconectados | O resultado segue a regra publicada de conciliação e torna conflitos relevantes visíveis |
| [A05](A05.md) | Desligar a internet e manter os serviços locais | Dois dispositivos concluem a tarefa de grupo sem depender de serviço externo oculto |
| [A06](A06.md) | Derrubar apenas o Sync durante a chamada | A interface descreve o estado de cada recurso e indica eventuais lacunas de gravação |
| [A07](A07.md) | Tentar ingresso sem Sync e repetir um convite vencido | Quando o perfil oferece esse ingresso, duas pontas autorizadas se conectam e o convite vencido falha |
| [A08](A08.md) | Bloquear o caminho direto entre redes de teste | O perfil remoto com TURN comprova a retransmissão ou apresenta falha identificável |
| [A09](A09.md) | Trocar de usuário e tentar abrir dados da conta anterior | Nenhum conteúdo indevido aparece em tela, busca ou exportação |
| [A10](A10.md) | Exigir uma proteção indisponível em uma ponta | A operação é recusada com motivo claro e sem redução silenciosa da proteção |
| [A11](A11.md) | Iniciar a pilha em máquina limpa e restaurar o backup | O perfil fica pronto com as instruções publicadas e recupera dados e identidades esperados |
| [A12](A12.md) | Substituir um provedor sem alterar os componentes consumidores | A mesma suíte pública passa e as diferenças de capacidade são informadas |
| [A13](A13.md) | Remover a origem antiga e importar o acervo permitido em outro ambiente | A análise continua legível, com versão, fontes disponíveis e limitações identificadas |

## Série T

| ID | Cenário | Critério |
|---|---|---|
| [T01](T01.md) | Aplicativo nunca associado a servidor | Criação e consulta funcionam sem rede. |
| [T02](T02.md) | Servidor indisponível com Internet ativa | A operação local funciona e fica pendente. |
| [T03](T03.md) | Fecha e abre o navegador offline | Dados e pendências persistem no armazenamento previsto. |
| [T04](T04.md) | Dois dispositivos criam registros distintos offline | Ambos convergem para os dois registros, em qualquer ordem de reconexão. |
| [T05](T05.md) | Dois escritores editam a mesma revisão | Conflito é preservado e resolvido conforme regra explícita. |
| [T06](T06.md) | Resposta se perde após persistência no servidor | Reenvio não duplica a alteração. |
| [T07](T07.md) | Lote parcialmente aceito | Só se retiram da fila operações confirmadas. |
| [T08](T08.md) | Aparelho novo | Recebe snapshot/estado inicial e continua incrementalmente, sem lacunas. |
| [T09](T09.md) | Foto nova | Viajam apenas a informação nova, suas relações e o binário faltante; o projeto não é reenviado. |
| [T10](T10.md) | Exclusão concorrente com edição | Não há perda nem ressurreição silenciosa. |
| [T11](T11.md) | Conta, escopo ou vínculo revogado offline | Próxima sincronização respeita revogação; pendência local não desaparece. |
| [T12](T12.md) | Dois domínios usando a mesma infraestrutura de sincronização | Cliente/núcleo comuns; sem um protocolo paralelo por app. |
| [T13](T13.md) | Backup produzido pela extensão | Restauração no app vazio preserva identidades e o conteúdo esperado. |
| [T14](T14.md) | Federação de recorte pessoal do NossoTreino | Só registros autorizados do aluno; nenhuma informação de outros alunos. |
| [T15](T15.md) | Duas instâncias recebem a mesma alteração por caminhos distintos | Deduplicação sem perder origem e autoria. |
| [T16](T16.md) | Aplicativo recebe alterações vindas de outra instância | Projeção e réplica local convergem dentro do recorte autorizado. |
| [T17](T17.md) | Ordem de chegada e relógios divergentes | Nenhuma edição legítima perdida por critério temporal ingênuo. |
| [T18](T18.md) | Objeto parcial, versão desconhecida ou blob faltante | Falha controlada, registro de estado e nenhuma confirmação falsa de completude. |
| [T19](T19.md) | Usuário alterna conta ou instância | Nenhum vazamento por reenvio automático de pendências de outro contexto. |

Convergência (série T) é exigida entre réplicas que possuem o mesmo conjunto de alterações e as mesmas autorizações, cessadas as novas escritas e resolvidos os conflitos. Não significa que todos os participantes vejam a mesma informação.
