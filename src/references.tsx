import { SlideFrame } from './components';
import nosqlCover from './assets/books/nosql-essencial.jpg';
import internalsCover from './assets/books/database-internals.jpg';
import mongodbCover from './assets/books/mongodb-definitive-guide.jpg';

const books = [
  {
    title: 'NoSQL Essencial',
    author: 'Pramod J. Sadalage e Martin Fowler',
    cover: nosqlCover,
    description: 'Origem do termo, agregados, quatro famílias e compromissos de distribuição.',
    chapters: 'Cap. 1–5, 8–11 e 13',
  },
  {
    title: 'Database Internals',
    author: 'Alex Petrov',
    cover: internalsCover,
    description: 'Páginas, índices, log, transações e coordenação entre nós.',
    chapters: 'Cap. 1–2, 5–11 e 13',
  },
  {
    title: 'MongoDB: The Definitive Guide',
    author: 'Shannon Bradshaw, Eoin Brazil e Kristina Chodorow · 3ª edição',
    cover: mongodbCover,
    description: 'Documentos, transações, conjuntos de réplicas e chaves de partição.',
    chapters: 'Cap. 2, 8 e 10–16',
  },
];

export function ReferencesSlide() {
  return (
    <SlideFrame
      section="Referências"
      title="Livros utilizados"
      intro="Leituras recomendadas para aprofundar o tema."
    >
      <ul className="book-grid">
        {books.map((book) => (
          <li className="book-card" key={book.title}>
            <img src={book.cover} alt={`Capa de ${book.title}`} />
            <div>
              <h2>{book.title}</h2>
              <p className="book-author">{book.author}</p>
              <p>{book.description}</p>
              <p className="book-chapters">{book.chapters}</p>
            </div>
          </li>
        ))}
      </ul>
    </SlideFrame>
  );
}
