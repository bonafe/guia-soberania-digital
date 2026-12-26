# Fundamentos de arquitetura para soberania digital

**Guia de consultoria técnica · Fernando Bonafé · 18 de dezembro de 2026 · Versão 1.0**

> A inteligência já produzida e entregue ao usuário deve sobreviver à infraestrutura que a produziu.

Imagine que o servidor desapareceu de vez. Ontem uma pessoa recebeu uma análise, abriu um grafo de relações, examinou as fontes e acrescentou notas. Hoje ela abre o navegador sem internet. **O que ela ainda consegue entender, verificar, modificar e levar consigo?** A resposta a essa pergunta deve orientar o desenho de cada projeto desde o primeiro dia.

Este capítulo orienta pessoas e agentes de desenvolvimento em qualquer repositório. É uma síntese de decisões e propostas, com exemplos tirados do ÚLTIMA, do Ágora Digital e do Inteligência Aberta, que são as implementações de referência do guia (ver [`referencias/`](referencias/README.md)). O estado de cada implementação fica nesses perfis, e a versão instalada pode divergir. O protocolo de sincronização está em [`02-sincronizacao.md`](02-sincronizacao.md).

## 1. Instrução para quem vai assessorar um projeto

Comece pelo serviço que a pessoa quer obter. Descreva a menor experiência útil que funciona de forma autônoma. Em seguida, acrescente as capacidades que dependem de outras pessoas, de uma rede ou de processamento remoto. Para cada dependência, explique o que acontece quando ela some e quando volta.

Entregue quatro coisas que possam evoluir separadamente.

| Entrega | Pergunta que precisa responder | Como demonstrar |
|---|---|---|
| **Especificação aberta** | O que uma implementação compatível precisa fazer? | Requisitos observáveis, formatos, mensagens, erros e exemplos versionados |
| **Pilha de serviços** | Quais capacidades cooperam para prestar o serviço? | Diagrama de dependências, contratos, perfis de execução e limites de confiança |
| **Implementação de referência** | Como uma combinação concreta de componentes cumpre a especificação? | Código executável, implantação reproduzível e dados de demonstração |
| **Testes de conformidade** | Como outra equipe pode provar compatibilidade usando código próprio? | Cenários reproduzíveis que exercitam as interfaces públicas |

A implementação de referência demonstra a viabilidade da especificação. Se outra equipe precisar ler o código-fonte para descobrir o significado de uma mensagem, falta uma definição no contrato. Se ela puder substituir um serviço e passar pelos mesmos testes, há evidência de interoperabilidade.

**Convenção de leitura.** “Deve” expressa um requisito recomendado para a especificação de cada projeto que adotar este guia. “Pode” indica uma opção. “Documentado” registra o que as fontes consultadas descrevem. “Proposta” identifica uma extensão a validar. Registre exceções com o motivo e o efeito para o usuário.

## 2. Como os três projetos se relacionam

| Projeto | Responsabilidade | O que outro projeto pode aproveitar |
|---|---|---|
| **ÚLTIMA / UltimaJS** | Framework de interface em JavaScript nativo, classes e CSS | Base para compor componentes leves que rodam no navegador |
| **Ágora Digital / Ultima Ágora** | Aplicação colaborativa sobre o ÚLTIMA, com espaços de trabalho persistentes, componentes conectáveis e comunicação | Interface autônoma que também pode hospedar componentes de domínio de outras soluções |
| **Inteligência Aberta** | Plataforma que coleta, processa, relaciona e apresenta informações com fontes e políticas de acesso | Serviços de domínio e componentes especializados que usam o Ágora como interface de investigação |

O Ágora ocupa duas posições. É uma solução que alguém pode hospedar para trabalhar em grupo e é também uma interface reutilizável dentro de um sistema maior. No Inteligência Aberta, o portal já incorpora o Ágora em `/agora/`. A proposta mais ampla é que o usuário continue usufruindo do conhecimento recebido ali mesmo quando o backend estiver indisponível.

### Mapa de componentes e implantação

As setas indicam uso ou troca de dados. Os blocos representam responsabilidades lógicas. A implantação de referência pode reunir várias delas no mesmo processo.

