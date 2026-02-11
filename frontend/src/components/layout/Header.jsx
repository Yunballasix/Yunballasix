import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, User, Menu, X, Search, Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { isAuthenticated, logout, user } = useAuth();
  const { cartItemsCount } = useCart();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { name: 'SHOP', path: '/products' },
    { name: 'JACKETS', path: '/products?category=jackets' },
    { name: 'HOODIES', path: '/products?category=hoodies' },
    { name: 'PANTS', path: '/products?category=pants' },
    { name: 'TEES', path: '/products?category=tshirts' },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 glass-header" data-testid="header">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center" data-testid="logo-link">
              <span className="font-display text-xl md:text-2xl font-black tracking-tight">
                BEUMONT CLUB
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8" data-testid="desktop-nav">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="font-display text-xs tracking-widest text-text-secondary hover:text-white transition-colors"
                  data-testid={`nav-${link.name.toLowerCase()}`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 hover:bg-surface-highlight transition-colors"
                data-testid="search-btn"
                aria-label="Search"
              >
                <Search size={20} />
              </button>

              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    className="hidden md:flex items-center gap-2 p-2 hover:bg-surface-highlight transition-colors"
                    data-testid="profile-link"
                  >
                    <User size={20} />
                    <span className="font-body text-sm">{user?.name?.split(' ')[0]}</span>
                  </Link>
                  <Link
                    to="/cart"
                    className="relative p-2 hover:bg-surface-highlight transition-colors"
                    data-testid="cart-link"
                  >
                    <ShoppingBag size={20} />
                    {cartItemsCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-white text-black text-xs font-mono flex items-center justify-center">
                        {cartItemsCount}
                      </span>
                    )}
                  </Link>
                </>
              ) : (
                <Link
                  to="/login"
                  className="hidden md:block font-display text-xs tracking-widest hover:text-text-secondary transition-colors"
                  data-testid="login-link"
                >
                  LOGIN
                </Link>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 hover:bg-surface-highlight transition-colors"
                data-testid="mobile-menu-btn"
                aria-label="Open menu"
              >
                <Menu size={24} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-sm flex items-center justify-center"
            data-testid="search-overlay"
          >
            <button
              onClick={() => setSearchOpen(false)}
              className="absolute top-6 right-6 p-2"
              data-testid="close-search-btn"
              aria-label="Close search"
            >
              <X size={24} />
            </button>
            <form onSubmit={handleSearch} className="w-full max-w-2xl px-6">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH PRODUCTS..."
                className="w-full bg-transparent border-b-2 border-border-color focus:border-white text-3xl md:text-5xl font-display text-center py-4 outline-none placeholder:text-text-secondary"
                autoFocus
                data-testid="search-input"
              />
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-0 z-[60] bg-background lg:hidden"
            data-testid="mobile-menu"
          >
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between px-6 h-20 border-b border-border-color">
                <span className="font-display text-xl font-black">MENU</span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2"
                  data-testid="close-mobile-menu-btn"
                  aria-label="Close menu"
                >
                  <X size={24} />
                </button>
              </div>
              <nav className="flex-1 flex flex-col justify-center px-6 gap-8">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.name}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="font-display text-3xl font-black hover:text-text-secondary transition-colors"
                      data-testid={`mobile-nav-${link.name.toLowerCase()}`}
                    >
                      {link.name}
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <div className="px-6 py-8 border-t border-border-color space-y-4">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 py-3"
                      data-testid="mobile-profile-link"
                    >
                      <User size={20} />
                      <span className="font-body">Minha Conta</span>
                    </Link>
                    <Link
                      to="/cart"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 py-3"
                      data-testid="mobile-cart-link"
                    >
                      <ShoppingBag size={20} />
                      <span className="font-body">Carrinho ({cartItemsCount})</span>
                    </Link>
                    <button
                      onClick={() => { logout(); setMobileMenuOpen(false); }}
                      className="font-body text-text-secondary py-3"
                      data-testid="mobile-logout-btn"
                    >
                      Sair
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-primary w-full py-4 text-center block"
                    data-testid="mobile-login-btn"
                  >
                    LOGIN / CADASTRO
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
