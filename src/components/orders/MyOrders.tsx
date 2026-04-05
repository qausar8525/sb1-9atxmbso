import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Package, Truck, CheckCircle, XCircle, Clock } from 'lucide-react';

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  order_status: string;
  created_at: string;
  order_items?: any[];
}

interface MyOrdersProps {
  onNavigate: (page: string) => void;
}

export function MyOrders({ onNavigate }: MyOrdersProps) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items(*)
        `)
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'processing':
        return <Package className="w-5 h-5 text-blue-500" />;
      case 'shipped':
        return <Truck className="w-5 h-5 text-blue-600" />;
      case 'delivered':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center">Loading your orders...</div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No orders yet</h2>
          <p className="text-gray-600 mb-6">Start shopping to place your first order.</p>
          <button
            onClick={() => onNavigate('home')}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Orders</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-sm text-gray-600">Order Number</p>
                  <p className="font-bold text-lg text-gray-800">{order.order_number}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="font-bold text-xl text-blue-600">GHC {order.total_amount.toFixed(2)}</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 mb-4">
                {getStatusIcon(order.order_status)}
                <div className="flex-1">
                  <p className="font-medium text-gray-800 capitalize">{order.order_status}</p>
                  <p className="text-sm text-gray-600">
                    Payment: <span className="capitalize">{order.payment_status}</span>
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Items:</p>
                <div className="space-y-2">
                  {order.order_items?.slice(0, 3).map((item: any, index: number) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-600">
                        {item.product_name} x{item.quantity}
                      </span>
                      <span className="font-medium text-gray-800">
                        GHC {item.total_price.toFixed(2)}
                      </span>
                    </div>
                  ))}
                  {order.order_items && order.order_items.length > 3 && (
                    <p className="text-sm text-gray-500">
                      +{order.order_items.length - 3} more items
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => setSelectedOrder(order)}
                className="mt-4 w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
              >
                View Details
              </button>
            </div>
          ))}
        </div>

        {selectedOrder && (
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Order Details</h3>

              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Order Number</p>
                  <p className="font-medium">{selectedOrder.order_number}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Order Date</p>
                  <p className="font-medium">
                    {new Date(selectedOrder.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Payment Method</p>
                  <p className="font-medium capitalize">
                    {selectedOrder.payment_method.replace('_', ' ')}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Order Status</p>
                  <div className="flex items-center space-x-2 mt-1">
                    {getStatusIcon(selectedOrder.order_status)}
                    <span className="font-medium capitalize">{selectedOrder.order_status}</span>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-600">Payment Status</p>
                  <span className={`inline-block px-2 py-1 text-xs rounded-full mt-1 ${
                    selectedOrder.payment_status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : selectedOrder.payment_status === 'failed'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {selectedOrder.payment_status}
                  </span>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-2">Order Items</p>
                  <div className="space-y-2">
                    {selectedOrder.order_items?.map((item: any, index: number) => (
                      <div key={index} className="bg-gray-50 p-2 rounded">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">{item.product_name}</span>
                          <span className="text-gray-600">x{item.quantity}</span>
                        </div>
                        <div className="text-sm text-gray-600">
                          GHC {item.unit_price.toFixed(2)} each
                        </div>
                        <div className="text-sm font-medium text-blue-600">
                          Total: GHC {item.total_price.toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Amount</span>
                    <span className="text-blue-600">
                      GHC {selectedOrder.total_amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
