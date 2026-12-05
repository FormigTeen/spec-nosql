import { HistorySlide } from './foundations';
import { BaseSlide } from './distributed';
import {
  DocumentsComparisonSlide, GraphComparisonSlide, KeyValueComparisonSlide, WideColumnsComparisonSlide,
} from './models';
import { MongoComparisonSlide, MongoCoverSlide, ReplicaSetSlide, ShardedClusterSlide, StandaloneSlide } from './mongodb';
import { LocalAcidSlide, ScalingSlide, ServerOutageSlide, SingleServerSlide } from './opening';
import { ReferencesSlide } from './references';
import { CapSlide, ClosingSlide, CoverSlide, PartitionSlide } from './slides';

export const sections = [
  { id: 'references', label: 'Referências' },
  { id: 'single-server', label: 'Um servidor' },
  { id: 'transaction', label: 'A transação' },
  { id: 'multi-server', label: 'Multi servidores' },
  { id: 'models', label: 'NoSQL' },
  { id: 'mongodb', label: 'MongoDB' },
] as const;

type Section = (typeof sections)[number]['id'];

type Lesson = {
  id: string;
  title: string;
  section?: Section;
  render: () => JSX.Element;
};

export const lessons: Lesson[] = [
  { id: 'inicio', title: 'Quando o banco precisa crescer', render: CoverSlide },
  { id: 'referencias', title: 'Livros utilizados', section: 'references', render: ReferencesSlide },
  { id: 'um-servidor', title: 'O cenário inicial', section: 'single-server', render: SingleServerSlide },
  { id: 'acid-local', title: 'Garantias da transação', section: 'transaction', render: LocalAcidSlide },
  { id: 'escala', title: 'E se chegarem mais requisições?', section: 'multi-server', render: ScalingSlide },
  { id: 'queda', title: 'E se o servidor parar?', section: 'multi-server', render: ServerOutageSlide },
  { id: 'particao', title: 'E se as duas máquinas perderem contato?', section: 'multi-server', render: PartitionSlide },
  { id: 'cap', title: 'O que o teorema CAP explica?', section: 'multi-server', render: CapSlide },
  { id: 'base', title: 'O que o cliente vê durante uma atualização?', section: 'multi-server', render: BaseSlide },
  { id: 'historia', title: 'Da escala da web ao nome NoSQL', section: 'models', render: HistorySlide },
  { id: 'familias', title: 'Como recuperar uma sessão pelo ID?', section: 'models', render: KeyValueComparisonSlide },
  { id: 'familia-colunas', title: 'Como ler a série de um sensor?', section: 'models', render: WideColumnsComparisonSlide },
  { id: 'familia-grafos', title: 'Quanto custa percorrer relações?', section: 'models', render: GraphComparisonSlide },
  { id: 'familia-documentos', title: 'Como carregar uma receita?', section: 'models', render: DocumentsComparisonSlide },
  { id: 'mongodb', title: 'O que muda quando o MongoDB ganha mais máquinas?', section: 'mongodb', render: MongoCoverSlide },
  { id: 'mongodb-standalone', title: 'Standalone · uma instância', section: 'mongodb', render: StandaloneSlide },
  { id: 'mongodb-replica-set', title: 'Replica set · cópias e eleição', section: 'mongodb', render: ReplicaSetSlide },
  { id: 'mongodb-sharded-cluster', title: 'Sharded cluster · dados divididos', section: 'mongodb', render: ShardedClusterSlide },
  { id: 'mongodb-comparacao', title: 'O que cada implantação acrescenta?', section: 'mongodb', render: MongoComparisonSlide },
  { id: 'fim', title: 'Perguntas?', render: ClosingSlide },
];
