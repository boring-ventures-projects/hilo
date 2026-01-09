import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Package,
  Loader2,
  ChevronRight,
  Clock,
  CheckCircle2,
  Truck,
  AlertCircle,
  ShoppingBag,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { getBuyerOrders, getSellerOrders } from "../server/orders";

export const Route = createFileRoute("/orders")({
  component: OrdersPage,
});

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ElementType }
> = {
  PENDING_VERIFICATION: {
    label: "Awaiting Payment",
    color: "bg-yellow-100 text-yellow-800",
    icon: Clock,
  },
  PAYMENT_VERIFIED: {
    label: "Payment Verified",
    color: "bg-green-100 text-green-800",
    icon: CheckCircle2,
  },
  PROCESSING: {
    label: "Processing",
    color: "bg-blue-100 text-blue-800",
    icon: Package,
  },
  SHIPPED: {
    label: "Shipped",
    color: "bg-blue-100 text-blue-800",
    icon: Truck,
  },
  DELIVERED: {
    label: "Delivered",
    color: "bg-green-100 text-green-800",
    icon: CheckCircle2,
  },
  COMPLETED: {
    label: "Completed",
    color: "bg-green-100 text-green-800",
    icon: CheckCircle2,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "bg-red-100 text-red-800",
    icon: AlertCircle,
  },
  REFUNDED: {
    label: "Refunded",
    color: "bg-gray-100 text-gray-800",
    icon: AlertCircle,
  },
};

function OrdersPage() {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("purchases");

  const { data: buyerOrders, isLoading: buyerLoading } = useQuery({
    queryKey: ["buyerOrders", user?.id],
    queryFn: () => getBuyerOrders({ data: { buyerId: user!.id } }),
    enabled: !!user,
  });

  const { data: sellerOrders, isLoading: sellerLoading } = useQuery({
    queryKey: ["sellerOrders", user?.id],
    queryFn: () => getSellerOrders({ data: { sellerId: user!.id } }),
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <Package className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Sign in to view orders</h2>
            <p className="text-gray-600 mb-4">
              Track your purchases and manage your sales.
            </p>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={() => navigate({ to: "/login" })}>
                Sign In
              </Button>
              <Button onClick={() => navigate({ to: "/register" })}>
                Create Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isLoading = buyerLoading || sellerLoading;
  const purchases = buyerOrders || [];
  const sales = sellerOrders || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="purchases" className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              Purchases
              {purchases.length > 0 && (
                <span className="ml-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                  {purchases.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="sales" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              Sales
              {sales.length > 0 && (
                <span className="ml-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                  {sales.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="purchases">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : purchases.length === 0 ? (
              <EmptyState
                title="No purchases yet"
                description="Items you buy will appear here"
                actionLabel="Start Shopping"
                actionTo="/"
              />
            ) : (
              <OrderList orders={purchases} type="purchase" />
            )}
          </TabsContent>

          <TabsContent value="sales">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : sales.length === 0 ? (
              <EmptyState
                title="No sales yet"
                description="Orders for your items will appear here"
                actionLabel="List an Item"
                actionTo="/sell"
              />
            ) : (
              <OrderList orders={sales} type="sale" />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
}: {
  title: string;
  description: string;
  actionLabel: string;
  actionTo: string;
}) {
  return (
    <Card>
      <CardContent className="p-12 text-center">
        <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <h2 className="text-xl font-semibold text-gray-700 mb-2">{title}</h2>
        <p className="text-gray-500 mb-6">{description}</p>
        <Link to={actionTo}>
          <Button>{actionLabel}</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function OrderList({ orders, type }: { orders: any[]; type: "purchase" | "sale" }) {
  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const status = statusConfig[order.status] || statusConfig.PENDING_VERIFICATION;
        const StatusIcon = status.icon;
        const otherUser = type === "purchase" ? order.seller : order.buyer;

        return (
          <Link
            key={order.id}
            to={type === "purchase" ? "/payment/$orderId" : "/payment/$orderId"}
            params={{ orderId: order.id }}
          >
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {/* Item Image */}
                  <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {order.item.images[0] ? (
                      <img
                        src={order.item.images[0]}
                        alt={order.item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-6 h-6 text-gray-300" />
                      </div>
                    )}
                  </div>

                  {/* Order Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-medium text-gray-900 truncate">
                          {order.item.title}
                        </h3>
                        <p className="text-sm text-gray-500">
                          Order #{order.orderNumber}
                        </p>
                        <p className="text-sm text-gray-500">
                          {type === "purchase" ? "Seller" : "Buyer"}:{" "}
                          @{otherUser?.username}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-semibold text-primary">
                          Bs. {parseFloat(order.totalAmount).toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <Badge className={status.color}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {status.label}
                      </Badge>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
