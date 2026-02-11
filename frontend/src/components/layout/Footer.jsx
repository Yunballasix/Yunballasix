import { Link } from 'react-router-dom';
import { Instagram, Twitter } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="footer-section py-16 md:py-24" data-testid="footer">
      <div className="max-w-[1920px] mx-auto px-6 md:px-12">
        {/* Big Brand Text */}
        <div className="mb-16">
          <h2 className="font-display text-5xl md:text-7xl lg:text-9xl font-black tracking-tighter leading-none">
            BEUMONT
            <br />
            <span className="text-text-secondary">CLUB</span>
          </h2>
        </div>

        {/* Footer Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {/* Shop */}
          <div>
            <h4 className="font-display text-sm tracking-widest mb-6">SHOP</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/products" className="font-body text-text-secondary hover:text-white transition-colors" data-testid="footer-all-products">
                  Todos Produtos
                </Link>
              </li>
              <li>
                <Link to="/products?category=jackets" className="font-body text-text-secondary hover:text-white transition-colors" data-testid="footer-jackets">
                  Jackets
                </Link>
              </li>
              <li>
                <Link to="/products?category=hoodies" className="font-body text-text-secondary hover:text-white transition-colors" data-testid="footer-hoodies">
                  Hoodies
                </Link>
              </li>
              <li>
                <Link to="/products?category=pants" className="font-body text-text-secondary hover:text-white transition-colors" data-testid="footer-pants">
                  Pants
                </Link>
              </li>
              <li>
                <Link to="/products?category=tshirts" className="font-body text-text-secondary hover:text-white transition-colors" data-testid="footer-tees">
                  Tees
                </Link>
              </li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="font-display text-sm tracking-widest mb-6">AJUDA</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/profile/orders" className="font-body text-text-secondary hover:text-white transition-colors" data-testid="footer-orders">
                  Meus Pedidos
                </Link>
              </li>
              <li>
                <span className="font-body text-text-secondary">Frete & Entrega</span>
              </li>
              <li>
                <span className="font-body text-text-secondary">Trocas & Devoluções</span>
              </li>
              <li>
                <span className="font-body text-text-secondary">FAQ</span>
              </li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h4 className="font-display text-sm tracking-widest mb-6">SOBRE</h4>
            <ul className="space-y-3">
              <li>
                <span className="font-body text-text-secondary">Nossa História</span>
              </li>
              <li>
                <span className="font-body text-text-secondary">Sustentabilidade</span>
              </li>
              <li>
                <span className="font-body text-text-secondary">Carreiras</span>
              </li>
              <li>
                <span className="font-body text-text-secondary">Contato</span>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-display text-sm tracking-widest mb-6">CONNECT</h4>
            <div className="flex gap-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-border-color flex items-center justify-center hover:bg-white hover:text-black transition-colors"
                data-testid="footer-instagram"
                aria-label="Instagram"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-border-color flex items-center justify-center hover:bg-white hover:text-black transition-colors"
                data-testid="footer-twitter"
                aria-label="Twitter"
              >
                <Twitter size={18} />
              </a>
            </div>
            <div className="mt-6">
              <p className="font-body text-text-secondary text-sm">
                Inscreva-se para novidades exclusivas
              </p>
              <div className="mt-3 flex">
                <input
                  type="email"
                  placeholder="seu@email.com"
                  className="input-minimal flex-1 text-sm"
                  data-testid="footer-email-input"
                />
                <button
                  className="ml-4 font-display text-xs tracking-widest hover:text-text-secondary transition-colors"
                  data-testid="footer-subscribe-btn"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border-color flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-mono text-xs text-text-secondary">
            © 2024 BEUMONT CLUB. ALL RIGHTS RESERVED.
          </p>
          <div className="flex gap-6">
            <span className="font-mono text-xs text-text-secondary">TERMOS</span>
            <span className="font-mono text-xs text-text-secondary">PRIVACIDADE</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
