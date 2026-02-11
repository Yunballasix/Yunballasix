import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Package, LogOut, ChevronRight, MapPin, Phone, Mail } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, logout, token, isAuthenticated } = useAuth();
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
        setOrders(response.data.slice(0, 3)); // Get last 3 orders
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [isAuthenticated, token, navigate]);

  const handleLogout = () => {
    logout();
    toast.success('Até logo!');
    navigate('/');
  };

  if (!isAuthenticated || !user) return null;

  return (
    <main className="min-h-screen pt-20" data-testid="profile-page">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12 py-8 md:py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-2">
            MY ACCOUNT
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-black">
            OLÁ, {user.name.split(' ')[0].toUpperCase()}
          </h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-surface border border-border-color p-6">
              {/* User Info */}
              <div className="flex items-center gap-4 mb-8 pb-6 border-b border-border-color">
                <div className="w-16 h-16 bg-surface-highlight flex items-center justify-center">
                  <User size={32} className="text-text-secondary" />
                </div>
                <div>
                  <p className="font-display font-bold">{user.name}</p>
                  <p className="font-mono text-xs text-text-secondary">{user.email}</p>
                </div>
              </div>

              {/* Menu */}
              <nav className="space-y-2">
                <Link
                  to="/profile"
                  className="flex items-center justify-between p-3 bg-surface-highlight"
                  data-testid="profile-menu-overview"
                >
                  <span className="flex items-center gap-3">
                    <User size={18} />
                    <span className="font-body text-sm">Minha Conta</span>
                  </span>
                  <ChevronRight size={16} className="text-text-secondary" />
                </Link>
                <Link
                  to="/profile/orders"
                  className="flex items-center justify-between p-3 hover:bg-surface-highlight transition-colors"
                  data-testid="profile-menu-orders"
                >
                  <span className="flex items-center gap-3">
                    <Package size={18} />
                    <span className="font-body text-sm">Meus Pedidos</span>
                  </span>
                  <ChevronRight size={16} className="text-text-secondary" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-between p-3 hover:bg-surface-highlight transition-colors text-left"
                  data-testid="profile-menu-logout"
                >
                  <span className="flex items-center gap-3 text-error">
                    <LogOut size={18} />
                    <span className="font-body text-sm">Sair</span>
                  </span>
                </button>
              </nav>
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 space-y-8"
          >
            {/* Account Info */}
            <div className="bg-surface border border-border-color p-6">
              <h2 className="font-display text-xl font-black mb-6">
                INFORMAÇÕES DA CONTA
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                  <Mail size={18} className="text-text-secondary mt-1" />
                  <div>
                    <p className="font-mono text-xs text-text-secondary mb-1">EMAIL</p>
                    <p className="font-body">{user.email}</p>
                  </div>
                </div>
                {user.phone && (
                  <div className="flex items-start gap-3">
                    <Phone size={18} className="text-text-secondary mt-1" />
                    <div>
                      <p className="font-mono text-xs text-text-secondary mb-1">TELEFONE</p>
                      <p className="font-body">{user.phone}</p>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <User size={18} className="text-text-secondary mt-1" />
                  <div>
                    <p className="font-mono text-xs text-text-secondary mb-1">MEMBRO DESDE</p>
                    <p className="font-body">
                      {new Date(user.created_at).toLocaleDateString('pt-BR', {
                        year: 'numeric',
                        month: 'long'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-surface border border-border-color p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-black">
                  PEDIDOS RECENTES
                </h2>
                <Link
                  to="/profile/orders"
                  className="font-display text-xs tracking-widest text-text-secondary hover:text-white transition-colors"
                  data-testid="view-all-orders-link"
                >
                  VER TODOS
                </Link>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[...Array(2)].map((_, i) => (
                    <div key={i} className="h-24 skeleton" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-8">
                  <Package size={48} className="mx-auto mb-4 text-text-secondary" />
                  <p className="font-body text-text-secondary">
                    Você ainda não fez nenhum pedido
                  </p>
                  <Link
                    to="/products"
                    className="btn-secondary px-6 py-3 mt-4 inline-block"
                    data-testid="start-shopping-btn"
                  >
                    COMEÇAR A COMPRAR
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <Link
                      key={order.id}
                      to={`/profile/orders/${order.id}`}
                      className="block p-4 bg-surface-highlight hover:border-white border border-transparent transition-colors"
                      data-testid={`order-preview-${order.id}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-mono text-xs text-text-secondary">
                            PEDIDO #{order.id.slice(0, 8).toUpperCase()}
                          </p>
                          <p className="font-display text-sm mt-1">
                            {order.items.length} {order.items.length === 1 ? 'item' : 'itens'}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`font-mono text-xs px-2 py-1 ${
                            order.status === 'confirmed' ? 'bg-success/20 text-success' :
                            order.status === 'pending_payment' ? 'bg-yellow-500/20 text-yellow-500' :
                            order.status === 'shipped' ? 'bg-blue-500/20 text-blue-500' :
                            order.status === 'delivered' ? 'bg-success/20 text-success' :
                            'bg-surface text-text-secondary'
                          }`}>
                            {order.status === 'confirmed' ? 'CONFIRMADO' :
                             order.status === 'pending_payment' ? 'AGUARDANDO' :
                             order.status === 'shipped' ? 'ENVIADO' :
                             order.status === 'delivered' ? 'ENTREGUE' :
                             order.status.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="font-mono text-xs text-text-secondary">
                          {new Date(order.created_at).toLocaleDateString('pt-BR')}
                        </p>
                        <p className="font-mono">${order.total.toFixed(2)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
};
