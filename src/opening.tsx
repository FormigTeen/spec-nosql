import { useState } from 'react';
import { Reveal, SlideFrame } from './components';

export function SingleServerSlide() {
  return (
    <SlideFrame
      section="Um servidor"
      title="O cenário inicial"
      intro="A aplicação envia leituras e escritas a um único servidor."
    >
      <div className="single-flow">
        <div className="route-client"><span>Cliente</span><strong>Aplicação</strong></div>
        <div className="request-flow" role="img" aria-label="A aplicação envia a consulta ao banco de dados, que devolve a resposta à aplicação.">
          <div className="network-line online request-out"><span>Consulta</span></div>
          <div className="network-line online request-back"><span>Resposta</span></div>
        </div>
        <div className="route-node" data-state="active"><p className="technical-label">Servidor</p><strong>Banco de dados</strong></div>
      </div>
      <div className="concept-grid request-scenarios">
        <article className="concept-card">
          <h2>Como encontrar o dado?</h2>
          <p>O cliente pede uma leitura. O banco escolhe como localizar o dado.</p>
        </article>
        <article className="concept-card">
          <h2>Como coordenar os acessos?</h2>
          <p>Leituras e atualizações chegam juntas. O servidor coordena o acesso aos dados.</p>
        </article>
        <article className="concept-card">
          <h2>Qual versão devolver?</h2>
          <p>O dado muda durante a consulta. O servidor decide se devolve o valor anterior ou o novo.</p>
        </article>
      </div>
      <p className="takeaway">O que uma transação pode garantir nesse cenário?</p>
    </SlideFrame>
  );
}

const localAcid = [
  ['A', 'Atomicidade', 'As alterações entram juntas.', 'Se o crédito em B falhar, o débito em A é desfeito.'],
  ['C', 'Consistência', 'A transação preserva as regras dos dados.', 'De 60 + 40 para 50 + 50. O total continua 100.'],
  ['I', 'Isolamento', 'Define o que operações simultâneas podem ver.', 'Uma leitura de dados confirmados pode ver a cota anterior até a transferência terminar.'],
  ['D', 'Durabilidade', 'O que foi confirmado sobrevive às falhas cobertas.', 'Após reiniciar, a transferência continua registrada.'],
] as const;

export function LocalAcidSlide() {
  return (
    <SlideFrame
      section="A transação"
      title="Garantias da transação"
      intro="Imagine transferir 10 créditos da cota do projeto A para a do projeto B no mesmo banco."
    >
      <div className="two-columns acid-overview">
        {localAcid.map(([letter, title, definition, example]) => (
          <article className="concept-card acid-property" key={letter}>
            <span className="acid-initial" aria-hidden="true">{letter}</span>
            <div>
              <h2>{title}</h2>
              <p>{definition}</p>
              <p className="acid-example">{example}</p>
            </div>
          </article>
        ))}
      </div>
      <aside className="takeaway" aria-label="Alcance das garantias ACID">
        <strong>O alcance varia.</strong> O banco pode oferecer as quatro garantias ACID ou apenas parte delas, conforme a operação e a configuração.
      </aside>
    </SlideFrame>
  );
}

const scaleStages = [
  {
    action: 'Aumentar a demanda', title: 'Uma máquina dá conta',
    demand: 3, capacities: [4],
    detail: 'Três unidades de trabalho chegam. A máquina consegue atender as três.',
  },
  {
    action: 'Ampliar a máquina', title: 'A fila começa a crescer',
    demand: 10, capacities: [4],
    detail: 'Chegam 10 requisições. A máquina atende 4 e deixa 6 na fila.',
  },
  {
    action: 'Experimentar mais máquinas', title: 'Crescimento vertical',
    demand: 10, capacities: [8],
    detail: 'Com mais CPU, memória ou disco, a máquina atende 8 e deixa 2 na fila.',
  },
  {
    action: 'Reiniciar comparação', title: 'Crescimento horizontal',
    demand: 10, capacities: [4, 4, 4],
    detail: 'Dividindo o trabalho, as três máquinas atendem as 10 requisições.',
  },
] as const;

const maxScaleDemand = Math.max(...scaleStages.map(({ demand }) => demand));

