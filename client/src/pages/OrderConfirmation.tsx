import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { CheckCircle, Package, Truck, MapPin } from "lucide-react";

export default function OrderConfirmation() {
  const [, params] = useRoute("/order-confirmation/:orderId");
  const orderId = params?.orderId ? parseInt(params.orderId) : null;
  const { isAuthenticated } = useAuth();

  const { data: order } = trpc.orders.getById.useQuery(
    { orderId: orderId! },
    { enabled: !!orderId && isAuthenticated }
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in</h1>
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p>Loading order details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-12">
        <div className="max-w-2xl mx-auto">
          {/* Success Message */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-accent/20 rounded-full blur-lg" />
                <div className="relative bg-accent text-accent-foreground rounded-full p-4">
                  <CheckCircle className="w-12 h-12" />
                </div>
              </div>
            </div>
            <h1 className="text-4xl font-bold mb-4">Order Confirmed!</h1>
            <p className="text-xl text-muted-foreground mb-8">
              Thank you for your purchase. Your order has been received and is being processed.
            </p>
          </div>

          {/* Order Details */}
          <div className="card-elegant mb-8">
            <h2 className="text-2xl font-bold mb-6">Order Details</h2>

            <div className="grid md:grid-cols-2 gap-8 mb-8 pb-8 border-b border-border">
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground mb-2">ORDER NUMBER</h3>
                <p className="text-lg font-mono">{order.orderNumber}</p>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground mb-2">ORDER DATE</h3>
                <p className="text-lg">
                  {new Date(order.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground mb-2">TOTAL AMOUNT</h3>
                <p className="text-2xl font-bold text-accent">
                  ${parseFloat(order.totalAmount.toString()).toFixed(2)}
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground mb-2">STATUS</h3>
                <div className="badge-primary">{order.status.toUpperCase()}</div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="mb-8 pb-8 border-b border-border">
              <div className="flex items-center gap-3 mb-4">
                <MapPin className="w-5 h-5 text-accent" />
                <h3 className="font-semibold">Shipping Address</h3>
              </div>
              <p className="text-muted-foreground whitespace-pre-wrap ml-8">
                {order.shippingAddress}
              </p>
            </div>

            {/* Order Timeline */}
            <div>
              <h3 className="font-semibold mb-6">Order Status</h3>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 bg-accent rounded-full" />
                    <div className="w-0.5 h-12 bg-border mt-2" />
                  </div>
                  <div>
                    <p className="font-semibold">Order Received</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${order.status !== "pending" ? "bg-accent" : "bg-muted"}`} />
                    <div className="w-0.5 h-12 bg-border mt-2" />
                  </div>
                  <div>
                    <p className="font-semibold">Processing</p>
                    <p className="text-sm text-muted-foreground">
                      {order.status !== "pending" ? "In progress" : "Pending"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${order.status === "shipped" ? "bg-accent" : "bg-muted"}`} />
                    <div className="w-0.5 h-12 bg-border mt-2" />
                  </div>
                  <div>
                    <p className="font-semibold">Shipped</p>
                    <p className="text-sm text-muted-foreground">
                      {order.status === "shipped" ? "On the way" : "Pending"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${order.status === "delivered" ? "bg-accent" : "bg-muted"}`} />
                  </div>
                  <div>
                    <p className="font-semibold">Delivered</p>
                    <p className="text-sm text-muted-foreground">
                      {order.status === "delivered" ? "Completed" : "Pending"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/orders">
              <Button variant="outline" className="w-full sm:w-auto">
                View All Orders
              </Button>
            </Link>
            <Link href="/shop">
              <Button className="w-full sm:w-auto">
                Continue Shopping
              </Button>
            </Link>
          </div>

          {/* Info Box */}
          <div className="mt-12 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
            <h3 className="font-semibold mb-2">What's Next?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              We've sent a confirmation email to <span className="font-medium">{order.email}</span>. You can track your order status here or in your email.
            </p>
            <p className="text-sm text-muted-foreground">
              If you have any questions, please contact our customer support team.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
