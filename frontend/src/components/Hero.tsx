
function Hero() {
  const handleShopCollection = () => {
    document.getElementById('categories')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <section className="bg-[#F8FAFC] py-12 lg:py-20 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* Hero Text */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <span className="text-eyebrow">
              Signature Collection
            </span>

            <h1 className="text-hero-title">
              Aaram Kedara Series
            </h1>

            <p className="text-body-lg max-w-xl mx-auto lg:mx-0">
              Elevated luxury furniture crafted for modern spaces.
              Engineered with sculptural symmetry, organic oak elements,
              and premium ergonomic bouclé.
            </p>

            {/* Shop Collection Button */}
            <div className="pt-2 flex justify-center lg:justify-start">
              <button
                type="button"
                onClick={handleShopCollection}
                className="text-btn-label bg-[#111827] text-white px-8 py-4 rounded-xl hover:bg-slate-800 transition-colors shadow-sm inline-block"
              >
                Shop Collection
              </button>
            </div>
          </div>

          {/* Hero Image */}
          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden bg-slate-100 aspect-4/3 group shadow-sm border border-slate-200/60">
              <img
                src="https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&q=80&w=1000"
                alt="Aaram Kedara Accent Chair"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default Hero;
