import { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const CheckoutSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const { fetchCart } = useCart();
  const sessionId = searchParams.get('session_id');
  
  const [status, setStatus] = useState('checking'); // checking, success, failed
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!sessionId || !token) {
      navigate('/');
      return;
    }

    const checkPaymentStatus = async () => {
      try {
        const response = await axios.get(`${API}/payments/status/${sessionId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.payment_status === 'paid') {
          setStatus('success');
          fetchCart(); // Refresh cart (should be empty now)
        } else if (response.data.status === 'expired') {
          setStatus('failed');
        } else if (attempts < 5) {
          // Continue polling
          setTimeout(() => setAttempts(prev => prev + 1), 2000);
        } else {
          setStatus('failed');
        }
      } catch (error) {
        console.error('Error checking payment:', error);
        if (attempts < 5) {
          setTimeout(() => setAttempts(prev => prev + 1), 2000);
        } else {
          setStatus('failed');
        }
      }
    };

    checkPaymentStatus();
  }, [sessionId, token, attempts, navigate, fetchCart]);

  return (
    <main className="min-h-screen pt-20 flex items-center justify-center" data-testid="checkout-success-page">
      <div className="text-center px-6 max-w-lg">
        {status === 'checking' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Loader size={64} className="mx-auto mb-6 text-text-secondary animate-spin" />
            <h1 className="font-display text-3xl font-black mb-4">
              VERIFICANDO PAGAMENTO...
            </h1>
            <p className="font-body text-text-secondary">
              Aguarde enquanto confirmamos seu pagamento
            </p>
          </motion.div>
        )}

        {status === 'success' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <CheckCircle size={80} className="mx-auto mb-6 text-success" />
            <h1 className="font-display text-4xl font-black mb-4">
              PEDIDO CONFIRMADO!
            </h1>
            <p className="font-body text-text-secondary mb-8">
              Obrigado pela sua compra! Você receberá um email com os detalhes do pedido 
              e informações de rastreamento assim que o pedido for enviado.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/profile/orders"
                className="btn-primary px-8 py-4"
                data-testid="view-orders-btn"
              >
                VER MEUS PEDIDOS
              </Link>
              <Link
                to="/products"
                className="btn-secondary px-8 py-4"
                data-testid="continue-shopping-btn"
              >
                CONTINUAR COMPRANDO
              </Link>
            </div>
          </motion.div>
        )}

        {status === 'failed' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <XCircle size={80} className="mx-auto mb-6 text-error" />
            <h1 className="font-display text-4xl font-black mb-4">
              PAGAMENTO NÃO CONFIRMADO
            </h1>
            <p className="font-body text-text-secondary mb-8">
              Houve um problema com seu pagamento. Seu carrinho foi mantido intacto 
              para que você possa tentar novamente.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/cart"
                className="btn-primary px-8 py-4"
                data-testid="retry-checkout-btn"
              >
                VOLTAR AO CARRINHO
              </Link>
              <Link
                to="/products"
                className="btn-secondary px-8 py-4"
                data-testid="browse-products-btn"
              >
                VER PRODUTOS
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
};

export const CheckoutCancelPage = () => {
  return (
    <main className="min-h-screen pt-20 flex items-center justify-center" data-testid="checkout-cancel-page">
      <div className="text-center px-6 max-w-lg">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <XCircle size={80} className="mx-auto mb-6 text-text-secondary" />
          <h1 className="font-display text-4xl font-black mb-4">
            PAGAMENTO CANCELADO
          </h1>
          <p className="font-body text-text-secondary mb-8">
            Você cancelou o pagamento. Seus itens ainda estão no carrinho 
            caso queira finalizar a compra.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/cart"
              className="btn-primary px-8 py-4"
              data-testid="back-to-cart-btn"
            >
              VOLTAR AO CARRINHO
            </Link>
            <Link
              to="/products"
              className="btn-secondary px-8 py-4"
              data-testid="browse-products-btn"
            >
              VER PRODUTOS
            </Link>
          </div>
        </motion.div>
      </div>
    </main>
  );
};
