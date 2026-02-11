import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import axios from 'axios';
import { ProductCard } from '../components/ui/ProductCard';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CATEGORIES = [
  { value: 'all', label: 'Todos' },
  { value: 'jackets', label: 'Jackets' },
  { value: 'hoodies', label: 'Hoodies' },
  { value: 'pants', label: 'Pants' },
  { value: 'tshirts', label: 'Tees' },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36'];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Mais Recentes' },
  { value: 'price-asc', label: 'Menor Preço' },
  { value: 'price-desc', label: 'Maior Preço' },
  { value: 'rating', label: 'Melhor Avaliados' },
];

export const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  
  // Filters
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [size, setSize] = useState(searchParams.get('size') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sortBy, setSortBy] = useState('newest');
  const search = searchParams.get('search') || '';

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category && category !== 'all') params.append('category', category);
        if (size) params.append('size', size);
        if (minPrice) params.append('min_price', minPrice);
        if (maxPrice) params.append('max_price', maxPrice);
        if (search) params.append('search', search);
        if (searchParams.get('featured')) params.append('featured', 'true');

        const response = await axios.get(`${API}/products?${params.toString()}`);
        let sorted = [...response.data];
        
        // Sort
        switch (sortBy) {
          case 'price-asc':
            sorted.sort((a, b) => a.price - b.price);
            break;
          case 'price-desc':
            sorted.sort((a, b) => b.price - a.price);
            break;
          case 'rating':
            sorted.sort((a, b) => b.average_rating - a.average_rating);
            break;
          default:
            sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }
        
        setProducts(sorted);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, size, minPrice, maxPrice, sortBy, search, searchParams]);

  const handleCategoryChange = (value) => {
    setCategory(value);
    const newParams = new URLSearchParams(searchParams);
    if (value === 'all') {
      newParams.delete('category');
    } else {
      newParams.set('category', value);
    }
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setCategory('all');
    setSize('');
    setMinPrice('');
    setMaxPrice('');
    setSearchParams(new URLSearchParams());
  };

  const activeFiltersCount = [
    category !== 'all' ? 1 : 0,
    size ? 1 : 0,
    minPrice ? 1 : 0,
    maxPrice ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  return (
    <main className="min-h-screen pt-20" data-testid="products-page">
      {/* Header */}
      <section className="py-12 md:py-16 border-b border-border-color">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-2">
              {search ? 'RESULTADOS PARA' : 'COLLECTION'}
            </p>
            <h1 className="font-display text-4xl md:text-6xl font-black">
              {search ? `"${search}"` : category !== 'all' ? category.toUpperCase() : 'ALL PRODUCTS'}
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Filters Bar */}
      <section className="py-4 border-b border-border-color sticky top-20 z-40 bg-background">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between gap-4">
            {/* Left Side - Filter Toggle & Categories */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className="flex items-center gap-2 font-display text-xs tracking-widest hover:text-text-secondary transition-colors"
                data-testid="filters-toggle-btn"
              >
                <SlidersHorizontal size={16} />
                FILTROS
                {activeFiltersCount > 0 && (
                  <span className="w-5 h-5 bg-white text-black text-[10px] flex items-center justify-center">
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              {/* Desktop Category Pills */}
              <div className="hidden md:flex items-center gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => handleCategoryChange(cat.value)}
                    className={`category-pill ${category === cat.value ? 'active' : ''}`}
                    data-testid={`category-filter-${cat.value}`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Side - Sort & Results Count */}
            <div className="flex items-center gap-4">
              <span className="hidden md:block font-mono text-xs text-text-secondary">
                {products.length} ITENS
              </span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px] bg-transparent border-border-color" data-testid="sort-select">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      {/* Filters Panel */}
      {filtersOpen && (
        <motion.section
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="border-b border-border-color bg-surface"
          data-testid="filters-panel"
        >
          <div className="max-w-[1920px] mx-auto px-6 md:px-12 py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {/* Category - Mobile */}
              <div className="md:hidden">
                <label className="font-display text-xs tracking-widest mb-4 block">
                  CATEGORIA
                </label>
                <Select value={category} onValueChange={handleCategoryChange}>
                  <SelectTrigger className="bg-transparent border-border-color" data-testid="mobile-category-select">
                    <SelectValue placeholder="Categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Size */}
              <div>
                <label className="font-display text-xs tracking-widest mb-4 block">
                  TAMANHO
                </label>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(size === s ? '' : s)}
                      className={`size-btn ${size === s ? 'selected' : ''}`}
                      data-testid={`size-filter-${s}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="col-span-2 md:col-span-1">
                <label className="font-display text-xs tracking-widest mb-4 block">
                  PREÇO
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="input-minimal w-full"
                    data-testid="min-price-input"
                  />
                  <span className="text-text-secondary">—</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="input-minimal w-full"
                    data-testid="max-price-input"
                  />
                </div>
              </div>

              {/* Clear Filters */}
              <div className="flex items-end">
                {activeFiltersCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-2 font-display text-xs tracking-widest text-text-secondary hover:text-white transition-colors"
                    data-testid="clear-filters-btn"
                  >
                    <X size={14} />
                    LIMPAR FILTROS
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* Products Grid */}
      <section className="py-12 md:py-16">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="space-y-4">
                  <div className="aspect-[3/4] skeleton" />
                  <div className="h-4 skeleton w-3/4" />
                  <div className="h-4 skeleton w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-display text-2xl font-black mb-4">
                NENHUM PRODUTO ENCONTRADO
              </p>
              <p className="font-body text-text-secondary mb-8">
                Tente ajustar seus filtros ou buscar por outro termo.
              </p>
              <button
                onClick={clearFilters}
                className="btn-secondary px-8 py-3"
                data-testid="no-results-clear-btn"
              >
                LIMPAR FILTROS
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};