```mermaid
flowchart TD
    subgraph B["Navegador da pessoa"]
        A["Ágora Digital"] --> U["ÚLTIMA"]
        A --> D["Componentes do Inteligência Aberta"]
        A <--> L["Aplicativo em cache e dados locais"]
        D <--> L
    end
    subgraph S["Serviços acessíveis pela rede"]
        Y["agora-sync"]
        P["Portal e API de domínio"]
        O["Orquestração e processamento"]
        F["Dados, fontes e evidências"]
        P --> O
        O <--> F
        P <--> F
    end
    A <-->|"Colaboração e sinalização"| Y
    D <-->|"Consultas e resultados autorizados"| P
    A <-->|"Mídia direta quando possível"| N["Outro navegador"]
```

A divisão mais importante está entre **produzir um resultado** e **conseguir usá-lo**. Um servidor pode precisar de modelos, filas, bancos e GPU para descobrir relações. Uma vez entregues os nós, as relações, suas fontes e o componente de visualização, o navegador pode permitir que a pessoa explore aquele recorte sem repetir a análise.

## 3. O navegador como unidade autônoma

Para uma microsolução web, adote como ponto de partida uma aplicação de página única (SPA), auto-hospedável, com um núcleo útil no navegador. Especifique três momentos distintos.

1. **Primeira entrega.** Explique como obter a aplicação, seja por um servidor público, por um servidor na rede local ou por um pacote preparado para instalação. Um aparelho novo sem uma cópia precisa de uma origem acessível.
2. **Reabertura a frio.** Feche as abas, desligue a conexão com o servidor e reabra a aplicação. O cliente deve encontrar localmente o código, os estilos, os componentes e os dados autorizados necessários ao uso prometido.
3. **Continuidade.** Ao recuperar a conexão, preserve alterações locais, reconheça operações já recebidas, trate conflitos e informe quais ações dependem de nova autorização.

Na referência web, use o service worker e o cache para os recursos da aplicação. Use IndexedDB para dados estruturados persistentes, versões e operações pendentes. Verifique se fontes, módulos carregados sob demanda e outros recursos essenciais ainda dependem de uma origem externa.

### A biblioteca que fica com a pessoa

A metáfora da conversa é a biblioteca da Ágora. Cada pessoa leva uma coleção de resultados que pode consultar. O catálogo local precisa indicar o que foi baixado, o que ainda depende de consulta e a data de cada edição.

**Exemplo de contrato proposto para uma análise salva.** O usuário escolhe “Disponibilizar offline” em um grafo. O aplicativo deve dizer exatamente o que conseguiu preservar.

| Parte | O que guardar quando autorizado | Falha que o teste deve detectar |
|---|---|---|
| Conteúdo | Nós, arestas, rótulos e valores do recorte escolhido | A tela abre com identificadores que só o servidor consegue resolver |
| Apresentação | Versão compatível do componente, configuração, filtros e posição dos elementos | A pessoa tem os dados, mas perdeu a visualização |
| Evidência | Origem, autoria, data, método, versão e trechos permitidos | Uma inferência aparece como fato ou uma fonte remota parece disponível localmente |
| Permissões | Escopo, classificação, titular da cópia e limites de exportação | Uma troca de conta revela a coleção anterior |
| Continuidade | Versão do formato, última sincronização e alterações pendentes | Uma atualização apaga anotações ou duplica operações |

**Separação importante no Ágora.** O documento colaborativo pode guardar o vínculo com uma entidade. A cópia autorizada dos detalhes fica em armazenamento local separado, por pessoa e organização. Assim, compartilhar o layout de uma investigação não concede automaticamente acesso às evidências.

O armazenamento do navegador pode ser limpo ou perdido. Para sustentar a promessa de continuidade depois do encerramento definitivo de um serviço, preveja exportação e restauração verificáveis, com formatos documentados e uma forma de leitura independente da origem antiga. Teste a restauração em outro perfil. Uma referência a uma URL extinta não preserva o conteúdo.

**Limite a decidir por classe de dado.** O backend não consegue recolher imediatamente uma cópia enquanto o aparelho está desconectado. Defina quais resultados podem permanecer com o usuário, quais exigem revalidação e quais nunca devem ser gravados. Conte à pessoa o que ficou de fora antes de ela perder a conexão.

## 4. Existem vários tipos de offline

A pergunta operacional é “quais capacidades estão disponíveis aqui e agora?”. Monitore separadamente internet, comunicação entre aparelhos, serviço de sincronização, API de domínio, processamento e presença de uma cópia local utilizável.

