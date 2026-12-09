# NoSQL em clusters

Apresentação e monografia em português para a disciplina de Sistemas Distribuídos. A aula de 20 minutos apresenta a origem e as famílias do NoSQL, acompanha uma aplicação desde as primeiras leituras e escritas em um servidor até a distribuição em várias máquinas e termina comparando três implantações do MongoDB.

[Apresentação no GitHub Pages](https://formigteen.github.io/spec-nosql/) · [Monografia em PDF](https://formigteen.github.io/spec-nosql/monografia.pdf)

## Executar

Com Node.js e Yarn Classic:

```bash
yarn install --frozen-lockfile
yarn start
```

Abra `http://localhost:3001`. Use as setas do teclado, os controles no rodapé ou os temas no cabeçalho para navegar pelos slides. Use os botões de cada demonstração para avançar ou selecionar uma opção. Na versão compacta, o seletor permite ir a qualquer slide.

```bash
yarn build
```

O build de produção fica em `dist/`.

O workflow verifica o TypeScript e gera o build nos pull requests para `main`. A cada push para `main`, o GitHub Pages publica os slides e o `monografia.pdf` presente no repositório.

## Monografia

O texto-fonte está em `monografia.tex`. Para gerar o PDF com o sumário e as referências internas atualizados, execute o comando duas vezes com uma distribuição TeX que inclua Babel e TikZ.

```bash
pdflatex -interaction=nonstopmode -halt-on-error monografia.tex
```

## Roteiro de 20 minutos

| Tempo | Slides | Demonstração |
| --- | --- | --- |
| 0:00–1:00 | 1–2 | Abra com a passagem de um servidor para várias máquinas e apresente as referências. |
| 1:00–4:00 | 3–7 | Situe Bigtable, Dynamo e o encontro de 2009. Compare uma operação por família com o desenho relacional em cerca de 35 segundos por slide. |
| 4:00–6:30 | 8–9 | Passe dos modelos de dados para o cenário inicial da aplicação. Mostre o que o cliente observa em um servidor e use a transferência de créditos para explicar as quatro propriedades do ACID. |
| 6:30–9:30 | 10–11 | Aumente a carga, amplie a máquina e compare com três máquinas. Em seguida, derrube o servidor, crie uma cópia após a recuperação e teste a leitura durante uma nova falha. |
| 9:30–14:00 | 12–14 | Interrompa a comunicação e compare as respostas de B. Selecione uma propriedade no CAP para revelar as duas duplas. No BASE, registre uma curtida e compare os servidores com as últimas leituras dos clientes antes e depois da atualização. |
| 14:00–20:00 | 15–20 | Retome o MongoDB, apresentado na comparação de documentos, e comece pelo standalone. No replica set, mostre o oplog, isole C e reconecte-o para acompanhar a eleição. No sharded cluster, siga as duas consultas por ID e a consulta por nome entre os quatro replica sets. Compare os três modos e abra para perguntas. |

A ordem dos slides fica em `src/lessons.ts`. Os exemplos de abertura ficam em `src/opening.tsx` e os de MongoDB em `src/mongodb.tsx`.

## Transcrições consultadas

| Livro | Localização no acervo Kindle | Trechos usados |
| --- | --- | --- |
| [NoSQL Essencial](https://novatec.com.br/livros/nosql-essencial/), Pramod J. Sadalage e Martin Fowler | `kindle-ai-py/data/B07V5635ZQ/transcripts/1caae4021c9a55407d101665/transcricao.md` | Cap. 1, especialmente §1.5 para Strozzi e o encontro de 2009. Cap. 2–5 para agregados, distribuição, consistência, BASE e quóruns. Cap. 8–11 para os quatro modelos. |
| [Database Internals](https://www.oreilly.com/library/view/database-internals/9781492040330/), Alex Petrov | `kindle-ai-py/data/B07XW76VHZ/transcripts/7c99edebfcebd4b48587568a/transcricao.md` | Cap. 1–2 para arquitetura e árvores B. Cap. 5–7 para transações, recuperação, WiredTiger e LSM. Cap. 9–11 e 13 para falhas, eleição, consistência e transações distribuídas. |
| [MongoDB: The Definitive Guide](https://www.oreilly.com/library/view/mongodb-the-definitive/9781491954454/), Shannon Bradshaw, Eoin Brazil e Kristina Chodorow, 3ª edição | `kindle-ai-py/data/B082J7DMBX/transcripts/35b30acf190a5fe52db517fc/transcricao.md` | Cap. 2 e 8 para documentos e transações. Cap. 10–13 para standalone, replica sets, eleições e oplog. Cap. 14–16 para componentes do cluster, roteamento e escolha da chave de shard. |

As capas ficam em `src/assets/books/`. As fontes das imagens são a [Novatec](https://s3.novatec.com.br/capas-ampliadas/capa-ampliada-9788575223383.jpg) e o catálogo O’Reilly para [Database Internals](https://learning.oreilly.com/library/cover/9781492040330/400w/) e [MongoDB: The Definitive Guide](https://learning.oreilly.com/library/cover/9781491954454/400w/).

Os exemplos das famílias seguem os líderes de popularidade do DB-Engines em dezembro de 2026, considerando os modelos principais. [Redis · chave-valor](https://db-engines.com/en/ranking/key-value+store), [Apache Cassandra · famílias de colunas](https://db-engines.com/en/ranking/wide+column+store), [Neo4j · grafos](https://db-engines.com/en/ranking/graph+dbms) e [MongoDB · documentos](https://db-engines.com/en/ranking/document+store). Os logos vêm do [Devicon](https://github.com/devicons/devicon) e ficam em `src/assets/logos/`.

O roteiro também usa o [artigo original do Bigtable](https://www.usenix.org/legacy/events/osdi06/tech/chang/chang_html/index.html), o [artigo do Dynamo](https://www.amazon.science/publications/dynamo-amazons-highly-available-key-value-store), o [anúncio do encontro NoSQL](https://blog.deadcafe.org/posts/2009/05/12/nosql_2009/) e a [demonstração do teorema CAP](https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf).

As comparações usam os capítulos 1 e 2 de *Database Internals* para páginas, índices e planos de execução. Os casos de uso seguem as seções 8.3.1, 9.3.2, 10.3.1, 3.2 e 11.3.1 de *NoSQL Essencial*.

- Chave-valor e armazenamento ordenado em disco. [Busca por chave no Redis](https://redis.io/docs/latest/commands/get/), [expiração de chaves](https://redis.io/docs/latest/commands/set/) e [motor de armazenamento do Cassandra](https://cassandra.apache.org/doc/stable/cassandra/architecture/storage-engine.html).
- Custo das junções por índice e percurso de adjacências. [Planos de execução no PostgreSQL](https://www.postgresql.org/docs/18/using-explain.html) e [adjacência no Neo4j](https://neo4j.com/glossary/).
- Modos de implantação e armazenamento no MongoDB. [Standalone](https://www.mongodb.com/docs/manual/tutorial/convert-standalone-to-replica-set/), [eleições](https://www.mongodb.com/docs/manual/core/replica-set-elections/), [roteamento](https://www.mongodb.com/docs/manual/core/sharded-cluster-query-router/) e [WiredTiger](https://www.mongodb.com/docs/manual/core/wiredtiger/).
