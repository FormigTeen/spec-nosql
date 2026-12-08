import { useState, type ReactNode } from 'react';
import { Reveal } from './components';

function ReplicaNode({ label, value }: { label: string; value: number }) {
  return (
    <div className="replica-node">
      <p className="technical-label">{label}</p>
      <Reveal key={value} className="replica-value">limite = <strong>{value}</strong></Reveal>
    </div>
  );
}

function ReplicaLink({
  first, second, children,
}: {
  first: number;
  second: number;
  children: ReactNode;
}) {
  return (
    <div className="replica-link">
      <ReplicaNode label="Servidor A · recebe a escrita" value={first} />
      {children}
      <ReplicaNode label="Servidor B · cópia local" value={second} />
    </div>
  );
}

const replicationStages = [
  { action: 'Atualizar limite', connection: 'Conectados', result: 'Os dois nós começam com limite 100.' },
  { action: 'Entregar atualização', connection: 'Em trânsito', result: 'A confirmou 120. Uma leitura da cópia em B ainda retorna 100.' },
  { action: 'Reiniciar simulação', connection: 'Sincronizados', result: 'B recebeu a alteração. Agora os dois nós retornam 120.' },
];

export function ReplicationLab() {
  const [step, setStep] = useState(0);
  const stage = replicationStages[step];

  return (
    <div className="lab network-lab">
      <ReplicaLink first={step === 0 ? 100 : 120} second={step === 2 ? 120 : 100}>
        <div className={`network-line ${step === 1 ? 'pending' : 'online'}`}><span>{stage.connection}</span></div>
      </ReplicaLink>
      <p className="network-status" role="status">{stage.result}</p>
      <div className="lab-actions">
        <button type="button" className="action" onClick={() => setStep((current) => (current + 1) % replicationStages.length)}>
          {stage.action}
        </button>
      </div>
    </div>
  );
}

type NetworkPhase = 'connected' | 'partitioned' | 'tested' | 'compared' | 'restored';

const capActions: Record<NetworkPhase, { label: string; next: NetworkPhase }> = {
  connected: { label: 'Cortar a comunicação', next: 'partitioned' },
  partitioned: { label: 'Atualizar em A e ler em B', next: 'tested' },
  tested: { label: 'Revelar respostas', next: 'compared' },
  compared: { label: 'Restabelecer a rede', next: 'restored' },
  restored: { label: 'Reiniciar simulação', next: 'connected' },
};

export function CapLab() {
  const [phase, setPhase] = useState<NetworkPhase>('connected');

  const updated = phase === 'tested' || phase === 'compared' || phase === 'restored';
  const partitioned = phase !== 'connected' && phase !== 'restored';
  const connectionIsNext = phase === 'connected' || phase === 'compared';
  const connectionAction = partitioned ? capActions.compared : capActions.connected;
  const action = capActions[phase];

  const result = {
    connected: 'As duas máquinas estão ativas e têm o mesmo valor: 100.',
    partitioned: 'A e B continuam ativos e separados. Cada um ainda tem 100.',
    tested: 'A confirmou 120. B ainda tem 100. O cliente pede o valor a B.',
    restored: 'A rede voltou e B recebeu a atualização. As duas cópias convergiram para 120.',
  }[phase === 'compared' ? 'tested' : phase];

  return (
    <div className="cap-lab">
      <div className="lab">
        <ReplicaLink first={updated ? 120 : 100} second={phase === 'restored' ? 120 : 100}>
          {phase === 'tested' || phase === 'restored' ? (
            <div className="replica-connection cap-connection" data-connected={!partitioned}>
              <span className="replica-connection-label">{partitioned ? 'Rede interrompida' : 'Rede restabelecida'}</span>
            </div>
          ) : (
            <button
              className="replica-connection cap-connection"
              type="button"
              data-connected={!partitioned}
              aria-label={connectionAction.label}
              onClick={() => setPhase(phase === 'partitioned' ? 'connected' : connectionAction.next)}
            >
              <span className="replica-connection-label">
                <small>{partitioned ? 'Rede interrompida' : 'Rede conectada'}</small>
                <strong>{connectionAction.label}</strong>
              </span>
            </button>
          )}
        </ReplicaLink>
        <div role="status" aria-atomic="true">
          <p className="network-status">{result}</p>
          <p className="cap-network-note" data-partitioned={partitioned}>
            {!partitioned && (
              <>Com a rede ativa, B mantém a <strong>consistência</strong> ao devolver o valor atualizado e continua <strong>disponível</strong> para consultas.</>
            )}
            {phase === 'partitioned' && 'Como o sistema deve lidar com a perda de comunicação entre A e B?'}
            {phase === 'tested' && (
              <strong>Como o servidor B deve responder ao cliente se ainda não recebeu a atualização de A?</strong>
            )}
            {phase === 'compared' && (
              <><strong>Tolerância a partições.</strong> O sistema precisa lidar com a perda de comunicação entre A e B.</>
            )}
          </p>
        </div>
        {phase === 'compared' && (
          <Reveal className="cap-comparison">
            <h2>Duas respostas possíveis para a mesma leitura</h2>
            <div className="two-columns cap-scenarios">
              <article className="cap-scenario">
                <p className="technical-label">Cenário 1 · Priorizar <strong>consistência</strong></p>
                <h3>B recusa a leitura</h3>
                <p>O cliente recebe um erro e fica sem o dado. B evita entregar o valor antigo.</p>
              </article>
              <article className="cap-scenario">
                <p className="technical-label">Cenário 2 · Priorizar <strong>disponibilidade</strong></p>
                <h3>B devolve 100</h3>
                <p>O cliente consegue ler, mas recebe o valor anterior à escrita em A.</p>
              </article>
            </div>
          </Reveal>
        )}
      </div>
      {!connectionIsNext && (
        <div className="lab-actions">
          <button type="button" className="action" onClick={() => setPhase(action.next)}>{action.label}</button>
        </div>
      )}
    </div>
  );
}
