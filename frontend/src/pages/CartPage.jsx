import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export const CartPage = () => {
  const navigate = useNavigate();
  const { cart, updateCartItem, removeFromCart, loading } = useCart();
  const { isAuthenticated } = useAuth();

  const handleQuantityChange = async (item, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      await updateCartItem(item.product_id, newQuantity, item.size, item.color);
    } catch (error) {
      toast.error('Erro ao atualizar quantidade');
    }
  };

  const handleRemove = async (item) => {
    try {
      await removeFromCart(item.product_id, item.size, item.color);
      toast.success('Item removido');
    } catch (error) {
      toast.error('Erro ao remover item');
    }
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Faça login para continuar');
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen pt-20 flex items-center justify-center" data-testid="cart-page-unauthenticated">
        <div className="text-center px-6">
          <ShoppingBag size={64} className="mx-auto mb-6 text-text-secondary" />
          <h1 className="font-display text-3xl font-black mb-4">SEU CARRINHO</h1>
          <p className="font-body text-text-secondary mb-8">
            Faça login para ver seus itens
          </p>
          <Link
            to="/login"
            className="btn-primary px-8 py-4 inline-flex items-center gap-3"
            data-testid="cart-login-btn"
          >
            FAZER LOGIN
            <ArrowRight size={18} />
          </Link>
        </div>
      </main>
    );
  }

  if (cart.items.length === 0) {
    return (
      <main className="min-h-screen pt-20 flex items-center justify-center" data-testid="cart-page-empty">
        <div className="text-center px-6">
          <ShoppingBag size={64} className="mx-auto mb-6 text-text-secondary" />
          <h1 className="font-display text-3xl font-black mb-4">CARRINHO VAZIO</h1>
          <p className="font-body text-text-secondary mb-8">
            Adicione produtos para continuar
          </p>
          <Link
            to="/products"
            className="btn-primary px-8 py-4 inline-flex items-center gap-3"
            data-testid="cart-shop-btn"
          >
            EXPLORAR PRODUTOS
            <ArrowRight size={18} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-20" data-testid="cart-page">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 py-8 md:py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-2">
            YOUR BAG
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-black">
            CARRINHO ({cart.items.length})
          </h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            {cart.items.map((item, index) => (
              <motion.div
                key={`${item.product_id}-${item.size}-${item.color}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-6 p-6 bg-surface border border-border-color"
                data-testid={`cart-item-${item.product_id}`}
              >
                {/* Image */}
                <Link to={`/products/${item.product_id}`} className="w-24 h-32 md:w-32 md:h-40 flex-shrink-0 bg-surface-highlight">
                  <img
                    src={item.image}
                    alt={item.product_name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <Link to={`/products/${item.product_id}`}>
                      <h3 className="font-display text-sm md:text-base font-bold hover:text-text-secondary transition-colors">
                        {item.product_name}
                      </h3>
                    </Link>
                    <div className="flex gap-4 mt-2">
                      <span className="font-mono text-xs text-text-secondary">
                        SIZE: {item.size}
                      </span>
                      <span className="font-mono text-xs text-text-secondary">
                        COLOR: {item.color}
                      </span>
                    </div>
                    <p className="font-mono text-lg mt-2">
                      ${item.price.toFixed(2)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between mt-4">
                    <div className="qty-control">
                      <button
                        onClick={() => handleQuantityChange(item, item.quantity - 1)}
                        className="qty-btn"
                        data-testid={`qty-minus-${item.product_id}`}
                      >
                        <Minus size={14} />
                      </button>
                      <input
                        type="text"
                        value={item.quantity}
                        readOnly
                        className="qty-value w-12"
                      />
                      <button
                        onClick={() => handleQuantityChange(item, item.quantity + 1)}
                        className="qty-btn"
                        data-testid={`qty-plus-${item.product_id}`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      onClick={() => handleRemove(item)}
                      className="p-2 text-text-secondary hover:text-error transition-colors"
                      data-testid={`remove-item-${item.product_id}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:sticky lg:top-32 h-fit"
          >
            <div className="bg-surface border border-border-color p-8">
              <h2 className="font-display text-xl font-black mb-6">
                RESUMO DO PEDIDO
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="font-body text-text-secondary">Subtotal</span>
                  <span className="font-mono">${cart.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-body text-text-secondary">Frete</span>
                  <span className="font-mono">
                    {cart.total >= 200 ? 'GRÁTIS' : '$15.00'}
                  </span>
                </div>
                {cart.total < 200 && (
                  <p className="font-mono text-xs text-text-secondary">
                    Falta ${(200 - cart.total).toFixed(2)} para frete grátis
                  </p>
                )}
              </div>

              <div className="border-t border-border-color pt-4 mb-6">
                <div className="flex justify-between">
                  <span className="font-display text-lg font-bold">TOTAL</span>
                  <span className="font-mono text-lg">
                    ${(cart.total + (cart.total >= 200 ? 0 : 15)).toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="btn-primary w-full py-4 flex items-center justify-center gap-3"
                data-testid="checkout-btn"
              >
                FINALIZAR COMPRA
                <ArrowRight size={18} />
              </button>

              <Link
                to="/products"
                className="block text-center mt-4 font-display text-xs tracking-widest text-text-secondary hover:text-white transition-colors"
                data-testid="continue-shopping-link"
              >
                CONTINUAR COMPRANDO
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
};
