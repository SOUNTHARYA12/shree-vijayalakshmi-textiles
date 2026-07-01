import Link from 'next/link';

export const metadata = {
  title: 'About Us',
  description: 'Learn about the heritage and story of Shree Vijayalakshmi Textiles'
};

export default function AboutPage() {
  const milestones = [
    { year: '1985', event: 'Founded in Dindigul, Tamil Nadu, with a small but passionate collection of Kanchipuram silks' },
    { year: '1992', event: 'Expanded to Banarasi and Patola collections, building partnerships with master weavers across India' },
    { year: '2001', event: 'Opened our flagship showroom, becoming the most trusted saree destination in the region' },
    { year: '2010', event: 'Launched our bridal consultation service, helping hundreds of brides find their perfect saree' },
    { year: '2024', event: 'Expanding online to bring authentic handloom sarees to customers across India and the world' },
  ];

  const values = [
    { icon: '🧵', title: 'Authenticity', desc: 'Every saree we carry is hand-verified for authenticity. We source directly from master weavers and certified handloom cooperatives.' },
    { icon: '💎', title: 'Quality', desc: 'Our quality standards are uncompromising. From the thread count to the zari purity, every detail matters to us.' },
    { icon: '🤝', title: 'Trust', desc: 'Built over 4 decades, our reputation rests on honest dealings, fair pricing, and genuine customer relationships.' },
    { icon: '🌿', title: 'Heritage', desc: 'We actively support traditional handloom weavers and help preserve India\'s rich textile heritage for future generations.' },
  ];

  const team = [
    { name: 'Shri. Vijayalakshmi Ramaswamy', role: 'Founder & Master Curator', desc: 'A third-generation textile connoisseur with 40+ years of experience in Indian silk weaves.' },
    { name: 'Smt. Meenakshi Ramaswamy', role: 'Bridal Consultant & Director', desc: 'Specializes in matching brides with their ideal saree, with a personal touch that has defined our bridal service.' },
    { name: 'Mr. Arjun Ramaswamy', role: 'Operations & Digital', desc: 'Leading our digital transformation to bring our authentic collection to customers nationwide.' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-maroon-950 via-maroon-900 to-maroon-800 text-white py-24 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-16 left-16 w-80 h-80 rounded-full border-2 border-gold-400" />
          <div className="absolute bottom-8 right-8 w-64 h-64 rounded-full border border-gold-400" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <p className="text-gold-400 font-serif italic text-xl mb-3">Est. 1985, Dindigul</p>
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-5">Our Story</h1>
          <p className="text-maroon-100 text-lg leading-relaxed max-w-2xl mx-auto">
            Four decades of weaving trust, tradition, and timeless elegance into every saree we offer.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <p className="text-gold-600 font-serif italic text-lg mb-2">The beginning</p>
              <h2 className="text-3xl font-serif font-bold text-maroon-800 mb-4">A Passion for Authentic Weaves</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Shree Vijayalakshmi Textiles was founded in 1985 in the heart of Dindigul, Tamil Nadu, by a family who believed that every woman deserves to wear a saree that tells a story. What began as a modest collection of Kanchipuram silks has grown into one of the region's most trusted names in ethnic wear.
              </p>
              <p className="text-gray-600 leading-relaxed mb-4">
                Our founder, inspired by his grandmother's exquisite saree collection, set out to ensure that the art of the handloom weaver reached the modern woman with its authenticity fully intact. Every saree in our collection is hand-picked, quality-verified, and comes with a story of its origins.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Today, we are proud to be the bridge between India's master weavers and discerning customers who value tradition, craftsmanship, and quality above all.
              </p>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden shadow-luxury aspect-[4/5]">
                <img src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=750&fit=crop" alt="Our Store" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-5 -right-5 bg-gradient-luxury text-white rounded-2xl p-5 shadow-xl">
                <p className="text-3xl font-bold font-serif">40+</p>
                <p className="text-sm text-maroon-200">Years of Trust</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-16">
            {[
              { value: '40+', label: 'Years in Business' },
              { value: '10,000+', label: 'Happy Customers' },
              { value: '500+', label: 'Saree Varieties' },
              { value: '50+', label: 'Weaver Partners' },
            ].map(s => (
              <div key={s.label} className="text-center bg-maroon-50 rounded-2xl p-6">
                <p className="text-3xl font-serif font-bold text-maroon-800 mb-1">{s.value}</p>
                <p className="text-sm text-gray-600">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 px-4 bg-cream">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-gold-600 font-serif italic">What drives us</p>
            <h2 className="text-3xl font-serif font-bold text-maroon-800">Our Values</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <div key={v.title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-luxury transition-shadow">
                <div className="text-4xl mb-4">{v.icon}</div>
                <h3 className="font-serif font-bold text-maroon-800 text-lg mb-2">{v.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-gold-600 font-serif italic">Our journey</p>
            <h2 className="text-3xl font-serif font-bold text-maroon-800">Milestones</h2>
          </div>
          <div className="relative">
            <div className="absolute left-16 top-0 bottom-0 w-0.5 bg-gradient-to-b from-maroon-800 via-gold-400 to-maroon-200" />
            <div className="space-y-8">
              {milestones.map((m, i) => (
                <div key={m.year} className="flex gap-8 items-start">
                  <div className="w-8 text-right flex-shrink-0">
                    <span className="text-sm font-bold text-gold-600 block mt-1">{m.year}</span>
                  </div>
                  <div className="w-6 h-6 rounded-full bg-maroon-800 flex-shrink-0 mt-0.5 flex items-center justify-center z-10 relative">
                    <div className="w-2 h-2 rounded-full bg-gold-400" />
                  </div>
                  <div className="flex-1 pb-2">
                    <p className="text-gray-700 leading-relaxed">{m.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 px-4 bg-cream">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-gold-600 font-serif italic">The people behind</p>
            <h2 className="text-3xl font-serif font-bold text-maroon-800">Our Family</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {team.map(member => (
              <div key={member.name} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
                <div className="w-20 h-20 bg-maroon-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl font-serif font-bold text-maroon-800">{member.name[0]}</span>
                </div>
                <h3 className="font-serif font-bold text-maroon-800 text-lg mb-1">{member.name}</h3>
                <p className="text-gold-600 text-sm font-medium mb-3">{member.role}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{member.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-gradient-luxury text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-serif font-bold mb-4">Visit Our Store</h2>
          <p className="text-maroon-100 mb-8">Experience our collection in person. Our experts will help you find the perfect saree for every occasion.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact" className="btn-gold">Get Directions</Link>
            <Link href="/products" className="border-2 border-white/40 text-white hover:border-white px-6 py-3 rounded-lg font-medium transition-all text-center">Shop Online</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
