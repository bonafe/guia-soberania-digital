# Implementações de referência

O guia especifica; estas implementações demonstram que a especificação é viável. Quem precisar ler o código para descobrir o significado de uma mensagem encontrou uma definição que falta no guia: abra uma pendência no guia, e não presuma o comportamento da referência.

| Perfil | Papel | Capítulos cobertos |
|---|---|---|
| [Inteligência Aberta](inteligencia-aberta.md) | Plataforma que coleta, processa, relaciona e apresenta informações; instâncias autônomas e federação | [`02-sincronizacao.md`](../02-sincronizacao.md), perfis Processamento e Federação de [`01-fundamentos.md`](../01-fundamentos.md) |
| [Ágora Digital / Ultima Ágora](ultima-agora.md) | Aplicação colaborativa, cliente autônomo, sinalização e conferência | perfis Individual, Grupo em rede local e Acesso remoto de [`01-fundamentos.md`](../01-fundamentos.md) |

## Como ler o estado de uma capacidade

Cada perfil usa quatro rótulos, e só um por capacidade:

| Rótulo | Significa |
|---|---|
| Proposta | Descrita, sem código nem decisão aceita |
| Documentada | Há documento ou decisão (ADR), sem verificação em código |
| Implementada | Há código no repositório |
| Demonstrada | Foi executada em condições reais, com evidência registrada |

Registre, junto do rótulo, o commit ou a versão avaliada e as condições do teste. Os retratos abaixo foram feitos por leitura de documentação e repositórios em 25/12/2026: nenhuma capacidade deste guia está marcada como demonstrada, porque nenhum ensaio de [`conformidade/`](../conformidade/README.md) foi executado.

## Divergências conhecidas entre fontes

A documentação das referências mostra fases distintas. Registre aqui o que foi encontrado e resolva na fonte antes de tratar o ponto como estável:

- O índice da especificação do Ágora menciona LiveKit, enquanto o README descreve WebRTC em malha.
- O roteiro geral do Inteligência Aberta lista o pacote offline como pendência, enquanto o capítulo de federação registra a etapa F1b, implementada com testes simulados.
- A documentação da extensão do PlantaTerra ainda descreve só a importação por arquivo, embora o código do aplicativo já tenha o envio direto.
