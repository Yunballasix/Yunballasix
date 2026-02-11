import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Package, Truck, CheckCircle, Clock, MapPin, Copy } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const OrdersPage = () => {
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        const response = await axios.get(`${API}/orders`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOrders(response.data);
      } catch (error) {
        console.error('Error fetching orders:', error);
        toast.error('Erro ao carregar pedidos');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [isAuthenticated, token, navigate]);

  const getStatusInfo = (status) => {
    switch (status) {
      case 'pending_payment':
        return { label: 'AGUARDANDO PAGAMENTO', color: 'text-yellow-500', bg: 'bg-yellow-500/20' };
      case 'confirmed':
        return { label: 'CONFIRMADO', color: 'text-success', bg: 'bg-success/20' };
      case 'processing':
        return { label: 'PROCESSANDO', color: 'text-blue-500', bg: 'bg-blue-500/20' };
      case 'shipped':
        return { label: 'ENVIADO', color: 'text-blue-500', bg: 'bg-blue-500/20' };
      case 'delivered':
        return { label: 'ENTREGUE', color: 'text-success', bg: 'bg-success/20' };
      default:
        return { label: status.toUpperCase(), color: 'text-text-secondary', bg: 'bg-surface' };
    }
  };

  if (!isAuthenticated) return null;

  return (
    <main className="min-h-screen pt-20" data-testid="orders-page">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 py-8 md:py-12">
        {/* Back Link */}
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 font-display text-xs tracking-widest text-text-secondary hover:text-white transition-colors mb-8"
          data-testid="back-to-profile"
        >
          <ArrowLeft size={16} />
          MINHA CONTA
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-2">
            ORDER HISTORY
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-black">
            MEUS PEDIDOS
          </h1>
        </motion.div>

        {/* Orders List */}
        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 skeleton" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <Package size={64} className="mx-auto mb-6 text-text-secondary" />
            <h2 className="font-display text-2xl font-black mb-4">
              NENHUM PEDIDO AINDA
            </h2>
            <p className="font-body text-text-secondary mb-8">
              Você ainda não fez nenhum pedido. Explore nossa coleção!
            </p>
            <Link
              to="/products"
              className="btn-primary px-8 py-4"
              data-testid="browse-products-btn"
            >
              VER PRODUTOS
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order, index) => {
              const statusInfo = getStatusInfo(order.status);
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={`/profile/orders/${order.id}`}
                    className="block bg-surface border border-border-color p-6 hover:border-white transition-colors"
                    data-testid={`order-${order.id}`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div>
                        <p className="font-mono text-xs text-text-secondary mb-1">
                          PEDIDO #{order.id.slice(0, 8).toUpperCase()}
                        </p>
                        <p className="font-mono text-xs text-text-secondary">
                          {new Date(order.created_at).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                      <span className={`font-mono text-xs px-3 py-1 ${statusInfo.bg} ${statusInfo.color}`}>
                        {statusInfo.label}
                      </span>
                    </div>

                    {/* Items Preview */}
                    <div className="flex gap-2 mb-4 overflow-hidden">
                      {order.items.slice(0, 4).map((item, idx) => (
                        <div key={idx} className="w-16 h-20 bg-surface-highlight flex-shrink-0">
                          <img
                            src={item.image}
                            alt={item.product_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                      {order.items.length > 4 && (
                        <div className="w-16 h-20 bg-surface-highlight flex items-center justify-center flex-shrink-0">
                          <span className="font-mono text-xs text-text-secondary">
                            +{order.items.length - 4}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center">
                      <p className="font-body text-sm text-text-secondary">
                        {order.items.length} {order.items.length === 1 ? 'item' : 'itens'}
                      </p>
                      <p className="font-mono text-lg">${order.total.toFixed(2)}</p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export const OrderDetailPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchOrder = async () => {
      try {
        const response = await axios.get(`${API}/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOrder(response.data);
      } catch (error) {
        console.error('Error fetching order:', error);
        toast.error('Pedido não encontrado');
        navigate('/profile/orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId, isAuthenticated, token, navigate]);

  const copyTrackingCode = () => {
    if (order?.tracking_code) {
      navigator.clipboard.writeText(order.tracking_code);
      toast.success('Código copiado!');
    }
  };

  const getTimelineSteps = () => {
    const steps = [
      { key: 'pending_payment', label: 'Pagamento', icon: Clock },
      { key: 'confirmed', label: 'Confirmado', icon: CheckCircle },
      { key: 'shipped', label: 'Enviado', icon: Truck },
      { key: 'delivered', label: 'Entregue', icon: Package },
    ];

    const statusOrder = ['pending_payment', 'confirmed', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(order?.status || 'pending_payment');

    return steps.map((step, index) => ({
      ...step,
      completed: index < currentIndex,
      current: index === currentIndex,
    }));
  };

  if (!isAuthenticated) return null;

  if (loading) {
    return (
      <main className="min-h-screen pt-20" data-testid="order-detail-loading">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12 py-12">
          <div className="h-8 skeleton w-48 mb-8" />
          <div className="h-12 skeleton w-96 mb-12" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 h-96 skeleton" />
            <div className="h-64 skeleton" />
          </div>
        </div>
      </main>
    );
  }

  if (!order) return null;

  const timelineSteps = getTimelineSteps();

  return (
    <main className="min-h-screen pt-20" data-testid="order-detail-page">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 py-8 md:py-12">
        {/* Back Link */}
        <Link
          to="/profile/orders"
          className="inline-flex items-center gap-2 font-display text-xs tracking-widest text-text-secondary hover:text-white transition-colors mb-8"
          data-testid="back-to-orders"
        >
          <ArrowLeft size={16} />
          MEUS PEDIDOS
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-2">
            ORDER DETAILS
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-black">
            PEDIDO #{order.id.slice(0, 8).toUpperCase()}
          </h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Status Timeline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface border border-border-color p-6"
            >
              <h2 className="font-display text-lg font-black mb-6">
                STATUS DO PEDIDO
              </h2>
              <div className="flex justify-between items-center relative">
                {/* Progress Line */}
                <div className="absolute top-4 left-4 right-4 h-0.5 bg-border-color" />
                <div
                  className="absolute top-4 left-4 h-0.5 bg-white transition-all"
                  style={{
                    width: `${(timelineSteps.findIndex(s => s.current) / (timelineSteps.length - 1)) * 100}%`
                  }}
                />
                
                {timelineSteps.map((step, index) => (
                  <div key={step.key} className="relative z-10 flex flex-col items-center">
                    <div className={`w-8 h-8 flex items-center justify-center ${
                      step.completed ? 'bg-white text-black' :
                      step.current ? 'bg-white text-black' :
                      'bg-surface-highlight text-text-secondary border border-border-color'
                    }`}>
                      <step.icon size={16} />
                    </div>
                    <span className={`font-mono text-[10px] mt-2 ${
                      step.completed || step.current ? 'text-white' : 'text-text-secondary'
                    }`}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Tracking Code */}
            {order.tracking_code && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-surface border border-border-color p-6"
              >
                <h2 className="font-display text-lg font-black mb-4">
                  CÓDIGO DE RASTREAMENTO
                </h2>
                <div className="flex items-center justify-between p-4 bg-surface-highlight">
                  <span className="font-mono tracking-wider" data-testid="tracking-code">
                    {order.tracking_code}
                  </span>
                  <button
                    onClick={copyTrackingCode}
                    className="p-2 hover:bg-surface transition-colors"
                    data-testid="copy-tracking-btn"
                  >
                    <Copy size={18} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* Order Items */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-surface border border-border-color p-6"
            >
              <h2 className="font-display text-lg font-black mb-6">
                ITENS DO PEDIDO
              </h2>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div
                    key={index}
                    className="flex gap-4 p-4 bg-surface-highlight"
                    data-testid={`order-item-${index}`}
                  >
                    <div className="w-20 h-24 flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.product_name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-display text-sm font-bold">{item.product_name}</p>
                      <p className="font-mono text-xs text-text-secondary mt-1">
                        {item.size} / {item.color}
                      </p>
                      <div className="flex justify-between mt-2">
                        <span className="font-mono text-xs text-text-secondary">
                          Qtd: {item.quantity}
                        </span>
                        <span className="font-mono">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Order Summary */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-surface border border-border-color p-6"
            >
              <h2 className="font-display text-lg font-black mb-6">
                RESUMO
              </h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="font-body text-text-secondary">Data do Pedido</span>
                  <span className="font-mono text-sm">
                    {new Date(order.created_at).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-body text-text-secondary">Pagamento</span>
                  <span className={`font-mono text-sm ${
                    order.payment_status === 'paid' ? 'text-success' : 'text-yellow-500'
                  }`}>
                    {order.payment_status === 'paid' ? 'PAGO' : 'PENDENTE'}
                  </span>
                </div>
              </div>
              <div className="border-t border-border-color pt-4">
                <div className="flex justify-between">
                  <span className="font-display font-bold">TOTAL</span>
                  <span className="font-mono text-lg">${order.total.toFixed(2)}</span>
                </div>
              </div>
            </motion.div>

            {/* Shipping Address */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-surface border border-border-color p-6"
            >
              <h2 className="font-display text-lg font-black mb-6 flex items-center gap-2">
                <MapPin size={18} />
                ENDEREÇO
              </h2>
              <div className="font-body text-text-secondary space-y-1">
                <p className="text-white">{order.shipping_address.fullName}</p>
                <p>{order.shipping_address.address}</p>
                <p>
                  {order.shipping_address.city}, {order.shipping_address.state}
                </p>
                <p>{order.shipping_address.zipCode}</p>
                <p>{order.shipping_address.country}</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </main>
  );
};
