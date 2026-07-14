import AnimatedSection from "@/components/AnimatedSection";
import CategoriesSection from "@/components/CategoriesSection";
import FAQSection from "@/components/FAQSection";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import TestimonialsSection from "@/components/TestimonialsSection";
import TrustedBySection from "@/components/TrustedBySection";
import sampleProducts from "@/lib/sampleProducts";


export default function LandingPage() {
  const featured = sampleProducts.slice(0, 4);

  return (
    <>
      <Hero />

      <TrustedBySection />

      <AnimatedSection>
        <CategoriesSection />
      </AnimatedSection>

      <AnimatedSection className="max-w-7xl mx-auto px-4 md:px-8 py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="uppercase tracking-[0.2em] text-xs font-semibold text-plum">
              Editor&apos;s Pick
            </span>
            <h2 className="font-display text-3xl mt-2 text-ink">Featured pieces</h2>
          </div>
          <a href="/products" className="text-sm font-medium text-ink/60 hover:text-plum">
            View all →
          </a>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </AnimatedSection>

      <AnimatedSection className="bg-ink text-white py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid md:grid-cols-3 gap-10 text-center">
          <div>
            <h3 className="font-display text-2xl mb-2">Free Shipping</h3>
            <p className="text-white/50 text-sm">On all orders over $150, worldwide.</p>
          </div>
          <div>
            <h3 className="font-display text-2xl mb-2">30-Day Returns</h3>
            <p className="text-white/50 text-sm">Not the right fit? Send it back, no questions.</p>
          </div>
          <div>
            <h3 className="font-display text-2xl mb-2">Secure Checkout</h3>
            <p className="text-white/50 text-sm">Paystack &amp; Flutterwave, fully encrypted.</p>
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection>
        <TestimonialsSection />
      </AnimatedSection>

      <AnimatedSection>
        <FAQSection />
      </AnimatedSection>

      <AnimatedSection className="max-w-7xl mx-auto px-4 md:px-8 py-20 text-center">
        <h2 className="font-display text-3xl md:text-4xl text-ink max-w-xl mx-auto">
          Join the list for early access to new drops.
        </h2>
        <form className="mt-8 flex max-w-md mx-auto gap-2">
          <input
            type="email"
            required
            placeholder="you@example.com"
            className="flex-1 border border-line rounded-full px-5 py-3 outline-none focus-ring"
          />
          <button className="bg-ink text-white px-6 py-3 rounded-full font-medium hover:bg-plum transition-colors">
            Subscribe
          </button>
        </form>
      </AnimatedSection>
    </>
  );
}
