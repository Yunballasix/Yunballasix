import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CreditCard, Lock } from 'lucide-react';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const { cart, fetchCart } = useCart();
  const { token, isAuthenticated } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    fullName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Brasil',
  });

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  if (cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    const requiredFields = ['fullName', 'address', 'city', 'state', 'zipCode'];
    const emptyFields = requiredFields.filter(field => !shippingAddress[field]);
    if (emptyFields.length > 0) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }
    
    setLoading(true);
    
    try {
      // Create order
      const orderData = {
        items: cart.items.map(item => ({
          product_id: item.product_id,
          product_name: item.product_name,
          price: item.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
          image: item.image,
        })),
        shipping_address: shippingAddress,
        total: cart.total + (cart.total >= 200 ? 0 : 15), // Include shipping
      };

      const orderResponse = await axios.post(`${API}/orders`, orderData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Create checkout session
      const checkoutResponse = await axios.post(`${API}/payments/checkout`, {
        order_id: orderResponse.data.id,
        origin_url: window.location.origin,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Redirect to Stripe
      if (checkoutResponse.data.url) {
        window.location.href = checkoutResponse.data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Erro ao processar pagamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const shippingCost = cart.total >= 200 ? 0 : 15;
  const totalWithShipping = cart.total + shippingCost;

  return (
    <main className="min-h-screen pt-20" data-testid="checkout-page">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 py-8 md:py-12">
        {/* Back Link */}
        <button
          onClick={() => navigate('/cart')}
          className="inline-flex items-center gap-2 font-display text-xs tracking-widest text-text-secondary hover:text-white transition-colors mb-8"
          data-testid="back-to-cart-btn"
        >
          <ArrowLeft size={16} />
          VOLTAR AO CARRINHO
        </button>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-2">
            CHECKOUT
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-black">
            FINALIZAR COMPRA
          </h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Shipping Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <h2 className="font-display text-xl font-black mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 bg-white text-black flex items-center justify-center text-sm">
                    1
                  </span>
                  ENDEREÇO DE ENTREGA
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="font-display text-xs tracking-widest mb-2 block">
                      NOME COMPLETO *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={shippingAddress.fullName}
                      onChange={handleInputChange}
                      required
                      className="input-minimal w-full"
                      placeholder="Nome para entrega"
                      data-testid="checkout-fullname-input"
                    />
                  </div>

                  <div>
                    <label className="font-display text-xs tracking-widest mb-2 block">
                      ENDEREÇO *
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={shippingAddress.address}
                      onChange={handleInputChange}
                      required
                      className="input-minimal w-full"
                      placeholder="Rua, número, complemento"
                      data-testid="checkout-address-input"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="font-display text-xs tracking-widest mb-2 block">
                        CIDADE *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={shippingAddress.city}
                        onChange={handleInputChange}
                        required
                        className="input-minimal w-full"
                        placeholder="Cidade"
                        data-testid="checkout-city-input"
                      />
                    </div>
                    <div>
                      <label className="font-display text-xs tracking-widest mb-2 block">
                        ESTADO *
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={shippingAddress.state}
                        onChange={handleInputChange}
                        required
                        className="input-minimal w-full"
                        placeholder="UF"
                        data-testid="checkout-state-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="font-display text-xs tracking-widest mb-2 block">
                        CEP *
                      </label>
                      <input
                        type="text"
                        name="zipCode"
                        value={shippingAddress.zipCode}
                        onChange={handleInputChange}
                        required
                        className="input-minimal w-full"
                        placeholder="00000-000"
                        data-testid="checkout-zipcode-input"
                      />
                    </div>
                    <div>
                      <label className="font-display text-xs tracking-widest mb-2 block">
                        PAÍS
                      </label>
                      <input
                        type="text"
                        name="country"
                        value={shippingAddress.country}
                        onChange={handleInputChange}
                        className="input-minimal w-full"
                        disabled
                        data-testid="checkout-country-input"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-display text-xl font-black mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 bg-white text-black flex items-center justify-center text-sm">
                    2
                  </span>
                  PAGAMENTO
                </h2>

                <div className="bg-surface border border-border-color p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <CreditCard size={24} className="text-text-secondary" />
                    <div>
                      <p className="font-display text-sm">Pagamento Seguro via Stripe</p>
                      <p className="font-mono text-xs text-text-secondary">
                        Cartão de crédito, débito e mais
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-text-secondary">
                    <Lock size={14} />
                    <span className="font-mono text-xs">
                      Seus dados estão protegidos com criptografia SSL
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-5 flex items-center justify-center gap-3 text-lg"
                data-testid="place-order-btn"
              >
                {loading ? 'PROCESSANDO...' : (
                  <>
                    <Lock size={18} />
                    PAGAR ${totalWithShipping.toFixed(2)}
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="bg-surface border border-border-color p-8 sticky top-32">
              <h2 className="font-display text-xl font-black mb-6">
                RESUMO DO PEDIDO
              </h2>

              {/* Items */}
              <div className="space-y-4 mb-6">
                {cart.items.map((item) => (
                  <div
                    key={`${item.product_id}-${item.size}-${item.color}`}
                    className="flex gap-4"
                    data-testid={`checkout-item-${item.product_id}`}
                  >
                    <div className="w-16 h-20 bg-surface-highlight flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.product_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-display text-sm">{item.product_name}</p>
                      <p className="font-mono text-xs text-text-secondary">
                        {item.size} / {item.color} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-mono">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-3 border-t border-border-color pt-6 mb-6">
                <div className="flex justify-between">
                  <span className="font-body text-text-secondary">Subtotal</span>
                  <span className="font-mono">${cart.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-body text-text-secondary">Frete</span>
                  <span className="font-mono">
                    {shippingCost === 0 ? 'GRÁTIS' : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
              </div>

              <div className="border-t border-border-color pt-4">
                <div className="flex justify-between">
                  <span className="font-display text-xl font-bold">TOTAL</span>
                  <span className="font-mono text-xl">${totalWithShipping.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
};
