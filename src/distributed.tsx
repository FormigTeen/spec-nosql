import { useState } from 'react';
import { FiInfo, FiMonitor, FiServer } from 'react-icons/fi';
import { ChoiceBar, Reveal, SlideFrame } from './components';

const baseRegions = [
  { id: 'brazil', server: 'Servidor no Brasil', client: 'Cliente no Brasil' },
  { id: 'europe', server: 'Servidor na Europa', client: 'Cliente na Europa' },
] as const;

const baseStages = [
  {
    action: 'Registrar curtida no Brasil',
    stored: [120, 120],
    lastRead: [120, 120],
    detail: <>As duas cópias guardam 120 curtidas. Como cada cliente consulta o servidor da sua região, os dois leem a <strong>mesma contagem</strong> enquanto os valores estão em dia.</>,
  },
  {
    action: 'Consultar nas duas regiões',
    stored: [121, 120],
    lastRead: [120, 120],
    detail: (
      <>
        O Brasil já gravou a curtida e a Europa ainda guarda o valor anterior. O intervalo entre gravar a mudança aqui e aplicá-la na outra cópia é o <strong>atraso de replicação</strong>.
        {' '}O que cada cliente vai ler se consultar agora?
      </>
    ),
  },
  {
    action: 'Entregar a atualização',
    stored: [121, 120],
    lastRead: [121, 120],
    detail: (
      <>
        Na Europa, a página abre com 120 curtidas porque o servidor usa a cópia local. Manter a consulta útil com essa limitação é <strong>disponibilidade básica</strong>.
        {' '}Em operação plena, o serviço entregaria todas as funções esperadas, incluindo a contagem atualizada neste exemplo.
      </>
    ),
  },
  {
    action: 'Consultar de novo',
    stored: [121, 121],
    lastRead: [121, 120],
    detail: (
      <>
        A contagem de 120 na Europa era provisória. A própria replicação atualizou a cópia para 121, sem que alguém desse outra curtida.
        {' '}É esse o sentido de <strong>soft</strong> em <em>soft state</em>, ou estado mutável. O valor armazenado pode mudar pelos mecanismos internos do sistema.
      </>
    ),
  },
  {
    action: 'Revelar o conceito',
    stored: [121, 121],
    lastRead: [121, 121],
    detail: (
      <>
        As duas consultas agora mostram 121 curtidas porque a atualização já chegou à Europa. A <strong>consistência eventual</strong> admite que as cópias mostrem valores diferentes por um tempo.
        {' '}Se ninguém fizer novas alterações, elas voltam a concordar depois que cada servidor aplica o que estava pendente.
      </>
    ),
  },
] as const;

const baseProperties = [
  ['Basically Available', 'Disponibilidade básica', 'O serviço mantém operações úteis mesmo com limitações.'],
  ['Soft State', 'Estado mutável', 'O estado observado pode ser provisório e mudar por processos internos.'],
  ['Eventual Consistency', 'Consistência eventual', 'Sem novas escritas, as cópias convergem após aplicar as atualizações.'],
] as const;

