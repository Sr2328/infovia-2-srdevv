import React, { useState } from 'react';
import { X, QrCode, Copy, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface ProductPurchaseModalProps {
  product: any;
  onClose: () => void;
}

const ProductPurchaseModal: React.FC<ProductPurchaseModalProps> = ({ product, onClose }) => {
  const { user } = useAuth();
  const [step, setStep] = useState<'payment' | 'confirmation' | 'success'>('payment');
  const [transactionId, setTransactionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fixed UPI ID and QR code
  const UPI_ID = "9717084304@ibl"; // Replace with your actual UPI ID
  const QR_CODE_URL = "https://i.postimg.cc/3JfqCnfh/My-Gallery-1.png"; // Replace with actual QR code
  
  // Generate unique payment ID for verification
  const [paymentId] = useState(() => `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`);

  const handleCopyTransactionId = () => {
    navigator.clipboard.writeText(paymentId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyUPI = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const handleConfirmPayment = async () => {
    if (!user || !transactionId.trim()) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('purchases')
        .insert({
          user_id: user.id,
          product_id: product.id,
          amount: product.price,
          transaction_id: transactionId.trim(),
          status: 'completed',
          payment_method: 'qr_code',
        });

      if (error) throw error;

      setStep('success');
      
      // Refresh the page to update content access
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err) {
      console.error('Error creating purchase:', err);
      alert('Failed to process purchase. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">
            {step === 'payment' && 'Complete Purchase'}
            {step === 'confirmation' && 'Confirm Payment'}
            {step === 'success' && 'Purchase Complete!'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {step === 'payment' && (
            <div className="space-y-6">
              {/* Product Summary */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <div className="flex items-center gap-4">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div>
                    <h3 className="font-medium text-gray-800 dark:text-gray-200">
                      {product.name}
                    </h3>
                    <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                      ${product.price}
                    </p>
                  </div>
                </div>
              </div>

              {/* QR Code Payment */}
              <div className="text-center">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-8 mb-4">
                  <img 
                    src={QR_CODE_URL} 
                    alt="UPI QR Code" 
                    className="w-48 h-48 mx-auto mb-4 rounded-lg"
                  />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Scan with any UPI app (GPay, PhonePe, Paytm)
                  </p>
                </div>

                {/* UPI ID */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
                  <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                    Or pay directly to UPI ID:
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-sm bg-white dark:bg-gray-800 px-3 py-2 rounded border">
                      {UPI_ID}
                    </code>
                    <button
                      onClick={handleCopyUPI}
                      className="btn bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-700 p-2"
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>
                {/* Payment ID */}
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-4">
                  <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                    Payment ID (save this for verification):
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-sm bg-white dark:bg-gray-800 px-3 py-2 rounded border">
                      {paymentId}
                    </code>
                    <button
                      onClick={handleCopyTransactionId}
                      className="btn bg-yellow-100 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-700 p-2"
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                  After completing the payment, click "I've Paid" and enter your transaction ID.
                </p>

                <button
                  onClick={() => setStep('confirmation')}
                  className="btn btn-primary w-full"
                >
                  I've Paid
                </button>
              </div>
            </div>
          )}

          {step === 'confirmation' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="text-4xl mb-4">✅</div>
                <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-2">
                  Confirm Your Payment
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Please enter the transaction ID from your payment to complete the purchase.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Transaction ID
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="Enter transaction ID"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Enter the transaction ID from your payment app or use: {paymentId}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('payment')}
                  className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 flex-1"
                >
                  Back
                </button>
                <button
                  onClick={handleConfirmPayment}
                  disabled={!transactionId.trim() || loading}
                  className="btn btn-primary flex-1"
                >
                  {loading ? 'Processing...' : 'Confirm Purchase'}
                </button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center space-y-6">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                Purchase Successful!
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Thank you for your purchase. You now have access to:
              </p>
              
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">
                  {product.name}
                </h4>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Transaction ID: {transactionId}
                </p>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Amount: ${product.price}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="btn bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 flex-1"
                >
                  Close
                </button>
                <button
                  onClick={() => window.location.href = '/profile'}
                  className="btn btn-primary flex-1"
                >
                  View in Profile
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductPurchaseModal;