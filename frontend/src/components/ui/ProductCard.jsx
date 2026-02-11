import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

export const ProductCard = ({ product, index = 0 }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className="group"
      data-testid={`product-card-${product.id}`}
    >
      <Link
        to={`/products/${product.id}`}
        className="block"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image Container */}
        <div className="relative aspect-[3/4] bg-surface overflow-hidden mb-4">
          {!imageLoaded && (
            <div className="absolute inset-0 skeleton" />
          )}
          <img
            src={isHovered && product.images[1] ? product.images[1] : product.images[0]}
            alt={product.name}
            className={`w-full h-full object-cover transition-all duration-500 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            } ${isHovered ? 'scale-105' : 'scale-100'}`}
            onLoad={() => setImageLoaded(true)}
          />
          
          {/* Quick View Overlay */}
          <div className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}>
            <span className="font-display text-xs tracking-widest border border-white px-4 py-2 hover:bg-white hover:text-black transition-colors">
              VER DETALHES
            </span>
          </div>

          {/* Featured Badge */}
          {product.featured && (
            <div className="absolute top-3 left-3 bg-white text-black font-mono text-[10px] px-2 py-1 tracking-wider">
              FEATURED
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-2">
          <h3 className="font-display text-sm tracking-wide line-clamp-1 group-hover:text-text-secondary transition-colors">
            {product.name}
          </h3>
          
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm tracking-wider">
              ${product.price.toFixed(2)}
            </span>
            
            {product.review_count > 0 && (
              <div className="flex items-center gap-1">
                <Star size={12} className="fill-yellow-500 text-yellow-500" />
                <span className="font-mono text-xs text-text-secondary">
                  {product.average_rating.toFixed(1)}
                </span>
              </div>
            )}
          </div>

          {/* Colors Preview */}
          <div className="flex gap-1 mt-2">
            {product.colors.slice(0, 4).map((color, idx) => (
              <div
                key={idx}
                className="w-4 h-4 border border-border-color"
                style={{
                  backgroundColor: color.toLowerCase() === 'black' ? '#000' :
                    color.toLowerCase() === 'white' ? '#fff' :
                    color.toLowerCase() === 'grey' || color.toLowerCase() === 'heather grey' ? '#6B7280' :
                    color.toLowerCase() === 'navy' ? '#1e3a5f' :
                    color.toLowerCase() === 'charcoal' || color.toLowerCase() === 'anthracite' ? '#36454F' :
                    color.toLowerCase() === 'olive' || color.toLowerCase() === 'army green' ? '#556B2F' :
                    color.toLowerCase() === 'stone' ? '#8B8680' :
                    color.toLowerCase() === 'cream' ? '#FFFDD0' :
                    '#27272A'
                }}
                title={color}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="font-mono text-[10px] text-text-secondary">
                +{product.colors.length - 4}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};