export function BaseSlide() {
  const [step, setStep] = useState(0);
  const showConcept = step === baseStages.length;
  const stage = baseStages[Math.min(step, baseStages.length - 1)];
  const [latest, europe] = stage.stored;
  const pending = latest !== europe;
  const initial = baseStages[0].stored[0];

  return (
    <SlideFrame
      section="Multi servidores"
      title="O que o cliente vê durante uma atualização?"
      intro="Uma publicação tem um contador de curtidas com cópias no Brasil e na Europa."
    >
      <div className="lab base-demo">
        <div className="base-diagram" role="status" aria-atomic="true">
          {baseRegions.map(({ id, server }, index) => {
            const stored = stage.stored[index];
            return (
              <div className="replica-node base-server" key={id} data-region={id} data-stale={stored !== latest}>
                <p className="technical-label"><FiServer aria-hidden="true" focusable="false" />{server}</p>
                <Reveal className="replica-value" key={stored}>
                  <strong data-updated={stored !== initial}>{stored}</strong> curtidas
                </Reveal>
              </div>
            );
          })}
          <div className="replica-connection base-connection" data-pending={pending}>
            <span className="replica-connection-label">{pending ? 'Atualização a caminho' : 'Cópias em dia'}</span>
          </div>
          {baseRegions.map(({ id, client }, index) => {
            const read = stage.lastRead[index];
            const stale = read !== latest;
            return (
              <div className="replica-node base-client" key={id} data-region={id} data-stale={stale}>
                <p className="technical-label"><FiMonitor aria-hidden="true" focusable="false" />{client}</p>
                <Reveal className="replica-value" key={read}>
                  Última leitura <strong data-updated={read !== initial}>{read}</strong>
                  {stale && <span className="base-stale">Valor anterior</span>}
                </Reveal>
              </div>
            );
          })}
        </div>
        <div className="lab-actions">
          <button
            type="button"
            className="action"
            onClick={() => setStep((current) => (current + 1) % (baseStages.length + 1))}
          >
            {showConcept ? 'Reiniciar simulação' : stage.action}
          </button>
        </div>
        <div aria-live="polite">
          {showConcept ? (
            <Reveal className="base-summary">
              <h2>BASE</h2>
              <div className="concept-grid">
                {baseProperties.map(([term, title, detail]) => (
                  <article className="concept-card" key={term}>
                    <p className="technical-label">{term}</p>
                    <h3>{title}</h3>
                    <p>{detail}</p>
                  </article>
                ))}
              </div>
            </Reveal>
          ) : (
            <div className="base-observation">
              <FiInfo aria-hidden="true" focusable="false" />
              <p>{stage.detail}</p>
            </div>
          )}
        </div>
      </div>
    </SlideFrame>
  );
}

const quorumSizes = [
  { id: '1', label: '1' },
  { id: '2', label: '2' },
  { id: '3', label: '3' },
] as const;

type QuorumSize = (typeof quorumSizes)[number]['id'];

export function QuorumSlide() {
  const [writes, setWrites] = useState<QuorumSize>('1');
  const [reads, setReads] = useState<QuorumSize>('1');
  const overlap = Math.max(0, Number(writes) + Number(reads) - 3);

  return (
    <SlideFrame
      section="Garantias no cluster"
      title="Quantas réplicas precisam responder?"
      intro="Num grupo fixo com três réplicas, W é o mínimo de confirmações para aceitar uma escrita e R é o número de respostas consultadas na leitura."
    >
      <div className="lab">
        <div className="quorum-settings">
          <div><p className="technical-label">W · Escrita</p><ChoiceBar label="Confirmações de escrita" choices={quorumSizes} value={writes} onChange={setWrites} /></div>
          <div><p className="technical-label">R · Leitura</p><ChoiceBar label="Respostas de leitura" choices={quorumSizes} value={reads} onChange={setReads} /></div>
        </div>
        <Reveal className="replica-grid" key={writes + reads}>
          {['A', 'B', 'C'].map((node, index) => {
            const wrote = index < Number(writes);
            const read = index >= 3 - Number(reads);
            return (
              <div key={node} className="replica-node" data-overlap={wrote && read}>
                <p className="technical-label">Réplica {node}</p>
                <p className="replica-value">limite = <strong>{wrote ? 120 : 100}</strong></p>
                <p className="replica-role">{wrote && read ? 'Confirmou e respondeu' : wrote ? 'Confirmou escrita' : read ? 'Respondeu à leitura' : 'Fora desta operação'}</p>
              </div>
            );
          })}
        </Reveal>
        <p className="network-status" role="status">
          {overlap > 0
            ? `R + W > N. Pelo menos ${overlap} réplica${overlap === 1 ? '' : 's'} em comum. A leitura encontra a versão 120 neste exemplo.`
            : 'R + W ≤ N. Os grupos podem ficar separados. Aqui a leitura só encontra a versão 100.'}
        </p>
      </div>
      <p className="takeaway"><strong>O custo da coordenação.</strong> Esperar mais respostas pode aumentar a latência e impedir a conclusão quando faltam réplicas. A interseção ajuda a ver uma escrita confirmada. Com escritas concorrentes, o protocolo também precisa ordenar ou reconciliar versões.</p>
    </SlideFrame>
  );
}
