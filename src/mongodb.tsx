import { useState } from 'react';
import { FiCheckCircle, FiFileText, FiHardDrive, FiMonitor, FiRadio, FiServer } from 'react-icons/fi';
import mongoLogo from './assets/logos/mongodb.svg';
import { ChoiceBar, Reveal, SlideFrame } from './components';

export function MongoCoverSlide() {
  return (
    <main className="slide-frame cover-frame mongo-cover">
      <div className="cover-inner">
        <div className="cover-copy">
          <h1>O que muda quando o MongoDB <em>ganha mais máquinas?</em></h1>
          <p>Standalone · Replica set · Sharded cluster</p>
        </div>
        <div className="mongo-cover-visual">
          <img src={mongoLogo} alt="Logo do MongoDB" width={268} height={268} />
        </div>
      </div>
    </main>
  );
}

const standaloneStages = {
  ready: {
    action: 'Parar a instância', next: 'offline',
    node: 'Ativo', connection: 'Conexão direta',
    result: 'O mesmo processo atende todas as leituras e escritas. Os documentos e os índices ficam no disco dessa máquina.',
  },
  offline: {
    action: 'Reiniciar a instância', next: 'recovered',
    node: 'Parado', connection: 'Banco indisponível',
    result: 'Os arquivos continuam no disco. A aplicação perde acesso ao banco até que a instância volte a funcionar.',
  },
  recovered: {
    action: 'Parar a instância', next: 'offline',
    node: 'Ativo', connection: 'Conexão restabelecida',
    result: 'Com o disco intacto, o processo reiniciado reabre os arquivos locais e a aplicação volta a acessar o banco.',
  },
} as const;

type StandaloneStage = keyof typeof standaloneStages;

export function StandaloneSlide() {
  const [stage, setStage] = useState<StandaloneStage>('ready');
  const current = standaloneStages[stage];
  const active = stage !== 'offline';

  return (
    <SlideFrame
      section="MongoDB na prática"
      title="Standalone · uma instância"
      intro="A aplicação se conecta a um único processo mongod, com os dados no disco local."
    >
      <div className="lab">
        <div className="standalone-flow" role="group" aria-label="Topologia standalone">
          <div className="route-client standalone-client">
            <FiMonitor aria-hidden="true" focusable="false" />
            <strong>Aplicação</strong>
          </div>
          <div className="replica-connection" data-connected={active}>
            <span className="replica-connection-label">{current.connection}</span>
          </div>
          <div className="standalone-host">
            <p className="technical-label"><FiServer aria-hidden="true" focusable="false" /> Máquina do banco</p>
            <div className="route-node" data-state={active ? 'active' : 'down'}>
              <strong><code>mongod</code></strong>
              <p className="technical-label">{current.node}</p>
            </div>
            <div className="standalone-disk">
              <FiHardDrive aria-hidden="true" focusable="false" />
              <div><strong>Disco local</strong><small>Documentos e índices</small></div>
            </div>
          </div>
        </div>
        <p className="network-status" role="status">{current.result}</p>
        <div className="lab-actions"><button type="button" className="action" onClick={() => setStage(current.next)}>{current.action}</button></div>
      </div>
      <p className="takeaway"><strong>Um ponto único de falha.</strong> A instalação é simples, e a capacidade e a disponibilidade dependem de uma só máquina.</p>
    </SlideFrame>
  );
}

type MemberState = 'primary' | 'secondary' | 'down' | 'candidate' | 'isolated';

