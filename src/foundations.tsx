import { useState } from 'react';
import { ChoiceBar, Reveal, SlideFrame } from './components';

export function HistorySlide() {
  return (
    <SlideFrame
      section="Escolhas NoSQL"
      title="Da escala da web ao nome NoSQL"
      intro="Nos anos 2000, o crescimento dos serviços web trouxe mais dados, tráfego e exigências diferentes de latência."
    >
      <ol className="history-grid">
        <li className="concept-card">
          <p className="technical-label">Fim dos anos 1990</p>
          <h2>Carlo Strozzi</h2>
          <p>Usou o nome NoSQL para um banco relacional que guardava tabelas em arquivos de texto e as acessava com ferramentas Unix.</p>
        </li>
        <li className="concept-card">
          <p className="technical-label">2006 e 2007</p>
          <h2>Bigtable e Dynamo</h2>
          <p>O Bigtable foi projetado para guardar petabytes em milhares de servidores, do índice da web ao Google Earth. O trabalho do Google e o Dynamo da Amazon inspiraram novos projetos.</p>
        </li>
        <li className="concept-card emphasis-card">
          <p className="technical-label">11 de junho de 2009</p>
          <h2>Encontro em São Francisco</h2>
          <p>Johan Oskarsson reuniu projetos como Cassandra, HBase e MongoDB. Eric Evans sugeriu NoSQL como nome do encontro.</p>
        </li>
      </ol>
      <p className="takeaway"><strong>O que ficou.</strong> O nome passou a reunir famílias com modelos e formas de distribuição diferentes. Os próximos exemplos partem de necessidades de acesso distintas.</p>
    </SlideFrame>
  );
}

const commitStages = [
  { id: 'prepare', label: 'Preparar', hint: 'Cada shard prepara a alteração e confirma que consegue concluí-la.', decision: 'Aguardando votos', participants: ['Débito preparado', 'Crédito preparado'] },
  { id: 'failure', label: 'Perder o coordenador', hint: 'Se os shards já votaram e a decisão ficou inacessível, podem precisar esperar para preservar a atomicidade.', decision: 'Decisão inacessível', participants: ['Aguarda decisão', 'Aguarda decisão'] },
  { id: 'commit', label: 'Entregar decisão', hint: 'Com todos de acordo, o coordenador registra a decisão de commit e a envia aos dois shards. Uma recusa na preparação leva ao aborto da transação.', decision: 'Commit registrado', participants: ['Débito confirmado', 'Crédito confirmado'] },
] as const;

export function CommitSlide() {
  const [id, setId] = useState<(typeof commitStages)[number]['id']>('prepare');
  const stage = commitStages.find((item) => item.id === id)!;

  return (
    <SlideFrame
      section="Material de apoio"
      title="Quem decide se a transação terminou?"
      intro="Agora, os dois projetos da transferência estão em servidores diferentes. No commit em duas fases (2PC), um coordenador consulta os participantes e comunica a decisão."
    >
      <div className="lab">
        <ChoiceBar label="Etapa do commit distribuído" choices={commitStages} value={id} onChange={setId} />
        <Reveal className="commit-grid" key={id}>
          <div className="route-client"><span>Coordenador</span><strong>{stage.decision}</strong></div>
          {stage.participants.map((status, index) => (
            <div className="replica-node" key={index}>
              <p className="technical-label">Shard {index === 0 ? 'A' : 'B'}</p>
              <p>{status}</p>
            </div>
          ))}
        </Reveal>
        <p className="network-status" role="status">{stage.hint}</p>
      </div>
      <p className="takeaway"><strong>Uma falha pode deixar a decisão pendente.</strong> Esse é um custo do 2PC clássico. Uma arquitetura pode replicar o estado do coordenador e evitar transações entre partições quando as regras dos dados permitirem.</p>
    </SlideFrame>
  );
}
