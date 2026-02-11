import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import axios from 'axios';
import { ProductCard } from '../components/ui/ProductCard';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await axios.get(`${API}/products?featured=true`);
        setFeaturedProducts(response.data.slice(0, 4));
      } catch (error) {
        console.error('Error fetching featured products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <main className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center" data-testid="hero-section">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1677188531651-93bac644e2a4?w=1920&q=80"
            alt="Beumont Club Hero"
            className="w-full h-full object-cover"
            style={{ filter: 'brightness(0.3)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-transparent to-background" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 w-full max-w-[1920px] mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-3xl"
          >
            <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-4">
              STREETWEAR LUXURY — EST. 2024
            </p>
            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-black leading-[0.9] mb-8">
              DEFINE
              <br />
              YOUR
              <br />
              <span className="text-text-secondary">STYLE</span>
            </h1>
            <p className="font-body text-lg md:text-xl text-text-secondary max-w-lg mb-10">
              Peças exclusivas que misturam o espírito urbano com a sofisticação do luxo. 
              Para quem não segue tendências, mas as cria.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/products"
                className="btn-primary px-8 py-4 inline-flex items-center justify-center gap-3"
                data-testid="hero-shop-btn"
              >
                EXPLORAR COLEÇÃO
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/products?featured=true"
                className="btn-secondary px-8 py-4 inline-flex items-center justify-center"
                data-testid="hero-featured-btn"
              >
                DESTAQUES
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="font-mono text-[10px] tracking-widest text-text-secondary">SCROLL</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <ChevronDown size={20} className="text-text-secondary" />
          </motion.div>
        </motion.div>
      </section>

      {/* Featured Products */}
      <section className="py-24 md:py-32" data-testid="featured-section">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-16">
            <div>
              <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-2">
                COLLECTION
              </p>
              <h2 className="font-display text-3xl md:text-5xl font-black">
                FEATURED
              </h2>
            </div>
            <Link
              to="/products"
              className="mt-4 md:mt-0 font-display text-sm tracking-widest text-text-secondary hover:text-white transition-colors inline-flex items-center gap-2"
              data-testid="view-all-link"
            >
              VER TODOS
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <div className="aspect-[3/4] skeleton" />
                  <div className="h-4 skeleton w-3/4" />
                  <div className="h-4 skeleton w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {featuredProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Brand Statement / Bento Grid */}
      <section className="py-24 md:py-32 border-t border-border-color" data-testid="brand-section">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8">
            {/* Large Image Block */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="md:col-span-7 aspect-[4/3] md:aspect-auto md:row-span-2 relative overflow-hidden"
            >
              <img
                src="https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=1200&q=80"
                alt="Streetwear lifestyle"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <p className="font-mono text-xs tracking-widest text-text-secondary mb-2">
                  PHILOSOPHY
                </p>
                <h3 className="font-display text-2xl md:text-3xl font-black">
                  STREETWEAR
                  <br />
                  MEETS LUXURY
                </h3>
              </div>
            </motion.div>

            {/* Text Block */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="md:col-span-5 bg-surface p-8 md:p-12 flex flex-col justify-center border border-border-color"
            >
              <p className="font-mono text-xs tracking-widest text-text-secondary mb-4">
                ABOUT US
              </p>
              <h3 className="font-display text-2xl md:text-3xl font-black mb-6">
                CRAFTED FOR
                <br />
                THE BOLD
              </h3>
              <p className="font-body text-text-secondary leading-relaxed">
                Cada peça da Beumont Club é criada para aqueles que entendem 
                que estilo é uma declaração. Misturamos materiais premium com 
                cortes arrojados, criando peças que transcendem o temporal.
              </p>
            </motion.div>

            {/* Stats Block */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="md:col-span-5 bg-surface-highlight p-8 md:p-12 border border-border-color"
            >
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <p className="font-display text-4xl md:text-5xl font-black">50+</p>
                  <p className="font-mono text-xs tracking-widest text-text-secondary mt-2">
                    EXCLUSIVE PIECES
                  </p>
                </div>
                <div>
                  <p className="font-display text-4xl md:text-5xl font-black">10K</p>
                  <p className="font-mono text-xs tracking-widest text-text-secondary mt-2">
                    CLUB MEMBERS
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-24 md:py-32 border-t border-border-color" data-testid="categories-section">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12">
          <div className="text-center mb-12 md:mb-16">
            <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-2">
              BROWSE BY
            </p>
            <h2 className="font-display text-3xl md:text-5xl font-black">
              CATEGORIES
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[
              { name: 'JACKETS', image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80', category: 'jackets' },
              { name: 'HOODIES', image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80', category: 'hoodies' },
              { name: 'PANTS', image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80', category: 'pants' },
              { name: 'TEES', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80', category: 'tshirts' },
            ].map((cat, index) => (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={`/products?category=${cat.category}`}
                  className="group block relative aspect-[3/4] overflow-hidden"
                  data-testid={`category-${cat.category}`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    style={{ filter: 'brightness(0.6)' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <h3 className="font-display text-xl md:text-2xl font-black group-hover:text-text-secondary transition-colors">
                      {cat.name}
                    </h3>
                    <span className="font-mono text-xs tracking-widest text-text-secondary mt-2 inline-flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      EXPLORAR <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 md:py-32 border-t border-border-color bg-surface" data-testid="cta-section">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-4">
              JOIN THE CLUB
            </p>
            <h2 className="font-display text-4xl md:text-6xl lg:text-7xl font-black mb-8">
              READY TO ELEVATE
              <br />
              YOUR WARDROBE?
            </h2>
            <Link
              to="/products"
              className="btn-primary px-10 py-5 inline-flex items-center gap-3 text-lg"
              data-testid="cta-shop-btn"
            >
              SHOP NOW
              <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
};
