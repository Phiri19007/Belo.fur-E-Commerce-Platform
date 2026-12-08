function PhilosophyBanner() {
  return (
    <section id="philosophy" className="py-16 border-b border-slate-100 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden bg-slate-900 text-white p-8 sm:p-14">
          <img
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1400"
            alt="Craftsmanship Timber Preview"
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="text-eyebrow">
              Honest Design & Materials
            </span>
            <h2 className="text-banner-title text-white">
              Crafted from solid timber & organic fabrics built to outlast trends.
            </h2>
            <p className="text-body-sm text-slate-300">
              Every curve, join, and silhouette engineered by Studio Belo balances architectural purity with everyday comfort. Sustainable timber harvested with zero waste.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PhilosophyBanner;