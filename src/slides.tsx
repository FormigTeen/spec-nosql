import { useContext, useEffect, useState } from 'react';
import { DeckContext, SlideContext } from 'spectacle';
import { CapLab, ReplicationLab } from './labs';
import { Reveal, SlideFrame, useReducedMotion } from './components';

export function CoverSlide() {
  const { skipTo, useAnimations, inOverviewMode, inPrintMode } = useContext(DeckContext);
  const { isSlideActive } = useContext(SlideContext);
  const reduceMotion = useReducedMotion();
  const [distributed, setDistributed] = useState(false);
  const [paused, setPaused] = useState(false);
  const animate = useAnimations && !inOverviewMode && !inPrintMode && !reduceMotion;
  const showDistributed = distributed || !animate;

  useEffect(() => {
    if (!animate || !isSlideActive || paused) return;

    const timer = window.setTimeout(() => setDistributed((current) => !current), distributed ? 5000 : 3000);
    return () => window.clearTimeout(timer);
  }, [animate, isSlideActive, paused, distributed]);

  return (
    <main className="slide-frame cover-frame opening-cover">
      <div className="cover-inner">
        <div className="cover-copy">
          <p className="eyebrow">Sistemas Distribuídos · NoSQL</p>
          <h1>Quando o banco <em>precisa crescer</em></h1>
          <p>A aplicação começou com um servidor. O que acontece quando outras máquinas entram na conta?</p>
          <button className="action cover-action" type="button" onClick={() => skipTo({ slideIndex: 1, stepIndex: 0 })}>
            Começar apresentação
          </button>
        </div>
        <div className="cover-visual cover-server">
          <div
            className="cover-topology"
            data-distributed={showDistributed}
            role="img"
            aria-label="Na topologia centralizada, a aplicação acessa o banco em um único servidor. Na distribuída, a aplicação acessa o coordenador, cujo processo orquestrador encaminha as operações aos servidores com cópias do banco de dados."
          >
            <p className="cover-topology-label">{showDistributed ? 'Distribuído' : 'Centralizado'}</p>
            <div className="route-client"><span>Cliente</span><strong>Aplicação</strong></div>
            <div className="cover-server-link" />
            <div className="route-node" data-state="active">
              <span>{showDistributed ? 'Coordenador' : 'Servidor'}</span>
              <strong>{showDistributed ? 'Processo orquestrador' : 'Banco de dados'}</strong>
            </div>
            <div className="cover-expansion">
              <div className="cover-cluster">
                <div className="cover-server-link" />
                <div className="cover-data-servers">
                  {['A', 'B', 'C'].map((server) => (
                    <div className="cover-data-server" key={server}>
                      <span>Servidor {server}</span>
                      <strong>Banco de dados</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {animate && (
            <button className="secondary-action cover-animation-control" type="button" onClick={() => setPaused((current) => !current)}>
              {paused ? 'Retomar animação' : 'Pausar animação'}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

export function ClosingSlide() {
  return (
    <main className="slide-frame cover-frame closing-frame">
      <div className="cover-inner">
        <div className="cover-copy">
          <p>Obrigado pela atenção!</p>
          <h1>Perguntas?</h1>
        </div>
      </div>
    </main>
  );
}

export function ReplicationSlide() {
  return (
    <SlideFrame
      section="Material de apoio"
      title="A escrita chegou só a um servidor"
      intro="O líder confirma uma alteração antes de a cópia recebê-la. Acompanhe o que duas leituras podem observar enquanto a atualização atravessa a rede."
    >
      <ReplicationLab />
      <p className="takeaway"><strong>Atraso de replicação.</strong> Consultar uma cópia local pode reduzir latência. Uma leitura que precisa refletir a última escrita confirmada exige um caminho com garantias adequadas.</p>
    </SlideFrame>
  );
}

export function PartitionSlide() {
  return (
    <SlideFrame
      section="Multi servidores"
      title="E se as duas máquinas perderem contato?"
      intro="Clique na conexão entre A e B para interromper a rede. Depois, grave em A e tente ler em B."
    >
      <CapLab />
    </SlideFrame>
  );
}

const capProperties = [
  {
    id: 'C',
    name: 'Consistência',
    detail: <>Uma <strong>leitura bem-sucedida</strong> vê a última escrita confirmada antes da consulta ou uma versão posterior. Se o servidor não consegue verificar a versão atual, pode esperar ou recusar a leitura.</>,
  },
  {
    id: 'A',
    name: 'Disponibilidade',
    detail: <>Toda requisição válida recebida por um <strong>servidor ativo</strong> precisa ser atendida. Uma leitura devolve um valor, mesmo que desatualizado.</>,
  },
  {
    id: 'P',
    name: 'Tolerância a partições',
    detail: <>Quando a rede pode separar servidores ativos, <strong>o projeto precisa prever essa falha</strong>. Durante a partição, é preciso priorizar consistência ou disponibilidade.</>,
  },
] as const;

type CapProperty = (typeof capProperties)[number]['id'];

const capPairs = [
  {
    label: 'CA',
    properties: ['C', 'A'],
    consequence: <>Sem partição entre servidores, as consultas podem ser atendidas com dados atualizados. Em <strong>um único servidor</strong>, consistência e disponibilidade podem coexistir.</>,
  },
  {
    label: 'CP',
    properties: ['C', 'P'],
    consequence: 'Durante a partição, uma consulta pode ficar sem resultado para preservar a consistência.',
  },
  {
    label: 'AP',
    properties: ['A', 'P'],
    consequence: 'Durante a partição, as consultas são atendidas com os dados disponíveis, que podem estar desatualizados.',
  },
] as const;

export function CapSlide() {
  const [selected, setSelected] = useState<CapProperty | null>(null);
  const visiblePairs = capPairs.filter(({ properties }) => properties.some((property) => property === selected));

  return (
    <SlideFrame
      section="Multi servidores"
      title="O que o teorema CAP explica?"
      intro="Selecione uma propriedade para comparar duas combinações."
    >
      <div className="concept-grid cap-properties" role="group" aria-label="Propriedades do CAP" data-selected={selected !== null}>
        {capProperties.map(({ id, name, detail }) => (
          <button
            key={id}
            type="button"
            className="concept-card cap-property"
            data-property={id}
            aria-pressed={id === selected}
            onClick={() => setSelected(id)}
          >
            <span className="cap-property-name"><span>{id}</span>{name}</span>
            <span className="cap-property-detail">{detail}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {selected && (
          <Reveal className="two-columns cap-pairs" key={selected}>
            {visiblePairs.map(({ label, consequence }) => (
              <article className="cap-pair" key={label}>
                <h2>{label}</h2>
                <p>{consequence}</p>
              </article>
            ))}
          </Reveal>
        )}
      </div>
      <p className="cap-notes">Seth Gilbert e Nancy Lynch publicaram a demonstração da conjectura de Eric Brewer em 2002.</p>
    </SlideFrame>
  );
}
