import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function Payment() {
  const [, params] = useRoute("/payment/:orderId");
  const [, setLocation] = useLocation();
  const orderId = params?.orderId ? parseInt(params.orderId) : null;
  const { isAuthenticated } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: order } = trpc.orders.getById.useQuery(
    { orderId: orderId! },
    { enabled: !!orderId && isAuthenticated }
  );

  const createCheckoutMutation = trpc.payment.createCheckoutSession.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        window.open(data.url, "_blank");
        toast.success("Redirecting to Stripe checkout...");
      }
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create checkout session");
      setIsProcessing(false);
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in to continue</h1>
          <Button onClick={() => setLocation("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-accent mx-auto mb-4" />
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  const handleCheckout = () => {
    setIsProcessing(true);
    const origin = window.location.origin;
    createCheckoutMutation.mutate({
      orderId: order.id,
      successUrl: `${origin}/order-confirmation/${order.id}`,
      cancelUrl: `${origin}/checkout`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-12">
        <div className="max-w-2xl mx-auto">
          <div className="card-elegant mb-8">
            <h1 className="text-3xl font-bold mb-8">Payment</h1>

            {/* Order Summary */}
            <div className="mb-8 pb-8 border-b border-border">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Number</span>
                  <span className="font-medium">{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Amount</span>
                  <span className="text-2xl font-bold text-accent">
                    ${parseFloat(order.totalAmount.toString()).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="badge-primary">{order.status}</span>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="mb-8 pb-8 border-b border-border">
              <h2 className="text-lg font-semibold mb-4">Shipping Address</h2>
              <p className="text-muted-foreground whitespace-pre-wrap">{order.shippingAddress}</p>
            </div>

            {/* Payment Method */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold mb-4">Payment Method</h2>
              <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle className="w-5 h-5 text-accent" />
                  <span className="font-medium">Secure Stripe Checkout</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  You will be redirected to Stripe's secure payment page. We accept all major credit cards and digital payment methods.
                </p>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-700 dark:text-blue-300">
                    <p className="font-medium mb-1">Test Mode</p>
                    <p>Use card number <code className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">4242 4242 4242 4242</code> with any future date and any CVC to test.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button
                onClick={handleCheckout}
                disabled={isProcessing || createCheckoutMutation.isPending}
                className="flex-1"
              >
                {isProcessing || createCheckoutMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Proceed to Checkout"
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation("/checkout")}
                disabled={isProcessing}
              >
                Back
              </Button>
            </div>
          </div>

          {/* Security Info */}
          <div className="text-center text-sm text-muted-foreground">
            <p>Your payment information is secure and encrypted. We never store your card details.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
