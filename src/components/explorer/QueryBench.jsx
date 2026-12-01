import QueryCard from './QueryCard';

export default function QueryBench({ title, specs }) {
  return (
    <section className="query-bench">
      <h2 className="query-bench__title">{title}</h2>
      <div className="query-bench__grid">
        {specs.map((spec) => (
          <QueryCard key={spec.id} spec={spec} />
        ))}
      </div>
    </section>
  );
}
