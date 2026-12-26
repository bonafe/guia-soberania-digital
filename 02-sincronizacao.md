# Sincronização de aplicativos offline-first e federados

**Estado:** proposta para discussão; não é uma especificação aprovada nem implementada.
**Escopo:** aplicativos autônomos, extensões de domínio, sincronização, federação e reconstrução de backups.
**Exemplos de aplicações:** PlantaTerra (agrofloresta) e NossoTreino (treino físico).
**Implementação de referência:** [Inteligência Aberta](referencias/inteligencia-aberta.md).

> As propostas deste capítulo precisam ser confrontadas com o código e as decisões das implementações de referência antes de virar requisito. O capítulo não pede a implementação imediata de todas as funcionalidades. Os termos “deve” e “pode” seguem a convenção de [`01-fundamentos.md`](01-fundamentos.md). Termos em inglês estão no [glossário](glossario.md).

## 1. Motivação

Os aplicativos que adotam este guia devem nascer autônomos. Uma aplicação web estática (SPA), como PlantaTerra ou NossoTreino, deve ser capaz de registrar e consultar dados locais sem depender de uma conta, de um servidor disponível ou de conexão com a Internet.

A conexão opcional a uma instância de uma plataforma que implemente este guia amplia essa autonomia: os registros passam a integrar um acervo de conhecimento, podem ser recuperados em outros dispositivos, correlacionados com outros domínios e replicados segundo as regras de federação.

Contudo, enviar periodicamente o backup inteiro do aplicativo não resolve satisfatoriamente a colaboração offline. Se dois dispositivos modificarem cópias de um projeto isoladamente, a substituição de um backup pelo mais recente pode apagar contribuições legítimas. Além disso, a unidade adequada para restaurar um aplicativo pode ser grande demais para ser a unidade de conhecimento, transferência ou controle de acesso.

### Exemplos motivadores

- Uma execução de exercício registrada no NossoTreino constitui um acontecimento na vida de uma pessoa. O interesse pessoal nesse acontecimento é diferente do interesse operacional da academia no cadastro e na gestão de todos os alunos.
- No PlantaTerra, cadastrar uma planta numa linha de plantio, registrar uma observação sobre ela e fotografá-la são ações significativas. Não deveriam exigir o reenvio do projeto inteiro da propriedade.
- Duas pessoas da mesma família podem registrar alterações distintas no mesmo sistema agroflorestal (SAF) de uma propriedade, em dispositivos desconectados. Quando ambos voltarem a ter conexão, suas contribuições devem ser combinadas sem perda.
- Uma mesma pessoa pode usar dois dispositivos offline e, posteriormente, sincronizá-los com a sua instância. Não deve ter de escolher qual dispositivo detém o único backup válido.
- A instância pode estar na rede local, ser acessível por VPN ou estar exposta à Internet via HTTPS. O modelo de dados e de sincronização não deve mudar conforme a topologia de rede.

## 2. Situação das implementações de referência

O estado de cada implementação (o que está proposto, documentado, implementado ou demonstrado) é registrado nos perfis de [`referencias/`](referencias/README.md), e não neste capítulo. Em resumo, no momento da consulta (25/12/2026, aos repositórios, sem validar instâncias em produção nem aparelhos físicos):

- aplicativos de exemplo enviam hoje um projeto inteiro ou registros individuais, por importação de arquivo ou envio direto;
- a importação preserva identidades de origem e detecta conteúdo igual, mas **não resolve alterações concorrentes**: um backup mais recente não pode ser tratado como vencedor;
- existe uma plataforma com identidade de objetos, espaços, proveniência, eventos assinados e regras de replicação para federação entre instâncias.

**Lacuna que este capítulo endereça:** falta um contrato integrado que transforme alterações offline de aplicativos em conhecimento sincronizável e, quando autorizado, federável, com tratamento explícito da concorrência. O contrato deve reaproveitar as abstrações de identidade, espaço, proveniência e política que a plataforma já tem, e não criar um mecanismo de integração isolado por aplicativo.

## 3. Princípios propostos