const replicaStages = {
  ready: {
    action: 'Gravar no primário', next: 'pending',
    members: [['primary', 'v1'], ['secondary', 'v1'], ['secondary', 'v1']],
    result: 'A é o primário. B e C mantêm cópias dos mesmos dados.',
  },
  pending: {
    action: 'Replicar para B', next: 'confirmed',
    members: [['primary', 'v2'], ['secondary', 'v1'], ['secondary', 'v1']],
    message: 'Aplicação envia escrita a A',
    result: 'A gravou o documento v2 e registrou a alteração no oplog. Com w: "majority", a confirmação aguarda outra réplica.',
  },
  confirmed: {
    action: 'Parar o primário A', next: 'lost',
    members: [['primary', 'v2'], ['secondary', 'v2'], ['secondary', 'v1']],
    message: 'A → B · entrada do oplog',
    result: 'O secundário B copiou a entrada do oplog do primário A e a aplicou. A e B formam a maioria para confirmar a escrita.',
  },
  lost: {
    action: 'Isolar o nó C', next: 'minority',
    members: [['down', 'v2'], ['secondary', 'v2'], ['secondary', 'v1']],
    result: 'A parou. B e C ainda se comunicam. O que acontece se B também perder contato com C?',
  },
  minority: {
    action: 'Reconectar C', next: 'reconnected',
    members: [['down', 'v2'], ['secondary', 'v2'], ['isolated', 'v1']],
    announcement: 'Proteção contra split brain',
    result: 'Com C isolado, B só tem o próprio voto. Exigir dois dos três votos impede que lados isolados elejam primários concorrentes.',
  },
  reconnected: {
    action: 'Iniciar eleição', next: 'voting',
    members: [['down', 'v2'], ['secondary', 'v2'], ['secondary', 'v1']],
    result: 'B e C voltaram a se comunicar. Juntos, eles podem reunir dois dos três votos.',
  },
  voting: {
    action: 'Registrar o voto de C', next: 'elected',
    members: [['down', 'v2'], ['candidate', 'v2'], ['secondary', 'v1']],
    announcement: 'Eleição iniciada',
    result: 'B anuncia sua candidatura e pede o voto de C. Com os dois votos, B pode assumir como primário.',
  },
  elected: {
    action: 'Reiniciar simulação', next: 'ready',
    members: [['down', 'v2'], ['primary', 'v2'], ['secondary', 'v1']],
    announcement: 'B eleito primário',
    result: 'Com o voto de C e o próprio voto, B alcança a maioria. O conjunto volta a aceitar escritas.',
  },
} as const satisfies Record<string, {
  action: string;
  next: string;
  members: ReadonlyArray<readonly [MemberState, string]>;
  message?: string;
  announcement?: string;
  result: string;
}>;

type ReplicaStage = keyof typeof replicaStages;

const memberLabels: Record<MemberState, string> = {
  primary: 'Primário',
  secondary: 'Secundário',
  down: 'Parado',
  candidate: 'Candidato',
  isolated: 'Isolado',
};

export function ReplicaSetSlide() {
  const [stage, setStage] = useState<ReplicaStage>('ready');
  const current = replicaStages[stage];

  return (
    <SlideFrame
      section="MongoDB na prática"
      title="Replica set · cópias e eleição"
      intro="Os secundários copiam e aplicam as entradas do oplog do primário."
    >
      <div className="lab">
        <p className="technical-label">Atualização de tags · três membros com voto</p>
        <Reveal className="replica-grid mongo-members" key={stage}>
          {current.members.map(([state, version], index) => (
            <div className="route-node" key={index} data-state={state}>
              <p className="technical-label">Nó {['A', 'B', 'C'][index]} · {memberLabels[state]}</p>
              <strong>Documento {version}</strong>
              <div className="mongo-oplog" data-logged={version === 'v2'}>
                <p className="mongo-oplog-label"><FiFileText aria-hidden="true" focusable="false" /> <code>oplog local</code></p>
                <p className="mongo-oplog-entry">{version === 'v2' ? 'Atualizar tags → v2' : 'Sem entrada nova'}</p>
              </div>
            </div>
          ))}
        </Reveal>
        {'message' in current && (
          <div className="replica-event" data-stage={stage} key={`signal-${stage}`}>
            <div className="network-line pending"><span>{current.message}</span></div>
          </div>
        )}
        <div role="status" aria-atomic="true">
          {'announcement' in current ? (
            <div className="replica-announcement reveal" data-stage={stage} key={stage}>
              {stage === 'elected' ? <FiCheckCircle aria-hidden="true" focusable="false" /> : <FiRadio aria-hidden="true" focusable="false" />}
              <div><h2>{current.announcement}</h2><p>{current.result}</p></div>
            </div>
          ) : <p className="network-status">{current.result}</p>}
        </div>
        <div className="lab-actions">
          <button type="button" className="action" onClick={() => setStage(current.next)}>{current.action}</button>
        </div>
      </div>
      <p className="takeaway"><strong>Consequência.</strong> Entre a falha e a eleição, as escritas ficam indisponíveis. Leituras em secundários podem continuar se configuradas, e podem observar versões antigas.</p>
    </SlideFrame>
  );
}

const recipeShards = [
  { id: 'A', end: 10, documents: [{ _id: 3, nome: 'Mingau' }, { _id: 7, nome: 'Omelete' }] },
  { id: 'B', end: 20, documents: [{ _id: 12, nome: 'Salada' }] },
  { id: 'C', end: 30, documents: [{ _id: 24, nome: 'Sopa' }] },
  { id: 'D', end: Infinity, documents: [{ _id: 32, nome: 'Pudim' }] },
].map((shard, index, shards) => ({ ...shard, start: shards[index - 1]?.end ?? -Infinity }));

