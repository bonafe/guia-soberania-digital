# Guia para soberania digital

> A inteligência já produzida e entregue ao usuário deve sobreviver à infraestrutura que a produziu.

Especificações gerais para projetos web que continuam úteis sem o servidor: o cliente funciona offline, o dado fica na mão da pessoa, as peças são substituíveis e a sincronização e a federação seguem regras que outra equipe consegue implementar e testar.

O guia entrega quatro coisas que evoluem separadamente: especificação aberta, pilha de serviços, implementação de referência e testes de conformidade. Ele não depende de uma tecnologia específica; as implementações de referência mostram **uma** forma de cumprir o contrato.

## Conteúdo

| Onde | O que há |
|---|---|
| [`01-fundamentos.md`](01-fundamentos.md) | Autonomia do navegador, tipos de offline, pilha orquestrada, contratos pequenos, ingresso e confiança, conferência, proteção configurável |
| [`02-sincronizacao.md`](02-sincronizacao.md) | Sincronização de aplicativos e federação: identidade, revisões, conflitos, blobs, backup reconstruível (proposta) |
| [`conformidade/`](conformidade/README.md) | Ensaios A01–A13 e T01–T19, uma ficha por ensaio |
| [`decisoes/`](decisoes/README.md) | Modelo de ficha de decisão e decisões aceitas |
| [`referencias/`](referencias/README.md) | Perfis das implementações de referência: [Inteligência Aberta](referencias/inteligencia-aberta.md) e [Ágora Digital](referencias/ultima-agora.md) |
| [`glossario.md`](glossario.md) | Português ↔ inglês |
| [`AGENTS.md`](AGENTS.md) | Como pessoas e agentes devem usar o guia |

## Estado

Versão 0.1, proposta. Os capítulos foram escritos em dezembro de 2026 a partir da documentação das referências, **sem executar nenhum ensaio de conformidade**. Cada capacidade é marcada como proposta, documentada, implementada ou demonstrada ([`referencias/`](referencias/README.md)), e nada neste guia deve ser lido como demonstrado.

## Convenção de leitura

“Deve” expressa um requisito recomendado para a especificação de cada projeto que adotar o guia. “Pode” indica uma opção. Registre exceções com o motivo e o efeito para o usuário.

## Idioma

Português, com [glossário](glossario.md) em inglês.

## Licença

A definir. Enquanto não houver arquivo `LICENSE`, valem os direitos autorais padrão.