1. **Autonomia local.** O aplicativo funciona sem a plataforma e registra primeiro no dispositivo. A indisponibilidade da instância não impede a atividade principal.
2. **Integração opcional.** O usuário escolhe se, quando, para qual instância e para qual espaço conecta seus dados.
3. **Identidade antes da conexão.** Objetos podem receber identificadores estáveis no dispositivo offline; a primeira sincronização não muda sua identidade.
4. **Conhecimento granular.** A unidade de conhecimento é definida pelo significado, pela identidade e pela independência de acesso, atualização e compartilhamento, não pelo tamanho de uma tabela ou backup.
5. **Sincronização bidirecional e incremental.** Alterações são enviadas e recebidas; não se substitui a base inteira a cada registro.
6. **Preservação das contribuições.** Alterações independentes produzidas offline são combinadas. Conflitos reais são tratados explicitamente e não ocultados por sobrescrita.
7. **Proveniência.** A autoria, o dispositivo de origem, a data informada de ocorrência e o momento de recebimento são distinções importantes.
8. **Escopo explícito.** Autor, titular do dado, organização, espaço compartilhado e dispositivos autorizados não são conceitos intercambiáveis.
9. **Federação única.** Máquinas próprias e instâncias de terceiros utilizam o mecanismo de federação existente, com políticas distintas. Não deve surgir um segundo protocolo de federação específico por domínio.
10. **Backups reconstruíveis.** Uma extensão deve poder recompor um backup interoperável com seu aplicativo a partir do conjunto autorizado e completo dos registros necessários.
11. **Simplicidade evolutiva.** Inicialmente, priorizar um protocolo comum e regras de convergência simples, verificáveis e determinísticas. Tecnologias mais sofisticadas só entram diante de necessidades demonstradas.

## 4. Três granularidades independentes

| Granularidade | Pergunta | Exemplos |
|---|---|---|
| Conhecimento | Qual informação possui significado próprio? | Sessão de treino, execução de exercício, plantio, observação, fotografia. |
| Sincronização | Qual alteração precisa ser transmitida? | Criação de um registro, revisão de um atributo, retratação, inclusão de uma foto. |
| Backup/exportação | Qual conjunto é necessário para restaurar ou transportar uma aplicação? | Projeto completo, todos os treinos autorizados, fichas necessárias, arquivos binários e demais dependências restauráveis. |

Uma unidade enviada pode conter várias alterações. Um artefato pode sofrer muitas revisões. Um backup pode reunir muitos artefatos e registros de apoio. Essas três unidades não precisam coincidir.

### 4.1 Critério para um artefato independente

É candidato a artefato de interação/inteligência o registro que possui significado no mundo da pessoa ou da organização, identidade própria e utilidade independente para consulta, relacionamento, auditoria, compartilhamento ou atualização.

Não se exige que cada linha de banco local, cada clique ou cada dado derivado seja um artefato. Entretanto, incorporar todos os registros a um único artefato de projeto dificulta a correlação, o acesso seletivo e a federação granular.

A criação de um artefato também não torna toda afirmação nele uma verdade verificada. O sistema deve distinguir observações atribuídas aos autores, evidências, alegações, fatos estabelecidos e resultados derivados, aproveitando o modelo já existente.

### 4.2 Exemplos de modelagem inicial (a validar)

**PlantaTerra**

- Projeto/propriedade: entidade agregadora, identidade estável.
- SAF e linha: entidades de contexto com referências ao projeto e geometria própria.
- Registro de plantio: unidade identificável que referencia SAF, linha, posição, espécie e quantidade. Pode representar um conjunto de mudas, não necessariamente uma planta individual.
- Planta individual: entidade distinta quando a aplicação efetivamente realiza identificação individual.
- Observação: acontecimento independente, referenciando o plantio ou a planta, com conteúdo, autor e data.
- Fotografia: artefato/documento de mídia ou evidência com identidade e conteúdo próprios, associado à observação e ao objeto observado.
- Ficha botânica: conhecimento de referência com identidade e proveniência; alterações na ficha não significam que um plantio aconteceu.

Um projeto pode permanecer um artefato agregador, mas sua representação não deve ser a única fonte de cada observação. A visão de todo o projeto é uma composição dos elementos autorizados.

**NossoTreino**

- Aluno/praticante: pessoa ou referência à pessoa, com acesso controlado.
- Plano de treinamento: entidade prescritiva e editável; não comprova que o exercício foi executado.
- Sessão realizada: acontecimento pessoal com início/fim, quando informados.
- Execução de exercício: registro de atividade, associado à sessão, com séries, repetições, carga ou outras medidas pertinentes.
- Medição corporal, foto e avaliação: registros distintos, sensíveis, com suas próprias restrições.