| Cenário | O que ainda pode funcionar | O que fazer na interface |
|---|---|---|
| Sem internet, com Sync e backend na LAN | Colaboração local e serviços que dispensam dependências externas | Indicar quais fontes externas ficaram indisponíveis |
| Com internet, sem Sync | Trabalho local e consultas à API que continua acessível | Mostrar alterações pendentes e o estado real da chamada |
| Sem backend de domínio, com Sync | Notas e colaboração autorizada enquanto a sessão permitir, além do acervo local | Distinguir resultados salvos de novas consultas |
| Sem internet e sem Sync, com Wi-Fi local | Acervo individual e possíveis conexões diretas já estabelecidas | Oferecer ingresso alternativo somente se implementado |
| Sem comunicação com outros aparelhos | Leitura, exploração e edição local previstas pelo projeto | Identificar operações locais, pendentes e indisponíveis |
| Servidor encerrado definitivamente | Conteúdo preservado e recursos independentes daquela origem | Permitir exportar, restaurar ou migrar conforme a política |

Uma falha de rede não deve apagar o espaço nem prender o usuário em uma tela de carregamento. Um indicador como “Acervo disponível · 3 edições pendentes · chamada desconectada” permite decidir o que fazer.

### Sequência UML proposta para salvar e retomar

```mermaid
sequenceDiagram
    actor P as Pessoa
    participant A as Aplicação
    participant L as Acervo local
    participant B as Backend
    P->>A: Guardar análise para uso offline
    A->>B: Solicitar recorte e política de retenção
    B-->>A: Resultado, versão, fontes e limites
    A->>L: Gravar conteúdo permitido e manifesto
    L-->>A: Confirmar itens persistidos
    A-->>P: Mostrar cobertura e itens ausentes
    Note over P,B: A pessoa reabre a aplicação sem servidor
    P->>A: Abrir análise e acrescentar nota
    A->>L: Ler recorte e registrar edição
    A-->>P: Mostrar versão salva e edição pendente
    opt Serviço acessível novamente
        A->>B: Revalidar acesso e enviar operação identificada
        alt Operação aceita ou já aplicada
            B-->>A: Confirmar versão
            A->>L: Marcar operação como concluída
        else Conflito ou permissão alterada
            B-->>A: Informar impedimento
            A-->>P: Explicar opções permitidas
        end
    end
```

A fila depende da natureza da ação. Uma nota pode aguardar sincronização. Uma ordem para remover um modelo de uma máquina remota pode perder o sentido minutos depois. Para essa ordem, prefira falhar imediatamente e exigir uma nova decisão. O controle de pares do Inteligência Aberta já documenta essa escolha.

## 5. O backend como pilha completa e orquestrada

O projeto que agrega serviços deve entregar uma forma reproduzível de colocar **toda a pilha do perfil escolhido** em funcionamento. Quem instala precisa saber o que recebe, quais serviços externos ainda são necessários e como verificar se o conjunto está pronto. Um projeto pequeno pode ter um único serviço. Um projeto maior pode compor pilhas que já funcionam sozinhas.

**Duas responsabilidades de orquestração.** A implantação inicia processos, prepara volumes, executa migrações e acompanha a saúde dos serviços. A aplicação coordena o trabalho de domínio, como coletar uma fonte, extrair informações, chamar um modelo, registrar evidências e devolver uma análise. Documente as duas sequências.

### Perfis sugeridos para novos projetos

| Perfil | Entrega mínima | Prova de funcionamento |
|---|---|---|
| Individual | Cliente autônomo e recursos locais preparados | Reabrir e trabalhar sem contato com o servidor |
| Grupo em rede local | Cliente, identidade adequada ao grupo, sincronização e sinalização locais | Duas pessoas colaboram com a internet desligada |
| Acesso remoto | Serviços do grupo, configuração pública segura e apoio à conectividade conforme o serviço | Acessar a partir de duas redes e testar o caminho de retransmissão quando aplicável |
| Processamento | APIs, filas, trabalhadores, modelos e persistência exigidos pelo domínio | Receber um resultado rastreável e continuar a consultá-lo ao parar o processamento |
| Federação | Instâncias autônomas, identidade, políticas e intercâmbio | Verificar origem, aplicar regras dos dois lados e rejeitar uma transferência indevida |

Os perfis são propostas combináveis. O projeto declara quais oferece. O manual deve identificar se cada serviço vem incluído, é opcional, é fornecido externamente ou ainda está em estudo.

