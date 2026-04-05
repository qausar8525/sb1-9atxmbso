import { ShoppingCart } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string | null;
  category: string;
  base_price: number;
  discount_percentage: number;
  stock_quantity: number;
  images?: { image_url: string; display_order: number }[];
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: string) => void;
  onViewDetails: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart, onViewDetails }: ProductCardProps) {
  const discountedPrice = product.base_price * (1 - product.discount_percentage / 100);
  const mainImage = product.images?.[0]?.image_url || '/placeholder-product.jpg';

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 group">
      <div className="relative overflow-hidden h-64 bg-gray-100">
        <img
          src={mainImage}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 cursor-pointer"
          onClick={() => onViewDetails(product)}
          onError={(e) => {
            e.currentTarget.src = 'https://images.pexels.com/photos/1464625/pexels-photo-1464625.jpeg?auto=compress&cs=tinysrgb&w=400';
          }}
        />
        {product.discount_percentage > 0 && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
            -{product.discount_percentage}%
          </div>
        )}
        {product.stock_quantity < 10 && product.stock_quantity > 0 && (
          <div className="absolute top-2 left-2 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold">
            Low Stock
          </div>
        )}
        {product.stock_quantity === 0 && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="text-white text-xl font-bold">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3
          className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2 cursor-pointer hover:text-blue-600 transition-colors"
          onClick={() => onViewDetails(product)}
        >
          {product.name}
        </h3>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>

        <div className="flex items-center justify-between mb-3">
          <div>
            {product.discount_percentage > 0 ? (
              <div className="flex flex-col">
                <span className="text-sm text-gray-500 line-through">GHC {product.base_price.toFixed(2)}</span>
                <span className="text-xl font-bold text-blue-600">GHC {discountedPrice.toFixed(2)}</span>
              </div>
            ) : (
              <span className="text-xl font-bold text-gray-800">GHC {product.base_price.toFixed(2)}</span>
            )}
          </div>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">{product.category}</span>
        </div>

        <button
          onClick={() => onAddToCart(product.id)}
          disabled={product.stock_quantity === 0}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>{product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}</span>
        </button>
      </div>
    </div>
  );
}