A granularidade de séries e repetições ainda deve ser decidida: elas podem ser atributos da execução enquanto não houver necessidade de identidade e compartilhamento independentes.

## 5. Modelo conceitual comum

| Conceito | Responsabilidade |
|---|---|
| Aplicativo | Interface, regras de domínio e operação offline. |
| Réplica local | Conjunto de registros e alterações disponíveis em um dispositivo, por conta e espaço autorizados quando conectado. |
| Entidade/artefato | Objeto identificado e semanticamente significativo. |
| Alteração de domínio | Criação, revisão, associação, retratação ou outra mudança explícita em um objeto. |
| Revisão | Estado versionado do objeto ou contribuição imutável, identificado e vinculado à sua base causal. |
| Projeção | Visão reconstruível para consulta e operação: mapa, matriz do SAF, histórico de treino, grafo, índice de busca. |
| Espaço | Recorte de associação, participação e política de acesso/replicação. |
| Instância | Nó autônomo da plataforma que recebe, valida, conserva, projeta e replica dados autorizados. |
| Blob | Conteúdo binário verificável por hash, como foto; metadados e vínculos são tratados separadamente. |
| Backup | Serialização de um conjunto suficiente de dados, dependências e seus metadados para restauração, em certo ponto de consistência. |

O projeto de domínio não é obrigatoriamente igual ao espaço federado. O projeto representa a propriedade ou atividade; o espaço representa o recorte de colaboração/replicação. Um projeto pode ser associado a espaços diferentes, e uma regra pode selecionar apenas parte de seus artefatos autorizados.

Um artefato recebido de um aplicativo é autenticado e validado antes da projeção. Quando necessário, ele passa a ser representado no mecanismo de eventos federáveis do núcleo da plataforma. O diário operacional, a auditoria e o log de conhecimento/federação permanecem distintos.

## 6. Arquitetura

```mermaid
flowchart TB
  subgraph A["Dispositivo A · pessoa 1"]
    APP1["SPA"] <--> DB1["Dados locais + pendências"]
  end
  subgraph B["Dispositivo B · pessoa 2"]
    APP2["SPA"] <--> DB2["Dados locais + pendências"]
  end
  subgraph I["Instância da plataforma"]
    API["Entrada e leitura autorizadas"]
    CORE["Contrato comum de sincronização"]
    EXT["Extensões de domínio"]
    EV["Eventos / versões / artefatos"]
    BIN["Blobs por hash"]
    PJ["Projeções e visões"]
    BACK["Exportação / backup"]
    FED["Federação + políticas existentes"]
    API <--> CORE
    CORE <--> EXT
    EXT <--> EV
    EXT <--> BIN
    EV --> PJ
    EV --> BACK
    BIN --> BACK
    EV <--> FED
    BIN <--> FED
  end
  DB1 <-->|"alterações e confirmações"| API
  DB2 <-->|"alterações e confirmações"| API
  FED <-->|"só o permitido"| P["Outra instância"]
```

O diagrama é conceitual; não pressupõe a criação de todos esses componentes como serviços separados.

### 6.1 Divisão de responsabilidades

- **Cliente genérico (JavaScript vanilla):** autenticação, vínculo de dispositivo, transporte, protocolo de sincronização, paginação, cursores, fila/reenvio e integração com armazenamento local, conforme capacidades negociadas. Deve ser um módulo comum, independente do domínio, reutilizável por cópia rastreável ou outro meio que a implementação documente. A implementação de referência está em [`referencias/inteligencia-aberta.md`](referencias/inteligencia-aberta.md).
- **Aplicativo:** produz alterações semânticas, persiste sua base local, mantém referências, apresenta conflitos e aplica as mudanças do domínio.
- **Núcleo:** autentica, valida permissões, identifica versões do protocolo, confirma alterações duráveis, coordena a interface das extensões e fornece as primitivas de federação.
- **Extensão:** declara tipos e esquema, valida o conteúdo, resolve ou expõe conflitos de domínio, promove registros a artefatos quando cabível, cria projeções e monta backups compatíveis.
- **Federação:** transporta eventos, relações e blobs segundo as políticas existentes, sem incorporar regras específicas de treino e agrofloresta.

