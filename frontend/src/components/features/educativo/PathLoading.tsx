export function PathLoading() {
  return <section aria-busy="true" aria-label="Cargando unidades" className="mx-auto flex max-w-lg flex-col items-center gap-7 px-4 py-5">
    <span role="status" className="sr-only">Cargando tus unidades</span>
    <div aria-hidden="true" className="h-20 w-full rounded-2xl bg-duo-swan motion-safe:animate-pulse" />
    {[0, -28, 0, 28, 0].map((offset, index) => (
      <div key={index} aria-hidden="true" className="flex flex-col items-center gap-2 motion-safe:animate-pulse" style={{ transform: `translateX(${offset}px)` }}>
        <div className="h-16 w-16 rounded-full bg-duo-swan" />
        <div className="h-2 w-20 rounded-full bg-duo-swan" />
      </div>
    ))}
  </section>;
}