const queries = [
  { id: 'recipe-7', label: 'ID 7', field: '_id', value: 7 },
  { id: 'recipe-32', label: 'ID 32', field: '_id', value: 32 },
  { id: 'name', label: 'Por nome', field: 'nome', value: 'Sopa' },
] as const;

export function ShardedClusterSlide() {
  const [id, setId] = useState<(typeof queries)[number]['id']>('recipe-7');
  const [shardDown, setShardDown] = useState(false);
  const query = queries.find((item) => item.id === id)!;
  const targets = query.field === '_id'
    ? recipeShards.filter(({ start, end }) => start <= query.value && query.value < end)
    : recipeShards;
  const failed = shardDown && targets.some((shard) => shard.id === 'A');

  const result = failed
    ? 'Erro na consulta. Shard A indisponível.'
    : query.field === 'nome'
      ? 'Sem ID, a consulta vai aos quatro shards.'
      : `O ID ${query.value} leva a consulta ao shard ${targets[0].id}.`;

  return (
    <SlideFrame
      section="MongoDB na prática"
      title="Sharded cluster · dados divididos"
      intro="A chave de shard das receitas é _id."
    >
      <div className="lab shard-lab">
        <div className="shard-toolbar">
          <ChoiceBar label="Filtro da consulta MongoDB" choices={queries} value={id} onChange={setId} />
          <button type="button" className="secondary-action" onClick={() => setShardDown(!shardDown)}>{shardDown ? 'Restaurar shard A' : 'Simular falha em A'}</button>
        </div>
        <pre className="mongo-query"><code>{`db.receitas.find({ ${query.field}: ${JSON.stringify(query.value)} })`}</code></pre>
        <Reveal className="sharded-flow" key={`${id}-${shardDown}`}>
          <div className="route-client"><strong>Roteador mongos</strong><small>Mapa nos config servers</small></div>
          <div className="shard-grid">
            {recipeShards.map((shard) => {
              const down = shard.id === 'A' && shardDown;
              const receives = targets.includes(shard);
              const range = shard.start === -Infinity ? `ID < ${shard.end}` : shard.end === Infinity
                ? `ID ≥ ${shard.start}` : `${shard.start} ≤ ID < ${shard.end}`;
              return (
                <div className="route-node shard-target" key={shard.id} data-routed={receives} data-state={down ? 'down' : undefined}>
                  <h2>Shard {shard.id} <span>Replica set</span></h2>
                  <p className="shard-range">Faixa <code>{range}</code></p>
                  <ul className="shard-documents" aria-label={`Documentos do shard ${shard.id}`}>
                    {shard.documents.map((document) => (
                      <li key={document._id} data-match={receives && !failed && document[query.field] === query.value}>
                        <code>{document._id}</code> {document.nome}
                      </li>
                    ))}
                  </ul>
                  <small>{down ? 'Indisponível' : receives ? 'Recebe a consulta' : 'Fora desta consulta'}</small>
                </div>
              );
            })}
          </div>
        </Reveal>
        <p className="network-status" role="status">{result}</p>
      </div>
    </SlideFrame>
  );
}

export function MongoComparisonSlide() {
  return (
    <SlideFrame
      section="MongoDB na prática"
      title="O que cada implantação acrescenta?"
      intro="Siga o caminho da requisição. O ganho vem de mudar onde os dados ficam e quem precisa responder."
    >
      <div className="concept-grid">
        <article className="concept-card">
          <p className="technical-label">Cliente → mongod</p>
          <h2>Standalone</h2>
          <p>Uma instância mantém os dados. Se ela parar, o cliente perde o acesso até a recuperação.</p>
        </article>
        <article className="concept-card">
          <p className="technical-label">Cliente → conjunto de réplicas</p>
          <h2>Replica set</h2>
          <p>Várias instâncias guardam cópias do mesmo conjunto de dados. Uma maioria pode eleger outro primário.</p>
        </article>
        <article className="concept-card emphasis-card">
          <p className="technical-label">Cliente → mongos → shards</p>
          <h2>Sharded cluster</h2>
          <p>Os shards guardam partes diferentes da coleção. Cada shard é um replica set, com replicação e eleição próprias.</p>
        </article>
      </div>
    </SlideFrame>
  );
}