A extensão não precisa ser uma cópia completa do aplicativo. A especificação dos formatos, as regras de serialização, os validadores e vetores de teste devem ser compartilháveis. Onde as linguagens permitirem, compartilhar implementação; caso contrário, manter um contrato comum e testes de conformidade, evitando duas definições independentes do formato.

## 7. Fluxo de sincronização

### 7.1 Operação offline

1. O aplicativo gera localmente um ID permanente para cada objeto novo e um ID distinto para cada alteração.
2. Salva a alteração na base local e uma pendência de envio na mesma transação local (ex.: IndexedDB), evitando salvar o dado e esquecer de sincronizá-lo.
3. A interface mostra o resultado imediatamente. O aplicativo não depende de resposta remota.
4. A pendência contém o necessário para enviar a alteração novamente, mesmo depois de fechar e reabrir o aplicativo.
5. O aplicativo diferencia, pelo menos: local, pendente, sincronizado, rejeitado e em conflito.

Uma aplicação ainda não conectada deve permitir uso inteiramente local e vinculação posterior por escolha do usuário. A associação dos dados antigos à conta, ao titular e ao espaço deve ser explicitamente confirmada. Trocar de conta ou servidor não deve reenviar tudo automaticamente.

### 7.2 Reconexão e intercâmbio

1. O aplicativo tenta conectar à instância configurada. Se necessário, renova ou restabelece sua autenticação (a referência usa OIDC com PKCE; ver o perfil).
2. Confere o contexto autorizado de conta, organização, espaço e domínio e as versões compatíveis do contrato.
3. Obtém alterações remotas desde o último cursor confirmado e envia pendências; as duas direções devem funcionar sem depender de uma ordem fixa que cause perda.
4. A instância valida autorização, identidade, schema, referências, dependências e política. Registra alterações aceitas de modo durável e idempotente, retornando confirmação individual e um resultado explícito.
5. O aplicativo aplica as alterações remotas de modo transacional, preserva as locais ainda não aceitas e avança o cursor apenas quando o lote correspondente estiver persistido.
6. Pendências são removidas somente depois da confirmação durável correspondente. Um envio cuja resposta se perde é repetido com o mesmo ID.
7. Se houver dados adicionais, páginas, dependências ou alterações pendentes, o ciclo continua até alcançar um estado atualizado naquele momento.

**Idempotência:** a repetição do mesmo ID com o mesmo conteúdo não duplica a operação. Se o mesmo ID for reapresentado com conteúdo diferente, a instância deve rejeitar ou isolar a inconsistência. Confirmações parciais são suportadas; uma falha transitória não apaga as pendências.

**Cursores:** devem ser opacos para o cliente e vinculados ao escopo autorizado; não dependem do relógio do aparelho nem revelam atividade alheia. O mecanismo entre instâncias pode manter os cursores por espaço/autor definidos na federação. A interface de aplicativo pode oferecer um cursor simplificado sobre a projeção autorizada; ele não deve alterar a identidade ou a semântica dos eventos.

**Reconexão extensa:** se o cursor deixar de ser utilizável, o servidor deve fornecer uma base inicial consistente e um novo cursor; as pendências locais continuam salvas e são reaplicadas ou reconciliadas.

### 7.3 Instalação nova e múltiplos dispositivos

- Com consentimento e autorização, um dispositivo vazio obtém a base inicial do recorte escolhido e o cursor de continuidade.
- A base pode ser um snapshot paginado e verificável, ou a reprodução de alterações suficientes; não precisa carregar toda a instância.
- A fronteira do snapshot deve ser consistente com o fluxo subsequente: nenhuma mudança entre a obtenção da base e o início da leitura incremental pode desaparecer.
- Em outro aparelho, a pessoa deve reconhecer as mesmas identidades. Restaurar não é duplicar. Criar uma cópia deliberada do projeto, por outro lado, pode gerar novas identidades.

### 7.4 Exemplo: a fotografia de um plantio

```mermaid
sequenceDiagram
    actor B as Pessoa 1
    participant A as PlantaTerra local
    participant I as Instância
    participant R as Outro dispositivo autorizado
    B->>A: Registra observação e fotografia, offline
    A->>A: Salva objeto, vínculo, foto e pendências
    Note over A,I: Conexão restabelecida
    A->>I: Envia alteração e referência ao blob
    A->>I: Transfere blob faltante
    I->>I: Valida, persiste e atualiza projeções
    I-->>A: Confirma alterações aceitas
    R->>I: Consulta mudanças desde seu cursor
    I-->>R: Observação e referência autorizadas
    R->>I: Solicita foto, se permitida e necessária
```