**Contrato operacional da implementação de referência**

- Publique uma entrada de inicialização por perfil, com configuração de exemplo, versões compatíveis, portas, volumes e dependências externas.
- Gere ou solicite segredos na instalação. Separe demonstração de produção. Uma configuração que concede acesso a qualquer visitante deve ficar restrita ao ambiente de demonstração.
- Valide pré-requisitos e prontidão. Um contêiner em execução ainda pode estar aguardando dados, migração ou modelo.
- Mostre como reiniciar sem perder estado, atualizar, recuperar a versão anterior quando possível e restaurar um backup em máquina limpa.
- Interrompa cada serviço em teste. Registre o efeito visível, a estratégia de recuperação e como provar que nenhum trabalho foi perdido ou duplicado.

**Exemplo concreto.** O Compose do Ágora consultado na conversa inicia a aplicação com proxy e o `agora-sync`. O serviço de modelo é opcional. A variável `AGORA_ICE_SERVERS` permite anunciar servidores STUN/TURN aos clientes. Aquele Compose não inicia um TURN. Se o perfil remoto prometer retransmissão, inclua o serviço ou declare como obter, configurar e testar um provedor externo.

## 6. Peças substituíveis e contratos pequenos

Crie uma interface quando duas implementações precisarem cumprir o mesmo papel ou quando uma dependência externa precisar ficar isolada. Descreva entradas, saídas, eventos, permissões, versões, tratamento de erros e comportamento na ausência do serviço. Preserve as diferenças relevantes entre provedores por meio de capacidades declaradas.

### Diagrama UML de classes e interfaces

As interfaces de conferência e de estado vêm do desenho documentado do Ágora. As interfaces de convite e proteção adicional abaixo são propostas. As classes ilustram responsabilidades, sem pretensão de reproduzir nomes internos do código.

```mermaid
classDiagram
    class Aplicacao
    class ConferenceProvider {
        <<interface>>
        entrar()
        sair()
    }
    class StateStore {
        <<interface>>
        ler()
        aplicar()
    }
    class InvitationChannel {
        <<interface>>
        emitir()
        receber()
    }
    class CryptoProvider {
        <<interface>>
        capacidades()
        proteger()
        verificar()
    }
    Aplicacao ..> ConferenceProvider
    Aplicacao ..> StateStore
    Aplicacao ..> InvitationChannel
    Aplicacao ..> CryptoProvider
    ConferenceProvider <|.. MalhaWebRTC
    ConferenceProvider <|.. ConferenciaComSFU
    StateStore <|.. DocumentoYjs
    InvitationChannel <|.. CodigoVisual
    InvitationChannel <|.. SinalSonoro
    CryptoProvider <|.. ProtecaoAdicional
```

No Ágora, a mesma ideia aparece em `Transcriber` para transcrição e `ChoiceBackend` para escolha assistida de comandos. Ao trocar o modelo de voz, os componentes de notas, chat e chamada devem continuar falando os mesmos contratos.

**Exemplo de revisão.** Se o botão “Entrar” cria diretamente uma conexão WebRTC, escolhe o método de convite e decide a política de proteção, três decisões independentes ficaram presas à interface. Faça o botão solicitar o ingresso. O serviço de aplicação verifica a política, escolhe os provedores compatíveis e devolve um estado que a tela sabe representar.

## 7. Ingresso, conexão e confiança

Na conversa, a pergunta “precisa mesmo ser um QR Code?” levou a um requisito transversal. **O convite deve poder circular por diferentes meios.** Defina primeiro a informação que precisa chegar à outra ponta. Depois escolha como transportá-la.

| Etapa | Pergunta | Possibilidades |
|---|---|---|
| Descoberta | Como saber que existe uma sessão ou um par? | Lista local, link, anúncio por serviço auxiliar, apresentação presencial |
| Convite | Como manifestar a intenção de receber alguém? | Código digitável, QR, arquivo ou sinal sonoro |
| Sinalização | Como trocar os parâmetros necessários à conexão? | Sync disponível ou troca direta de mensagens por um canal alternativo |
| Verificação | Como confirmar quem está na outra ponta? | Conferência de identidade por canal independente e confirmação explícita |
| Autorização | Quais ações essa pessoa ou instância pode executar? | Papel, prazo, escopo e regras locais |
| Transporte | Por onde circulam os dados após o ingresso? | Conexão direta, retransmissor ou serviço de aplicação |

