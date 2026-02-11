import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await login(email, password);
      toast.success('Bem-vindo de volta!');
      navigate(from, { replace: true });
    } catch (error) {
      const message = error.response?.data?.detail || 'Erro ao fazer login';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen pt-20 flex items-center justify-center" data-testid="login-page">
      <div className="w-full max-w-md px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="text-center mb-12">
            <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-2">
              WELCOME BACK
            </p>
            <h1 className="font-display text-4xl font-black">LOGIN</h1>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="font-display text-xs tracking-widest mb-2 block">
                EMAIL
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-minimal w-full"
                placeholder="seu@email.com"
                data-testid="login-email-input"
              />
            </div>

            <div>
              <label className="font-display text-xs tracking-widest mb-2 block">
                SENHA
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="input-minimal w-full pr-10"
                  placeholder="••••••••"
                  data-testid="login-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-text-secondary hover:text-white"
                  data-testid="toggle-password-btn"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-4 flex items-center justify-center gap-3"
              data-testid="login-submit-btn"
            >
              {loading ? 'ENTRANDO...' : (
                <>
                  ENTRAR
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-8 text-center">
            <p className="font-body text-text-secondary">
              Não tem uma conta?{' '}
              <Link
                to="/register"
                className="font-display text-sm tracking-widest text-white hover:text-text-secondary transition-colors"
                data-testid="register-link"
              >
                CADASTRE-SE
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  );
};

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem');
      return;
    }
    
    if (password.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres');
      return;
    }
    
    setLoading(true);
    
    try {
      await register(email, password, name, phone || null);
      toast.success('Conta criada com sucesso!');
      navigate('/');
    } catch (error) {
      const message = error.response?.data?.detail || 'Erro ao criar conta';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen pt-20 flex items-center justify-center" data-testid="register-page">
      <div className="w-full max-w-md px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="text-center mb-12">
            <p className="font-mono text-xs tracking-[0.3em] text-text-secondary mb-2">
              JOIN THE CLUB
            </p>
            <h1 className="font-display text-4xl font-black">CADASTRO</h1>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="font-display text-xs tracking-widest mb-2 block">
                NOME COMPLETO
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="input-minimal w-full"
                placeholder="Seu nome"
                data-testid="register-name-input"
              />
            </div>

            <div>
              <label className="font-display text-xs tracking-widest mb-2 block">
                EMAIL
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-minimal w-full"
                placeholder="seu@email.com"
                data-testid="register-email-input"
              />
            </div>

            <div>
              <label className="font-display text-xs tracking-widest mb-2 block">
                TELEFONE <span className="text-text-secondary">(opcional)</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-minimal w-full"
                placeholder="+55 11 99999-9999"
                data-testid="register-phone-input"
              />
            </div>

            <div>
              <label className="font-display text-xs tracking-widest mb-2 block">
                SENHA
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="input-minimal w-full pr-10"
                  placeholder="Mínimo 6 caracteres"
                  data-testid="register-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-text-secondary hover:text-white"
                  data-testid="toggle-register-password-btn"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="font-display text-xs tracking-widest mb-2 block">
                CONFIRMAR SENHA
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="input-minimal w-full"
                placeholder="Repita a senha"
                data-testid="register-confirm-password-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-4 flex items-center justify-center gap-3"
              data-testid="register-submit-btn"
            >
              {loading ? 'CRIANDO CONTA...' : (
                <>
                  CRIAR CONTA
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-8 text-center">
            <p className="font-body text-text-secondary">
              Já tem uma conta?{' '}
              <Link
                to="/login"
                className="font-display text-sm tracking-widest text-white hover:text-text-secondary transition-colors"
                data-testid="login-link"
              >
                ENTRAR
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  );
};