Não se envia novamente o perímetro da propriedade, todas as linhas ou todas as fotografias existentes apenas porque uma nova fotografia foi adicionada.

## 8. Identidade, revisões e conflitos concorrentes

A criação de dois objetos independentes no mesmo projeto não é um conflito. O servidor deve adicionar ambos, não selecionar um backup vencedor.

O conflito verdadeiro ocorre, por exemplo, quando duas pessoas partem da mesma revisão de um plantio e modificam de maneira incompatível sua quantidade ou localização.

### 8.1 Estratégia inicial recomendada

- Objetos novos: IDs globalmente únicos gerados offline, no formato `urn:uuid:` (UUID em URN), escolha de formato que este capítulo adota para ser compatível com a referência.
- Alterações: IDs únicos e estáveis para repetição, incluindo referência ao objeto e à revisão-base conhecida.
- Revisões: conservar histórico e causalidade suficiente para distinguir uma alteração sucessora de duas alterações concorrentes; não exigir uma DAG global de eventos na primeira versão.
- Eventos aditivos (observações, sessões, novas fotos): união idempotente por identidade. Cada contribuição conserva sua autoria.
- Edições que partem da revisão atual: aplicar após validação.
- Edições concorrentes em objetos distintos: combinar.
- Edições concorrentes no mesmo objeto e em campos independentes: mesclar somente quando a extensão puder provar deterministicamente que não há quebra de invariantes.
- Edições concorrentes incompatíveis: preservar as versões, registrar conflito e solicitar decisão autorizada. A resolução é uma nova revisão que referencia as contribuições resolvidas.
- Não usar o horário do dispositivo, a chegada por último ou a data de exportação de um backup como critério universal de vitória.

É preciso dispor de referências causais entre revisões, mas isso não obriga a substituir as cadeias por autor do protocolo federado por uma DAG geral. A suficiência da estratégia deve ser validada com casos reais. CRDTs específicos podem ser adotados depois, caso surjam estruturas de edição simultânea para as quais as regras mais simples sejam insuficientes.

### 8.2 Matriz de exemplos

| Pessoa 1 offline | Pessoa 2 offline | Resultado esperado |
|---|---|---|
| Cadastra guapuruvu | Cadastra baru | Ambos os plantios permanecem. |
| Anexa foto à planta X | Observa floração da planta X | Duas contribuições relacionadas à mesma planta. |
| Corrige espécie de X | Altera quantidade de X | Mesclar se a regra do domínio permitir; caso contrário, conflito explícito. |
| Registra 3 mudas em X | Registra 5 mudas em X | Duas versões concorrentes; não somar automaticamente nem escolher a última. |
| Retrata/exclui registro X | Edita X | Conflito edição–retração; não ressuscitar silenciosamente. |
| Registra treino no aparelho A | Registra treino diferente no B | As duas sessões aparecem no histórico pessoal. |
| Reenvia uma alteração já aceita | — | Nenhum registro duplicado. |

Para um registro que represente o mesmo acontecimento real com IDs diferentes, a detecção de duplicidade semântica pode sugerir reconciliação, mas não deve fundir automaticamente pessoas, plantas ou acontecimentos distintos por semelhança.

## 9. Contrato de intercâmbio (modelo ilustrativo)

Formato candidato para discussão, não substitui automaticamente o envelope federado que a plataforma já defina para a federação entre instâncias (na referência, a ADR 010):

```json
{
  "protocol": "ia.app-sync.v1",
  "operation_id": "urn:uuid:<id-da-alteracao>",
  "object_id": "urn:uuid:<id-do-plantio>",
  "object_type": "pt:Plantio",
  "schema_version": 1,
  "space_id": "urn:uuid:<id-do-espaco>",
  "device_id": "urn:uuid:<id-da-replica>",
  "operation": "revise",
  "base_revision_id": "urn:uuid:<revisao-conhecida>",
  "occurred_at": "2026-12-25T10:30:00-03:00",
  "payload": {
    "observacao": "Exemplo de registro de campo"
  },
  "attachments": []
}
```