A analogia com o botão WPS inspira uma **janela temporária de ingresso**. A pessoa abre a janela, observa quem solicita acesso, confirma e a janela se fecha. Um som pode alcançar vários aparelhos. Defina se a intenção é convidar um grupo ou apenas uma pessoa. Receber o sinal, por si só, não identifica o participante.

### Dois navegadores no mesmo Wi-Fi, sem internet e sem Sync

**Proposta para experimentar no Ágora.** Ambos já têm a aplicação disponível. A rede permite comunicação entre clientes. Uma página web comum não deve depender de varrer a rede ou escutar livremente anúncios multicast. O desenho abaixo usa uma troca presencial para iniciar uma conexão nova.

```mermaid
sequenceDiagram
    participant A as Navegador A
    participant C as Canal presencial
    participant B as Navegador B
    A->>A: Abrir janela e preparar oferta
    A->>C: Oferta e candidatos de conexão
    C->>B: Ler mensagem inicial
    B->>B: Avaliar convite e preparar resposta
    B->>C: Resposta e candidatos de conexão
    C->>A: Ler resposta
    A->>B: Testar conectividade
    B-->>A: Confirmar caminho disponível
    Note over A,B: Verificar identidade e permissões
    A->>B: Trocar apenas conteúdo autorizado
```

Uma oferta e uma resposta WebRTC descrevem a sessão, os parâmetros de negociação e as impressões digitais dos certificados. Os candidatos ICE indicam possíveis caminhos de rede e podem ser enviados junto com a descrição ou em mensagens adicionais. Para uma demonstração presencial, aguardar a coleta dos candidatos de cada lado simplifica a troca. Meça o tamanho real antes de prometer que tudo caberá em um único QR ou em poucos segundos de áudio.

**Distinção prática.** O QR de convite documentado no Ágora transporta um link para o espaço. Se o link aponta para um Sync inacessível, escaneá-lo não substitui a sinalização. A negociação bidirecional acima é uma extensão proposta. Em uma sessão já conectada, um participante poderia apresentar outros pares se essa função e suas permissões fossem implementadas.

O pareamento de servidores do Inteligência Aberta resolve outro problema. A documentação descreve convite de uso único, aceite, estado pendente e conferência das impressões digitais pelos administradores. Entrar em uma sala não deve conferir ao participante poderes de administração sobre uma máquina.

## 8. Conferência, distribuição e gravação

| Função | Papel no desenho discutido |
|---|---|
| `agora-sync` | Coordena presença, colaboração e sinalização. Também recebe partes das gravações autorizadas |
| WebRTC em malha | Cada navegador mantém uma conexão com cada outro participante da chamada |
| STUN e TURN | STUN auxilia a descobrir endereços observados pela rede. TURN oferece um caminho de retransmissão quando necessário |
| SFU | Alternativa de escala que recebe fluxos e encaminha seletivamente aos participantes |
| Media over QUIC (MoQ) | Opção de pesquisa para distribuição por publicação, assinatura e retransmissores |
| Multicast IP | Possibilidade de distribuição em infraestrutura controlada, sem pressupor acesso direto pelas páginas web comuns |

**Como decidir quando mudar a topologia.** Numa malha completa com dez pessoas há 45 pares de conexão. Quem publica vídeo para todos pode enviar nove cópias do fluxo. Meça upload por participante, CPU, atraso, perda e uso de bateria em celulares. Compare com uma SFU usando o mesmo cenário. A presença de TURN resolve uma questão de alcance e preserva a multiplicação de conexões da malha.

**Como testar a queda do Sync.** Com uma chamada ativa, interrompa o Sync sem derrubar a LAN. Verifique separadamente mídia, chat, novos ingressos, renegociação e envio das gravações. A conexão direta já negociada pode sobreviver enquanto o caminho existir e a aplicação a mantiver aberta. Registre o comportamento observado na versão testada.

**Gravar é outro fluxo.** Na referência documentada, cada navegador grava o próprio áudio com consentimento e envia partes ao servidor. A gravação de vídeo aparece como pendência. Se o envio cair, a tela deve distinguir o que foi capturado, o que foi confirmado pelo servidor e o que pode se perder. Para oferecer retomada, especifique armazenamento temporário permitido, identificação e ordem das partes, confirmação, descarte e tratamento de lacunas.

## 9. Proteção configurável e evolução tecnológica

