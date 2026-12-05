import type { ReactNode } from 'react';

function LookupDiagram({ label, status, children }: {
  label: string;
  status: string;
  children: ReactNode;
}) {
  return (
    <div className="family-lookup" role="img" aria-label={label}>
      <div className="lookup-visual">{children}</div>
      <p className="lookup-status">{status}</p>
    </div>
  );
}

const sessionKeys = [12, 18, 22, 25, 31, 37, 44, 47];
const sessionId = 37;
const bucketCount = 4;
const sessionBucket = sessionId % bucketCount;
const buckets = Array.from({ length: bucketCount }, (_, index) => sessionKeys.filter(key => key % bucketCount === index));

export function BPlusLookup({ step }: { step: number }) {
  const instructions = [
    'Na raiz, 37 ≥ 31 leva ao ramo direito.',
    'Na página interna, 37 < 44 leva ao ramo esquerdo.',
    'A chave 37 na folha aponta para a linha da sessão.',
  ];

  return (
    <LookupDiagram
      label="Índice B+. A busca por 37 visita a raiz com separador 31, segue à página interna 44 e localiza a chave na folha com 31 e 37. O índice aponta para a linha da sessão."
      status={instructions[step]}
    >
      <div className="lookup-tree">
        <div className="lookup-page" data-active={step === 0}><span>Raiz</span><code>31</code></div>
        <div className="lookup-tree-fork" data-active={step > 0} data-direction="right">
          {[22, 44].map((separator, branch) => (
            <div className="lookup-tree-branch" data-path={branch === 1 && step > 0} key={separator}>
              <div className="lookup-page" data-active={branch === 1 && step === 1}><span>Interna</span><code>{separator}</code></div>
              <div className="lookup-tree-fork" data-active={branch === 1 && step === 2} data-direction="left">
                {[0, 1].map((leaf) => {
                  const start = branch * 4 + leaf * 2;
                  const matches = branch === 1 && leaf === 0 && step === 2;
                  return (
                    <div className="lookup-tree-branch" data-path={matches} key={leaf}>
                      <div className="lookup-page lookup-leaf" data-active={matches}>
                        <span>Folha</span>
                        <div className="lookup-cells">
                          {sessionKeys.slice(start, start + 2).map((key) => (
                            <code key={key} data-match={matches && key === sessionId}>{key}</code>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </LookupDiagram>
  );
}

export function HashLookup({ step }: { step: number }) {
  const instructions = [
    'O hash didático leva a chave 37 à posição 1.',
    'A busca vai à posição 1 e compara as chaves ali.',
    'A chave 37 leva ao valor da sessão.',
  ];

  return (
    <LookupDiagram
      label="Tabela hash didática. 37 módulo 4 aponta para a posição 1, que guarda as chaves 25 e 37. Na posição, o banco encontra a chave 37 e lê o valor associado."
      status={instructions[step]}
    >
      <div className="lookup-hash">
        <div className="lookup-page lookup-formula" data-active={step === 0}><code>37 mod 4 = 1</code></div>
        <div className="lookup-buckets">
          {buckets.map((keys, index) => {
            const selected = index === sessionBucket && step > 0;
            return (
              <div className="lookup-page lookup-bucket" data-active={selected} key={index}>
                <span>Posição {index}</span>
                <div className="lookup-cells">
                  {keys.map((key) => <code key={key} data-match={selected && step === 2 && key === sessionId}>{key}</code>)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </LookupDiagram>
  );
}

const fields = ['Hora', 'Temperatura', 'Umidade'];
const measurements = [
  ['10:00', '21,4 °C', '65%'],
  ['10:01', '21,5 °C', '64%'],
];

export function RowFieldLookup({ step }: { step: number }) {
  const instructions = [
    'A leitura acessa a primeira linha, com todos os campos.',
    'Seleciona a temperatura e avança para a próxima linha.',
    'Seleciona o mesmo campo na segunda linha.',
  ];

  return (
    <LookupDiagram
      label="Armazenamento por linhas. Hora, temperatura e umidade de cada medição ficam juntas. A leitura acessa as duas linhas e seleciona a temperatura de cada uma."
      status={instructions[step]}
    >
      <div className="lookup-rows">
        <div className="lookup-field-headings">{fields.map((field) => <span key={field}>{field}</span>)}</div>
        {measurements.map((row, index) => (
          <div className="lookup-page lookup-record" key={row[0]} data-active={index === (step === 0 ? 0 : 1)}>
            {row.map((value, column) => <code key={column} data-match={column === 1 && step > index}>{value}</code>)}
          </div>
        ))}
      </div>
    </LookupDiagram>
  );
}

export function ColumnFieldLookup({ step }: { step: number }) {
  const instructions = [
    'A leitura abre o bloco de temperatura.',
    'Lê o primeiro valor dentro desse bloco.',
    'Lê o próximo valor no mesmo bloco.',
  ];

  return (
    <LookupDiagram
      label="Armazenamento colunar analítico. Hora, temperatura e umidade ocupam blocos separados. As temperaturas 21,4 e 21,5 graus são lidas no mesmo bloco."
      status={instructions[step]}
    >
      <div className="lookup-columns">
        {fields.map((field, column) => (
          <div className="lookup-page lookup-column" key={field} data-active={column === 1}>
            <span>{field}</span>
            {measurements.map((row, index) => <code key={row[0]} data-match={column === 1 && step > index}>{row[column]}</code>)}
          </div>
        ))}
      </div>
    </LookupDiagram>
  );
}

export function RelationalGraphLookup({ step }: { step: number }) {
  const instructions = ['Busca no índice pela origem 7.', 'Busca de novo no índice pela origem 12.', 'O segundo vínculo leva à pessoa 18.'];

  return (
    <LookupDiagram label="Junção por índice. A primeira busca pela origem 7 encontra o vínculo para 12. Uma nova busca pela origem 12 encontra a pessoa 18." status={instructions[step]}>
      <div className="lookup-rows">
        <div className="lookup-field-headings lookup-link-fields"><span>Origem</span><span>Destino</span></div>
        {[[5, 9], [7, 12], [12, 18]].map(([origin, target]) => (
          <div className="lookup-page lookup-record lookup-link-fields" data-active={origin === (step === 0 ? 7 : 12)} key={origin}>
            <code>{origin}</code><code data-match={step === 2 && target === 18}>{target}</code>
          </div>
        ))}
      </div>
    </LookupDiagram>
  );
}

export function GraphLookup({ step }: { step: number }) {
  const instructions = ['O nó 7 já foi localizado.', 'Segue a referência do nó 7 para o nó 12.', 'Segue a referência do nó 12 para o nó 18.'];

  return (
    <LookupDiagram label="Grafo. A partir do nó 7, a travessia segue a referência para o nó 12 e depois a referência para o nó 18." status={instructions[step]}>
      <div className="lookup-graph">
        {[7, 12, 18].map((node, index) => (
          <div className="lookup-page lookup-graph-node" data-active={step >= index} key={node}>
            <span>Nó</span><code>{node}</code>
          </div>
        ))}
      </div>
    </LookupDiagram>
  );
}

const recipe = { id: 7, name: 'Omelete', ingredients: ['Ovos', 'Sal'] };

export function RelationalRecipeLookup({ step }: { step: number }) {
  const instructions = ['Localiza o nome na tabela Receitas.', 'Busca os ingredientes com receita_id igual a 7.', 'A junção reúne o nome da receita e os ingredientes.'];

  return (
    <LookupDiagram label="A tabela Receitas tem as colunas id e nome. A tabela Ingredientes da receita tem as colunas receita_id e ingrediente. A junção usa o ID 7 para reunir Omelete, Ovos e Sal." status={instructions[step]}>
      <div className="lookup-tables">
        <div className="lookup-page lookup-table" data-active={step !== 1}>
          <table>
            <caption>Receitas</caption>
            <thead>
              <tr><th scope="col">id</th><th scope="col">nome</th></tr>
            </thead>
            <tbody>
              <tr><td><code data-match={step > 0}>{recipe.id}</code></td><td>{recipe.name}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="lookup-page lookup-table" data-active={step > 0}>
          <table>
            <caption>Ingredientes da receita</caption>
            <thead>
              <tr><th scope="col">receita_id</th><th scope="col">ingrediente</th></tr>
            </thead>
            <tbody>
              {recipe.ingredients.map((ingredient) => (
                <tr key={ingredient}>
                  <td><code data-match={step > 0}>{recipe.id}</code></td><td>{ingredient}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </LookupDiagram>
  );
}

export function DocumentRecipeLookup({ step }: { step: number }) {
  const instructions = ['Localiza o documento da receita 7.', 'O nome e os ingredientes estão no mesmo documento.', 'A leitura devolve a receita com a lista de ingredientes.'];

  return (
    <LookupDiagram label="O documento da receita 7 guarda o nome Omelete e uma lista com os ingredientes ovos e sal. A leitura obtém o nome e a lista juntos." status={instructions[step]}>
      <div className="lookup-page lookup-document" data-active="true">
        <strong>Receita {recipe.id}</strong>
        <div className="lookup-document-fields" data-active={step > 0}>
          <span>Nome</span><strong>{recipe.name}</strong>
          <span>Ingredientes</span><strong>{recipe.ingredients.join(' · ')}</strong>
        </div>
      </div>
    </LookupDiagram>
  );
}