Na implementação real, o remetente/autoria autenticados e os atributos de organização e autorização devem ser determinados/validados pelo núcleo, não confiados ao JSON. A data informada pelo dispositivo é evidência temporal declarada, não prova de tempo nem mecanismo de ordenação causal.

As operações de criação, revisão, associação/desassociação e retratação devem ter semântica precisa. A representação por campos alterados ou por revisão completa **do objeto individual** permanece uma escolha do domínio; não é necessário enviar todo o projeto. Para exclusão, distinguir remoção de um vínculo, retratação de uma observação, exclusão lógica do objeto e eliminação física autorizada.

Para cada alteração, a resposta conceitual deve distinguir: aceita, já aceita, conflito, rejeitada por validação/autorização e pendência de dependências ou falha transitória. Respostas não devem vazar informação fora do recorte autorizado.

A recomendação é que a plataforma exponha uma porta de entrada genérica com contrato versionado e capacidade de leitura incremental, reaproveitando a autenticação e os escopos que já tiver. A definição das rotas, métodos, formato dos lotes, cursores, limites e compatibilidade é uma decisão posterior, tomada em cada implementação. Não criar endpoints hipotéticos como se já existissem. Na referência, a porta atual é descrita em [`referencias/inteligencia-aberta.md`](referencias/inteligencia-aberta.md).

## 10. Blobs, fotografias e mídia

Fotografias não devem ser reembutidas em todos os snapshots de um projeto. O binário pode ser armazenado separadamente, identificado por hash (formato `ni:`, o URI de nome para informação da RFC 6920), enquanto o registro/artefato contém a referência, os metadados e as relações semânticas.

- Dois envios do mesmo conteúdo podem reutilizar o blob sem duplicar bytes, se autorizados.
- Uma foto nova pode precisar de transferência própria, com retomada ou reenvio seguro em caso de interrupção.
- A referência ao blob e seu estado de disponibilidade devem ser distinguíveis. Um registro que promete um anexo não recebido não deve ser marcado como plenamente recuperável.
- O hash não concede acesso ao arquivo; a leitura e descoberta de blobs devem estar sujeitas à autorização do objeto.
- Geolocalização, EXIF, fotos pessoais e medidas corporais exigem classificação e controle próprios. A possibilidade de deduplicação não justifica expor a existência de arquivos a usuários não autorizados.
- Limites de corpo e transferência de mídia precisam de revisão: o limite de corpo de um envio precisa ser declarado pela implementação, porque um projeto ou uma foto grande pode excedê-lo. A referência hoje impõe aproximadamente 5 MiB (ver o perfil).

## 11. Federação e sincronização não são idênticas

**Sincronização de aplicativo** distribui alterações entre a réplica local e uma instância autorizada, para permitir continuidade operacional e colaboração offline.

**Federação** distribui conhecimento entre instâncias independentes, de donos iguais ou diferentes, mediante regras de envio e recebimento, identidade, confiança e proveniência.

As duas operações compartilham identidade de objetos, semântica de alterações, revisões e tratamento de conflitos. Entretanto, uma SPA não precisa ser uma instância completa, ter cadastro de pares ou manter a chave de assinatura do servidor. No modelo inicial, pode enviar operações autenticadas e receber uma visão autorizada; a instância registra quem enviou e produz/encaminha os eventos federáveis segundo seu contrato. Assinar na instância não equivale a provar que o dispositivo assinou offline — eventual assinatura de dispositivo é decisão futura.

Quando a federação entregar alterações ao outro servidor, a extensão receptora deve usar o mesmo modelo de domínio para compor a projeção, e o aplicativo ligado a esse servidor deve poder recebê-las conforme suas permissões. Uma alteração não pode ser requalificada como uma operação nova de autoria local só por passar por outra instância. O identificador original e a proveniência devem sobreviver aos saltos, evitando ciclos e duplicações.

A transferência pode empacotar vários eventos ou um recorte completo de um projeto para eficiência ou inicialização. **O pacote não se confunde com a unidade de conhecimento:** o receptor continua reconhecendo os artefatos e suas identidades individuais. O estado de cada objeto deve ser reconciliado, e não substituído por todo o projeto só porque os dados viajaram juntos.

Reaproveitar as políticas de federação da plataforma (na referência, as ADRs 010, 011 e 018): espaços, pares, pisos de classificação, prevalência de negar, concessões e validade, decisões independentes de envio/recebimento, níveis de confiança e auditoria.