export function ScalingSlide() {
  const [step, setStep] = useState(0);
  const stage = scaleStages[step];
  const capacity = stage.capacities.reduce<number>((total, size) => total + size, 0);
  const served = Math.min(stage.demand, capacity);
  const queued = stage.demand - served;

  return (
    <SlideFrame
      section="Multi servidores"
      title="E se chegarem mais requisições?"
      intro="A demanda cresceu. Compare ampliar a máquina e repartir a carga."
    >
      <div className="lab">
        <div className="scale-metrics">
          <span><strong>{stage.demand}</strong> chegaram</span>
          <span><strong>{served}</strong> atendidas</span>
        </div>
        <div className="scale-queue" data-waiting={queued > 0}>
          <p>{queued > 0 ? <><strong>{queued}</strong> na fila</> : 'Fila vazia'}</p>
          <div className="scale-queue-requests" aria-hidden="true">
            {Array.from({ length: maxScaleDemand }, (_, index) => (
              <span key={index} data-waiting={index >= served && index < stage.demand} />
            ))}
          </div>
        </div>
        <div className="scale-machines">
          {stage.capacities.map((size, index) => {
            const precedingCapacity = stage.capacities.slice(0, index).reduce<number>((total, value) => total + value, 0);
            const occupied = Math.min(size, Math.max(0, stage.demand - precedingCapacity));
            return (
              <div key={index} className="scale-machine" data-capacity={size}>
                <p className="technical-label">Máquina {index + 1}</p>
                <div className="capacity-slots" aria-hidden="true">
                  {Array.from({ length: size }, (_, slot) => <span key={slot} data-occupied={slot < occupied} />)}
                </div>
                <p><strong>{occupied}</strong> de {size} em uso</p>
              </div>
            );
          })}
        </div>
        <div className="scale-result">
          <div role="status"><h2>{stage.title}</h2><p>{stage.detail}</p></div>
          <button type="button" className="action" onClick={() => setStep((current) => (current + 1) % scaleStages.length)}>{stage.action}</button>
        </div>
      </div>
      <p className="takeaway">Valores ilustrativos. E se a máquina que guarda os dados parar?</p>
    </SlideFrame>
  );
}

const outageStages = [
  { action: 'Parar o servidor', firstOnline: true, hasCopy: false, result: 'A consulta chega ao servidor e retorna o último valor confirmado.' },
  { action: 'Recuperar e copiar os dados', firstOnline: false, hasCopy: false, result: 'A aplicação perde acesso à única cópia disponível enquanto a máquina está parada.' },
  { action: 'Parar o servidor A novamente', firstOnline: true, hasCopy: true, result: 'A máquina voltou e uma segunda máquina recebeu a mesma versão dos dados.' },
  { action: 'Reiniciar simulação', firstOnline: false, hasCopy: true, result: 'A cópia em B já tinha a atualização. A aplicação pode encaminhar a leitura para B e obter o dado.' },
] as const;

export function ServerOutageSlide() {
  const [step, setStep] = useState(0);
  const stage = outageStages[step];
  const reachable = stage.firstOnline || stage.hasCopy;

  return (
    <SlideFrame
      section="Multi servidores"
      title="E se o servidor parar?"
      intro="Os dados continuam no disco, mas o servidor deixa de responder. Acione a falha e experimente uma forma de manter a leitura."
    >
      <div className="lab">
        <div className="single-flow outage-flow">
          <div className="route-client"><span>Cliente</span><strong>Aplicação</strong></div>
          <div className={`network-line ${reachable ? 'online' : 'offline'}`}><span>{reachable ? 'Leitura disponível' : 'Sem resposta'}</span></div>
          <div className="outage-servers">
            <div className="route-node" data-state={stage.firstOnline ? 'active' : 'down'}>
              <p className="technical-label">Servidor A</p><strong>{stage.firstOnline ? 'Ativo' : 'Parado'}</strong>
            </div>
            {stage.hasCopy && <Reveal>
              <div className="route-node" data-state="active">
                <p className="technical-label">Servidor B</p><strong>Cópia atualizada</strong>
              </div>
            </Reveal>}
          </div>
        </div>
        <p className="network-status" role="status">{stage.result}</p>
        <div className="lab-actions"><button type="button" className="action" onClick={() => setStep((current) => (current + 1) % outageStages.length)}>{stage.action}</button></div>
      </div>
      {stage.hasCopy && <p className="takeaway"><strong>Replicação</strong> mantém cópias dos dados. Dois servidores podem continuar ligados e, mesmo assim, perder a comunicação entre eles. O que uma leitura pode devolver nesse caso?</p>}
    </SlideFrame>
  );
}