Separe a política exigida pelo espaço das capacidades oferecidas pelo navegador e pelos provedores. A chave para ligar ou desligar uma camada adicional de proteção deve indicar exatamente qual camada muda. Mantenha as garantias obrigatórias do transporte.

| Política proposta | Se o recurso adicional estiver indisponível |
|---|---|
| Proteção básica do projeto | Prosseguir somente quando as garantias mínimas forem atendidas |
| Proteção adicional preferida | Usar o modo alternativo expressamente permitido e informar o modo efetivo |
| Proteção adicional obrigatória | Impedir a operação afetada e explicar a incompatibilidade |

Para requisitos pós-quânticos, avalie separadamente HTTPS e sinalização, negociação de chaves da mídia, autenticação dos participantes, canal de dados, gravações e arquivos persistidos. Um resultado positivo em uma camada não comprova as outras. Registre o que foi efetivamente negociado quando observável. Se o requisito obrigatório não puder ser comprovado, apresente esse limite.

A conversa levantou o uso de uma troca híbrida de chaves. Trate-a como hipótese de engenharia a validar com protocolos e bibliotecas revisados, testes entre plataformas e revisão especializada. Este guia não fixa uma versão de navegador nem presume disponibilidade universal. A troca por QR ou som transporta informações e exige uma decisão própria sobre autenticidade e repetição de convites.

## 10. Testes de aceitação

Os ensaios reutilizáveis A01 a A13 ficam em [`conformidade/`](conformidade/README.md), uma ficha por ensaio. Selecione os cenários aplicáveis ao perfil declarado. Guarde a versão do cliente e dos serviços, as condições de rede, os passos, o resultado observado e a evidência. Marque explicitamente o que não foi testado.

## 11. Roteiro para entregar a um consultor ou agente de desenvolvimento

Copie o bloco abaixo junto com este guia e indique o repositório e o objetivo da revisão.

> Analise o projeto à luz dos fundamentos de arquitetura deste documento. Comece pela experiência que precisa sobreviver à perda do servidor. Identifique separadamente a especificação, a pilha lógica, a implementação de referência e as provas de conformidade.
>
> Leia os contratos, as decisões arquiteturais, o código, os arquivos de implantação e os testes relevantes. Para cada capacidade, registre se está proposta, documentada, implementada ou demonstrada. Aponte os arquivos e versões que sustentam a conclusão. Quando faltar evidência, indique como obtê-la.
>
> Desenhe o mapa de componentes e implantação, uma sequência normal e uma sequência de falha e recuperação. Mostre onde os dados vivem, quem pode acessá-los, o que atravessa a rede e qual parte pode ser substituída. Use UML em Mermaid quando a relação se beneficiar de um diagrama de classes, sequência ou estados.
>
> Proponha a menor alteração que torne uma promessa verificável. Priorize riscos de perda de trabalho, exposição de dados e dependências que impeçam o uso autônomo. Preserve contratos compatíveis e explique migrações necessárias. Evite impor uma tecnologia da referência a projetos que possam cumprir o mesmo contrato de outra forma.
>
> Entregue um diagnóstico, uma lista ordenada de decisões, testes de aceitação e lacunas de documentação. Separe recomendações transversais de necessidades exclusivas do domínio. Indique quais testes foram executados e quais continuam pendentes.

### Ficha de decisão arquitetural para cada mudança

O modelo para copiar está em [`decisoes/modelo.md`](decisoes/modelo.md).

| Campo | Preencher com |
|---|---|
| Identificação | Projeto, versão, responsável, data e estado da decisão |
| Promessa | O que a pessoa conseguirá fazer e em quais condições |
| Contrato | Operações, formatos, versões, permissões e erros observáveis |
| Autonomia | O que permanece disponível sem internet, sem Sync, sem backend e sem pares |
| Persistência | Dados locais, retenção, portabilidade, recuperação e tratamento de exclusão |
| Implementação de referência | Componentes concretos, dependências e comando de inicialização |
| Alternativas | Outras implementações possíveis e consequências de cada escolha |
| Evidência | Testes aplicáveis, resultados, limitações e condição para revisar a decisão |

---

**Pergunta final de revisão** — Se amanhã outra equipe implementar a pilha inteira com tecnologias diferentes, ela conseguirá atender ao mesmo cliente? E se nenhuma equipe continuar operando a pilha, o que a pessoa ainda conseguirá fazer com aquilo que já recebeu?