## 12. Titularidade, segurança e recortes de informação

Um aplicativo como NossoTreino pode apresentar simultaneamente dados do aluno e dados operacionais da academia. O sistema precisa modelar as relações sem presumir que a academia, o professor, o aluno e o usuário autenticado são o mesmo titular.

- O acervo pessoal de uma pessoa pode receber suas sessões e execuções, sem replicar cadastro de outros alunos, planos internos da academia ou fotografias não autorizadas.
- A existência de relação aluno–instrutor não concede autorização irrestrita; o acesso deve observar o vínculo, os espaços, a finalidade, classificação e permissões.
- O projeto agroflorestal familiar pode ser associado a um espaço colaborativo, com participantes capazes de criar observações, incluir plantios e receber mudanças, sem dar acesso a outros projetos pessoais.
- O contexto deve ser validado por operação, inclusive após reconexão. Revogar uma relação enquanto um aparelho está offline pode impedir sua próxima leitura ou escrita remota. As pendências rejeitadas devem continuar localmente identificáveis para decisão do usuário.
- A VPN resolve alcance da rede, não autoria, autorização ou classificação. Não dispensar HTTPS compatível, autenticação e verificações de permissão.
- Não copiar tokens de sessão ou refresh tokens em backups ou para instâncias federadas.
- Cópias já entregues não podem ter recolhimento garantido apenas pela revogação. Retratações, retenção, eliminação física e requisitos de privacidade devem ser tratados antes de ampliar a replicação de registros sensíveis.

Os dados autorizados a entrar na instância não são automaticamente autorizados a sair dela. Aplicar as políticas na saída, recepção e posterior reexportação, inclusive a relações, referências a blobs e dependências. Um pacote completo só pode ser montado para um destino com direito a todos os seus componentes.

## 13. Reconstrução de backups

Hoje o backup nasce da base operacional do aplicativo. Nesta proposta, quando a sincronização estiver completa, a própria instância poderá montar um backup compatível a partir do conhecimento que recebeu e das estruturas de domínio mantidas pela extensão.

A extensão deve definir:

1. quais objetos, registros auxiliares, relações e blobs são indispensáveis para restaurar seu domínio;
2. a transformação do estado versionado ou de suas projeções para o formato de backup adotado pelo app;
3. o grau de completude do backup, indicando registros ausentes por falta de sincronização, conflito, mídia indisponível ou restrição de acesso;
4. como conservar os IDs para que restaurar em um dispositivo vazio permita continuar sincronizando, sem confundir restauração com criação de cópia;
5. compatibilidade de versões, migração e validação de ida e volta.

Um backup restaurável deve refletir um ponto consistente dos dados disponíveis e do histórico exigido pelo formato. Um recorte parcial federado pode ser útil para consulta ou colaboração e, ainda assim, não constituir backup completo.

O servidor só pode reconstruir o que efetivamente recebeu. Preferências locais, cache, dados nunca sincronizados e credenciais não se tornam recuperáveis por implicação. Definir separadamente o backup de conhecimento, o backup de estado/configuração do aplicativo e o mecanismo de cópia de segurança da própria instância.

No PlantaTerra, a extensão deve evoluir para exportar um `plantaterra-backup` válido a partir dos registros necessários (projeto, geometria, SAFs, linhas, plantios, observações, fichas e mídia conforme a evolução do formato). No NossoTreino, o mesmo princípio vale para o formato de exportação que a aplicação adotar.

O teste fundamental é o *round-trip*: criar registros no aplicativo, sincronizar, gerar backup na extensão, restaurar em instalação vazia e verificar identidades, conteúdo, relações e possibilidade de nova sincronização sem duplicação.

## 14. Critérios de aceitação

O contrato deve ser demonstrado pelos ensaios T01 a T19, antes de ser considerado referência para novos aplicativos. As fichas estão em [`conformidade/`](conformidade/README.md): criação e consulta sem rede, persistência de pendências, convergência de dois dispositivos, conflito preservado, idempotência após resposta perdida, lote parcial, aparelho novo, foto nova, exclusão concorrente, revogação offline, backup restaurável, federação de recorte pessoal, deduplicação entre instâncias, relógios divergentes, falhas controladas e troca de conta.

