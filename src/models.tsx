import { useContext, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { DeckContext, SlideContext } from 'spectacle';
import cassandraLogo from './assets/logos/cassandra.svg';
import mongoLogo from './assets/logos/mongodb.svg';
import neo4jLogo from './assets/logos/neo4j.svg';
import redisLogo from './assets/logos/redis.svg';
import { ChoiceBar, Reveal, SlideFrame, useReducedMotion } from './components';
import {
  BPlusLookup, ColumnFieldLookup, DocumentRecipeLookup, GraphLookup,
  HashLookup, RelationalGraphLookup, RelationalRecipeLookup, RowFieldLookup,
} from './family-diagrams';

type Family = {
  title: string;
  example: string;
  problem: string;
  data: string[];
  access: string;
  model: string;
  mechanics: string;
  limit: string;
};

const families = {
  keyValue: {
    title: 'Chave-valor',
    example: 'Dynamo',
    problem: 'Um serviço precisa recuperar uma sessão pelo identificador, mesmo quando parte da infraestrutura está indisponível.',
    data: ['sessao:a9f → { "idioma": "pt-BR", "tema": "escuro" }'],
    access: 'GET sessao:a9f',
    model: 'Uma chave identifica o valor. A aplicação lê ou grava a sessão como uma unidade.',
    mechanics: 'No Dynamo original, o hash da chave encontra as réplicas responsáveis. O sistema usa versões para lidar com escritas concorrentes e admite diferentes mecanismos locais de persistência.',
    limit: 'Buscar sessões por atributos do valor, como idioma, pede outro caminho de acesso. Versões concorrentes podem exigir reconciliação.',
  },
  columns: {
    title: 'Famílias de colunas',
    example: 'Bigtable e Cassandra',
    problem: 'Uma plataforma registra eventos de muitos sensores. A leitura mais comum pede uma janela de tempo para um sensor.',
    data: [
      'SELECT minuto, temperatura FROM medidas',
      "WHERE sensor = 'S7' AND dia = '2026-12-04'",
      '  AND minuto >= 600;',
    ],
    access: 'Dentro de (S7, dia): 10:00 → 21,4 °C · 10:01 → 21,5 °C',
    model: 'Organiza dados por chaves. No exemplo Cassandra, (sensor, dia) é a chave de partição composta e minuto ordena as linhas dentro dela.',
    mechanics: 'Cassandra combina ideias do modelo do Bigtable e da distribuição do Dynamo. O motor agrupa escritas em memtables e SSTables, que são compactadas em disco.',
    limit: 'Consultar todos os sensores por temperatura favorece outro desenho. Uma partição muito acessada pode concentrar a carga em poucas réplicas.',
  },
  documents: {
    title: 'Documentos',
    example: 'MongoDB',
    problem: 'Um catálogo de páginas reúne artigos, mapas e vídeos com campos diferentes e precisa filtrar seu conteúdo.',
    data: [
      '{ "slug": "mapa-da-cidade",',
      '  "formato": "mapa",',
      '  "tags": ["cidades", "geografia"],',
      '  "camadas": [{ "nome": "trânsito" }] }',
    ],
    access: 'db.paginas.find({ tags: "geografia" })',
    model: 'O banco armazena BSON, com campos, listas e objetos aninhados. Pode validar o esquema e indexar campos usados nas consultas.',
    mechanics: 'No WiredTiger, árvores B organizam páginas. O journal registra alterações, e os checkpoints dão um ponto de recuperação do qual o journal pode ser reaplicado.',
    limit: 'Incorporar dados favorece leituras e escritas locais ao documento. Atualizar cópias espalhadas ou operar entre shards aumenta o trabalho de coordenação.',
  },
  graphs: {
    title: 'Grafos',
    example: 'Neo4j',
    problem: 'Um índice de páginas precisa encontrar quais endereços são alcançáveis seguindo ligações a partir de uma página inicial.',
    data: ['(/inicio) —LINK→ (/mapas) —LINK→ (/rotas)'],
    access: 'Seguir até dois links a partir de /inicio.',
    model: 'Páginas são nós e links são relações. Uma consulta descreve o caminho e devolve vizinhos ou percursos.',
    mechanics: 'Um índice pode encontrar o nó inicial. O motor expande as relações desse nó para localizar os próximos, usando a conectividade armazenada pelo grafo.',
    limit: 'Nós com muitos vizinhos ampliam o trabalho. Se os percursos atravessarem partições, cada expansão pode exigir comunicação com outras máquinas.',
  },
} satisfies Record<string, Family>;

function FamilySlide({ family }: { family: Family }) {
  return (
    <SlideFrame section="Material de apoio" title={family.title} intro={family.problem}>
      <div className="family-detail">
        <div className="code-panel">
          <p className="technical-label">{family.example} · exemplo</p>
          <pre><code>{family.data.join('\n')}</code></pre>
          <p className="read-value">{family.access}</p>
        </div>
        <dl className="family-analysis">
          <div><dt>Como o dado é visto</dt><dd>{family.model}</dd></div>
          <div><dt>O que acontece por baixo</dt><dd>{family.mechanics}</dd></div>
          <div><dt>Onde aparece o custo</dt><dd>{family.limit}</dd></div>
        </dl>
      </div>
    </SlideFrame>
  );
}

export function KeyValueSlide() { return <FamilySlide family={families.keyValue} />; }
export function WideColumnsSlide() { return <FamilySlide family={families.columns} />; }
export function DocumentsSlide() { return <FamilySlide family={families.documents} />; }
export function GraphSlide() { return <FamilySlide family={families.graphs} />; }

const storageSteps = [
  {
    id: 'write', label: 'Receber escrita',
    heading: 'Log e memtable',
    detail: 'O servidor registra a alteração no log de recuperação e atualiza a memtable, uma estrutura ordenada na memória.',
    views: ['Log · medida nova', 'Memtable · medida nova', 'SSTable antiga · medidas anteriores'],
  },
  {
    id: 'flush', label: 'Descarregar em disco',
    heading: 'Nova SSTable',
    detail: 'Ao crescer, a memtable é gravada em uma SSTable ordenada e imutável. A leitura combina as fontes relevantes.',
    views: ['Memtable descarregada', 'SSTable nova · medida nova', 'SSTable antiga · medidas anteriores'],
  },
  {
    id: 'compact', label: 'Compactar',
    heading: 'Mesclar arquivos',
    detail: 'O motor combina arquivos. A política de retenção define quais versões podem ser descartadas.',
    views: ['Ler as SSTables', 'Mesclar registros ordenados', 'Gravar a SSTable consolidada'],
  },
] as const;

export function StorageEngineSlide() {
  const [id, setId] = useState<(typeof storageSteps)[number]['id']>('write');
  const step = storageSteps.find((item) => item.id === id)!;

  return (
    <SlideFrame
      section="Material de apoio"
      title="Por dentro de uma escrita no Cassandra"
      intro="O sensor continua enviando leituras. No motor LSM do Cassandra, as escritas são agrupadas na memória e depois gravadas em arquivos ordenados."
    >
      <div className="lab">
        <ChoiceBar label="Etapa de armazenamento LSM" value={id} choices={storageSteps} onChange={setId} />
        <Reveal className="lab-grid" key={id}>
          <ol className="storage-flow" aria-label="Estado dos dados">
            {step.views.map((value) => <li key={value}>{value}</li>)}
          </ol>
          <div className="lab-copy" role="status"><h3>{step.heading}</h3><p>{step.detail}</p></div>
        </Reveal>
      </div>
      <p className="takeaway"><strong>O custo muda de lugar.</strong> Uma B+ pode atualizar e dividir páginas. Uma LSM agrupa gravações, mas a leitura pode consultar vários arquivos e a compactação reescreve dados. A escolha é do motor de armazenamento.</p>
    </SlideFrame>
  );
}

type FamilyApproach = {
  heading: string;
  detail: string;
  Diagram: ComponentType<{ step: number }>;
};

type FamilyComparison = {
  family: string;
  title: string;
  problem: string;
  relational: FamilyApproach;
  specialized: FamilyApproach & { technology: string; logo?: string };
  takeaway: ReactNode;
};

const familyComparisons = {
  keyValue: {
    family: families.keyValue.title,
    title: 'Como recuperar uma sessão pelo ID?',
    problem: 'A aplicação precisa buscar a sessão com ID 37.',
    relational: {
      heading: 'O índice B+ segue chaves em ordem',
      detail: 'Os separadores guiam a busca até a folha, que aponta para a linha da sessão.',
      Diagram: BPlusLookup,
    },
    specialized: {
      technology: 'Redis',
      logo: redisLogo,
      heading: 'A tabela hash indica onde buscar',
      detail: 'O hash da chave aponta para uma posição. Ali, o banco confere a chave e lê o valor associado.',
      Diagram: HashLookup,
    },
    takeaway: 'A árvore mantém a ordem para buscar intervalos. A tabela hash busca uma chave conhecida em tempo médio constante.',
  },
  wideColumns: {
    family: families.columns.title,
    title: 'Como ler a série de um sensor?',
    problem: 'Queremos ler só a temperatura das medições do sensor S7.',
    relational: {
      heading: 'Por linhas, cada medição fica junta',
      detail: 'Hora, temperatura e umidade ocupam a mesma linha. A leitura extrai a temperatura de cada linha acessada.',
      Diagram: RowFieldLookup,
    },
    specialized: {
      technology: 'Apache Cassandra',
      logo: cassandraLogo,
      heading: 'Por colunas, cada campo tem seu bloco',
      detail: 'No armazenamento colunar analítico do diagrama, a leitura percorre só o bloco de temperatura.',
      Diagram: ColumnFieldLookup,
    },
    takeaway: 'No Cassandra, uma tabela pode agrupar medições por sensor e dia e ordenar as linhas por horário.',
  },
  graphs: {
    family: families.graphs.title,
    title: 'Quanto custa percorrer relações?',
    problem: 'Parta da pessoa 7 e siga dois vínculos.',
    relational: {
      heading: 'A junção repete buscas por índice',
      detail: 'Neste plano, cada salto procura a origem na tabela de vínculos. Páginas fora do cache podem exigir leituras em disco.',
      Diagram: RelationalGraphLookup,
    },
    specialized: {
      technology: 'Neo4j',
      logo: neo4jLogo,
      heading: 'O grafo segue as referências',
      detail: 'Depois de localizar o nó inicial, o motor segue as relações armazenadas até os vizinhos.',
      Diagram: GraphLookup,
    },
    takeaway: 'As referências do grafo poupam novas buscas por índice a cada vínculo.',
  },
  documents: {
    family: families.documents.title,
    title: 'Como carregar uma receita?',
    problem: 'Ao abrir a receita 7, a tela precisa do nome e da lista de ingredientes.',
    relational: {
      heading: 'O ID reúne dados de duas tabelas',
      detail: 'Uma tabela guarda o nome. A outra guarda os ingredientes, ligados à receita pelo ID.',
      Diagram: RelationalRecipeLookup,
    },
    specialized: {
      technology: 'MongoDB',
      logo: mongoLogo,
      heading: 'Um documento guarda a receita inteira',
      detail: 'O documento BSON contém o nome da receita e a lista de ingredientes.',
      Diagram: DocumentRecipeLookup,
    },
    takeaway: 'Agrupar o nome e os ingredientes permite carregar a receita em uma leitura de documento.',
  },
} satisfies Record<string, FamilyComparison>;

const comparisonStepDurations = [1600, 1600, 2500];

function FamilyComparisonSlide({ comparison }: { comparison: FamilyComparison }) {
  const { relational, specialized } = comparison;
  const { useAnimations, inOverviewMode, inPrintMode } = useContext(DeckContext);
  const { isSlideActive } = useContext(SlideContext);
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const animate = useAnimations && !inOverviewMode && !inPrintMode && !reduceMotion;
  const currentStep = animate ? step : comparisonStepDurations.length - 1;

  useEffect(() => {
    if (!animate || !isSlideActive || paused) return;

    const timer = window.setTimeout(() => {
      setStep((current) => (current + 1) % comparisonStepDurations.length);
    }, comparisonStepDurations[step]);
    return () => window.clearTimeout(timer);
  }, [animate, isSlideActive, paused, step]);

  return (
    <SlideFrame section={`NoSQL · ${comparison.family}`} title={comparison.title} intro={comparison.problem}>
      <div className="family-comparison two-columns" data-step={currentStep}>
        <article className="concept-card family-comparison-card">
          <div className="family-technology"><span className="technical-label">Banco relacional · SQL</span></div>
          <h2>{relational.heading}</h2>
          <p>{relational.detail}</p>
          <relational.Diagram step={currentStep} />
        </article>
        <article className="concept-card family-comparison-card family-specialized">
          <div className="family-technology">
            {specialized.logo && <img src={specialized.logo} alt="" width={54} height={54} />}
            <strong>{specialized.technology}</strong>
          </div>
          <h2>{specialized.heading}</h2>
          <p>{specialized.detail}</p>
          <specialized.Diagram step={currentStep} />
        </article>
      </div>
      <div className="family-animation-footer">
        <p className="takeaway">{comparison.takeaway}</p>
        {animate && (
          <button type="button" className="secondary-action" onClick={() => setPaused((current) => !current)}>
            {paused ? 'Retomar animação' : 'Pausar animação'}
          </button>
        )}
      </div>
    </SlideFrame>
  );
}

export function KeyValueComparisonSlide() { return <FamilyComparisonSlide comparison={familyComparisons.keyValue} />; }
export function WideColumnsComparisonSlide() { return <FamilyComparisonSlide comparison={familyComparisons.wideColumns} />; }
export function GraphComparisonSlide() { return <FamilyComparisonSlide comparison={familyComparisons.graphs} />; }
export function DocumentsComparisonSlide() { return <FamilyComparisonSlide comparison={familyComparisons.documents} />; }
