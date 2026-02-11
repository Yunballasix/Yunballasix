import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Star, Minus, Plus, ShoppingBag, Check, Truck, RotateCcw } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  
  // Review form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [productRes, reviewsRes] = await Promise.all([
          axios.get(`${API}/products/${id}`),
          axios.get(`${API}/reviews/${id}`)
        ]);
        setProduct(productRes.data);
        setReviews(reviewsRes.data);
        if (productRes.data.colors.length > 0) {
          setSelectedColor(productRes.data.colors[0]);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        toast.error('Produto não encontrado');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Faça login para adicionar ao carrinho');
      navigate('/login');
      return;
    }
    if (!selectedSize) {
      toast.error('Selecione um tamanho');
      return;
    }
    
    setAddingToCart(true);
    try {
      await addToCart(product.id, quantity, selectedSize, selectedColor);
      toast.success('Adicionado ao carrinho!');
    } catch (error) {
      toast.error('Erro ao adicionar ao carrinho');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Faça login para avaliar');
      navigate('/login');
      return;
    }
    
    setSubmittingReview(true);
    try {
      const token = localStorage.getItem('beumont_token');
      const response = await axios.post(`${API}/reviews`, {
        product_id: id,
        rating: reviewRating,
        comment: reviewComment
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReviews([response.data, ...reviews]);
      setShowReviewForm(false);
      setReviewComment('');
      setReviewRating(5);
      toast.success('Avaliação enviada!');
      
      // Refresh product to get updated rating
      const productRes = await axios.get(`${API}/products/${id}`);
      setProduct(productRes.data);
    } catch (error) {
      if (error.response?.data?.detail === 'You already reviewed this product') {
        toast.error('Você já avaliou este produto');
      } else {
        toast.error('Erro ao enviar avaliação');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  const getColorStyle = (color) => {
    const colorMap = {
      'black': '#000',
      'white': '#fff',
      'grey': '#6B7280',
      'heather grey': '#6B7280',
      'navy': '#1e3a5f',
      'charcoal': '#36454F',
      'anthracite': '#36454F',
      'olive': '#556B2F',
      'army green': '#556B2F',
      'stone': '#8B8680',
      'cream': '#FFFDD0',
    };
    return colorMap[color.toLowerCase()] || '#27272A';
  };

  if (loading) {
    return (
      <main className="min-h-screen pt-20" data-testid="product-detail-loading">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="aspect-[3/4] skeleton" />
            <div className="space-y-6">
              <div className="h-8 skeleton w-3/4" />
              <div className="h-6 skeleton w-1/4" />
              <div className="h-24 skeleton" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) return null;

  return (
    <main className="min-h-screen pt-20" data-testid="product-detail-page">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 py-8 md:py-12">
        {/* Back Link */}
        <Link
          to="/products"
          className="inline-flex items-center gap-2 font-display text-xs tracking-widest text-text-secondary hover:text-white transition-colors mb-8"
          data-testid="back-to-products"
        >
          <ArrowLeft size={16} />
          VOLTAR
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
          {/* Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="aspect-[3/4] bg-surface overflow-hidden">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="main-product-image"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-4">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`w-20 h-24 bg-surface overflow-hidden border-2 transition-colors ${
                      selectedImage === idx ? 'border-white' : 'border-transparent'
                    }`}
                    data-testid={`thumbnail-${idx}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            {/* Title & Price */}
            <div>
              {product.featured && (
                <span className="inline-block bg-white text-black font-mono text-[10px] px-2 py-1 tracking-wider mb-4">
                  FEATURED
                </span>
              )}
              <h1 className="font-display text-3xl md:text-4xl font-black mb-4" data-testid="product-name">
                {product.name}
              </h1>
              <div className="flex items-center gap-4">
                <span className="font-mono text-2xl tracking-wider" data-testid="product-price">
                  ${product.price.toFixed(2)}
                </span>
                {product.review_count > 0 && (
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={i < Math.round(product.average_rating) ? 'fill-yellow-500 text-yellow-500' : 'text-border-color'}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-sm text-text-secondary">
                      ({product.review_count})
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <p className="font-body text-text-secondary leading-relaxed" data-testid="product-description">
              {product.description}
            </p>

            {/* Color Selection */}
            <div>
              <label className="font-display text-xs tracking-widest mb-4 block">
                COR: <span className="text-text-secondary">{selectedColor}</span>
              </label>
              <div className="flex gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`color-btn ${selectedColor === color ? 'selected' : ''}`}
                    style={{ backgroundColor: getColorStyle(color) }}
                    title={color}
                    data-testid={`color-${color.toLowerCase().replace(' ', '-')}`}
                  />
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div>
              <label className="font-display text-xs tracking-widest mb-4 block">
                TAMANHO: <span className="text-text-secondary">{selectedSize || 'Selecione'}</span>
              </label>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`size-btn ${selectedSize === size ? 'selected' : ''}`}
                    data-testid={`size-${size}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="flex gap-4">
              <div className="qty-control">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="qty-btn"
                  data-testid="qty-minus"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="text"
                  value={quantity}
                  readOnly
                  className="qty-value"
                  data-testid="qty-value"
                />
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="qty-btn"
                  data-testid="qty-plus"
                >
                  <Plus size={16} />
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={addingToCart}
                className="btn-primary flex-1 py-4 flex items-center justify-center gap-3"
                data-testid="add-to-cart-btn"
              >
                {addingToCart ? (
                  'ADICIONANDO...'
                ) : (
                  <>
                    <ShoppingBag size={18} />
                    ADICIONAR AO CARRINHO
                  </>
                )}
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border-color">
              <div className="text-center">
                <Truck size={24} className="mx-auto mb-2 text-text-secondary" />
                <p className="font-mono text-[10px] tracking-wider text-text-secondary">
                  FRETE GRÁTIS +$200
                </p>
              </div>
              <div className="text-center">
                <RotateCcw size={24} className="mx-auto mb-2 text-text-secondary" />
                <p className="font-mono text-[10px] tracking-wider text-text-secondary">
                  30 DIAS DEVOLUÇÃO
                </p>
              </div>
              <div className="text-center">
                <Check size={24} className="mx-auto mb-2 text-text-secondary" />
                <p className="font-mono text-[10px] tracking-wider text-text-secondary">
                  AUTENTICIDADE
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Reviews Section */}
        <section className="mt-16 md:mt-24 pt-12 border-t border-border-color" data-testid="reviews-section">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-black">
              AVALIAÇÕES ({reviews.length})
            </h2>
            {isAuthenticated && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="btn-secondary px-6 py-3 mt-4 md:mt-0"
                data-testid="write-review-btn"
              >
                ESCREVER AVALIAÇÃO
              </button>
            )}
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              onSubmit={handleSubmitReview}
              className="bg-surface border border-border-color p-6 mb-8"
              data-testid="review-form"
            >
              <div className="mb-6">
                <label className="font-display text-xs tracking-widest mb-4 block">
                  SUA AVALIAÇÃO
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      data-testid={`star-${star}`}
                    >
                      <Star
                        size={24}
                        className={star <= reviewRating ? 'fill-yellow-500 text-yellow-500' : 'text-border-color'}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-6">
                <label className="font-display text-xs tracking-widest mb-4 block">
                  SEU COMENTÁRIO
                </label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  required
                  rows={4}
                  className="w-full bg-transparent border border-border-color p-4 focus:border-white outline-none resize-none"
                  placeholder="Compartilhe sua experiência com este produto..."
                  data-testid="review-comment-input"
                />
              </div>
              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-primary px-8 py-3"
                  data-testid="submit-review-btn"
                >
                  {submittingReview ? 'ENVIANDO...' : 'ENVIAR'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="btn-secondary px-8 py-3"
                  data-testid="cancel-review-btn"
                >
                  CANCELAR
                </button>
              </div>
            </motion.form>
          )}

          {/* Reviews List */}
          {reviews.length === 0 ? (
            <p className="text-text-secondary text-center py-12">
              Nenhuma avaliação ainda. Seja o primeiro a avaliar!
            </p>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-surface border border-border-color p-6"
                  data-testid={`review-${review.id}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="font-display text-sm font-bold">{review.user_name}</p>
                      <p className="font-mono text-xs text-text-secondary">
                        {new Date(review.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={i < review.rating ? 'fill-yellow-500 text-yellow-500' : 'text-border-color'}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="font-body text-text-secondary">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