Convergência é exigida entre réplicas **que possuem o mesmo conjunto de alterações e as mesmas autorizações**, uma vez cessadas as novas escritas e resolvidos os conflitos; não significa que todos os participantes vejam a mesma informação.

## 15. Plano incremental sugerido

1. **Especificar antes de implementar:** registrar esta proposta e decidir a semântica de identidade, operação, revisão, conflito, exclusão, cursores e autorização.
2. **Primeiro caso mínimo:** NossoTreino com sessões/execuções criadas offline em dois aparelhos, sincronização de ida e volta e reenvio idempotente. Sem exigir alteração concorrente de plano ou mídia nessa etapa.
3. **Segundo caso:** PlantaTerra com projeto compartilhado por duas pessoas, plantios distintos, observações e alterações concorrentes de um registro existente.
4. **Generalização:** extrair o contrato e cliente comum, com testes de conformidade; a implementação pode começar pelo primeiro app sem cristalizar um protocolo exclusivo dele.
5. **Mídia:** transferência de blobs faltantes, classificação, retomada e referências verificáveis.
6. **Backup reverso:** exportador da extensão e testes de restauração em ambos os apps.
7. **Federação real:** duas instâncias independentes e dispositivos em cada uma, compartilhamento seletivo e convergência sem loops.
8. **Evolução:** medir volume, custos de replay, persistência no navegador, retenção e tamanho dos lotes antes de introduzir mecanismos mais complexos.

A migração não deve apagar o formato atual de backup nem exigir que todas as extensões sejam reescritas de uma só vez. A entrada por arquivo e o envio manual de projeto continuam úteis como interoperabilidade e recuperação. Backups históricos podem ser tratados como fontes importadas; não inventar eventos de campo, autoria ou datas que não existam nos registros.

## 16. Decisões em aberto

- [ ] Quais tipos de cada domínio são artefatos, entidades de apoio, eventos de domínio ou projeções? Qual o menor registro útil de treino e de plantio?
- [ ] Como o espaço de colaboração se relaciona com organização e titularidade, inclusive entre instâncias distintas?
- [ ] Qual mecanismo de revisões/causalidade será adotado de fato? Quando a definição atual de cadeias por autor precisa evoluir?
- [ ] Que política de merge por domínio é automática e quando conflitos aparecem para revisão humana?
- [ ] Onde ficam as alterações do aplicativo antes e depois da promoção a eventos assinados de federação? Como assegurar atomicidade entre persistência, projeção e outbox?
- [ ] Qual será o contrato de wire e a política de versões, cursores, confirmação e recuperação após expiração de histórico?
- [ ] Como estender as entradas e o cliente existente, respeitando autenticação, permissões, revogação, browser e limites de armazenamento?
- [ ] Como implementar descoberta, transferência, autorização e disponibilidade de blobs separados?
- [ ] Como garantir que a projeção federada suporta referências parcialmente disponíveis sem inventar dados?
- [ ] Qual modelo de retratação, retenção e apagamento atende aos domínios sensíveis antes de federação real?
- [ ] Como declarar a completude de um backup e garantir compatibilidade reversa entre SPA e extensão?
- [ ] Como testar sincronização em duas máquinas e celulares reais, com desconexão, redes distintas, VPN, dois autores e regras de replicação?

## 17. Enunciado central para adoção arquitetural

> Os aplicativos são autônomos e offline-first. Registram conhecimento e alterações de domínio com identidade estável, podendo sincronizá-los incrementalmente com uma instância escolhida. A plataforma preserva a proveniência e as contribuições concorrentes, compõe visões do conhecimento e permite a federação seletiva conforme suas políticas. Backups são representações reconstruíveis de conjuntos suficientes de registros, não a unidade obrigatória de sincronização ou de federação.

## 18. Referências e relacionamento com as decisões existentes

As decisões, ADRs, rotas e documentos de cada implementação ficam em [`referencias/`](referencias/README.md): o perfil do [Inteligência Aberta](referencias/inteligencia-aberta.md) lista as ADRs sobre federação (010, 011, 015, 018), entrada de dispositivos (025), OIDC (029) e envio e leitura por aplicativos (030, 031), o cliente JavaScript de entrada, as integrações do PlantaTerra e do NossoTreino e a documentação das extensões. Decisões aceitas neste guia entram em [`decisoes/`](decisoes/README.md).
