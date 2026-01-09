import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ShoppingCart,
  ArrowLeft,
  Loader2,
  MapPin,
  Plus,
  Check,
  CreditCard,
  Building2,
  Smartphone,
} from "lucide-react";
import { useAuth } from "../../../hooks/useAuth";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Textarea } from "../../../components/ui/textarea";
import { Separator } from "../../../components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "../../../components/ui/radio-group";
import { getItem } from "../../../server/items";
import { getUserAddresses, createAddress } from "../../../server/addresses";
import { createOrder } from "../../../server/orders";
import { City } from "../../../types";

export const Route = createFileRoute("/item/$id/buy")({
  component: BuyPage,
});

const PLATFORM_FEE_RATE = 0.1; // 10%
const SHIPPING_COST = 15; // Bs. 15 fixed

const cityLabels: Record<string, string> = {
  LA_PAZ: "La Paz",
  SANTA_CRUZ: "Santa Cruz",
  COCHABAMBA: "Cochabamba",
  SUCRE: "Sucre",
  ORURO: "Oruro",
  POTOSI: "Potosi",
  TARIJA: "Tarija",
  BENI: "Beni",
  PANDO: "Pando",
};

const paymentMethods = [
  {
    id: "qr",
    name: "QR Payment",
    description: "Pay using QR code with any bank app",
    icon: Smartphone,
  },
  {
    id: "bank_transfer",
    name: "Bank Transfer",
    description: "Transfer to our bank account",
    icon: Building2,
  },
];

function BuyPage() {
  const { id } = Route.useParams();
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>("qr");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);

  // New address form state
  const [newAddress, setNewAddress] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    streetAddress: "",
    apartment: "",
    city: "",
    neighborhood: "",
    deliveryRef: "",
    label: "",
  });

  const { data: item, isLoading: itemLoading } = useQuery({
    queryKey: ["item", id],
    queryFn: () => getItem({ data: { id, userId: user?.id } }),
    enabled: !!user,
  });

  const { data: addresses, isLoading: addressesLoading } = useQuery({
    queryKey: ["addresses", user?.id],
    queryFn: () => getUserAddresses({ data: { userId: user!.id } }),
    enabled: !!user,
  });

  const createAddressMutation = useMutation({
    mutationFn: (data: typeof newAddress & { userId: string }) =>
      createAddress({ data }),
    onSuccess: (address) => {
      queryClient.invalidateQueries({ queryKey: ["addresses", user?.id] });
      setSelectedAddressId(address.id);
      setShowAddressForm(false);
      setNewAddress({
        firstName: "",
        lastName: "",
        phone: "",
        streetAddress: "",
        apartment: "",
        city: "",
        neighborhood: "",
        deliveryRef: "",
        label: "",
      });
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: (data: {
      buyerId: string;
      itemId: string;
      shippingAddressId: string;
      paymentMethod: string;
    }) => createOrder({ data }),
    onSuccess: (order) => {
      // Navigate to payment page
      navigate({ to: "/payment/$orderId", params: { orderId: order.id } });
    },
  });

  // Set default address when addresses load
  if (addresses && addresses.length > 0 && !selectedAddressId) {
    const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
    setSelectedAddressId(defaultAddress.id);
  }

  if (authLoading || itemLoading || addressesLoading) {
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
            <ShoppingCart className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Sign in to purchase</h2>
            <p className="text-gray-600 mb-4">
              You need to be signed in to buy items.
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

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <p className="text-gray-600">Item not found</p>
            <Link to="/">
              <Button className="mt-4">Back to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (item.seller.id === user.id) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <p className="text-gray-600">You cannot buy your own item</p>
            <Link to="/item/$id" params={{ id }}>
              <Button className="mt-4">Back to Item</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Calculate prices
  const itemPrice = parseFloat(String(item.price));
  const platformFee = itemPrice * PLATFORM_FEE_RATE;
  const totalAmount = itemPrice + platformFee + SHIPPING_COST;

  const handleCreateAddress = () => {
    if (!user) return;

    createAddressMutation.mutate({
      ...newAddress,
      userId: user.id,
    });
  };

  const handlePlaceOrder = async () => {
    if (!user || !selectedAddressId) return;

    setIsCreatingOrder(true);
    try {
      await createOrderMutation.mutateAsync({
        buyerId: user.id,
        itemId: id,
        shippingAddressId: selectedAddressId,
        paymentMethod: selectedPaymentMethod,
      });
    } catch (error) {
      console.error("Failed to create order:", error);
      setIsCreatingOrder(false);
    }
  };

  const selectedAddress = addresses?.find((a) => a.id === selectedAddressId);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Back Button */}
        <Link to="/item/$id" params={{ id }}>
          <Button variant="ghost" size="sm" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Item
          </Button>
        </Link>

        <h1 className="text-2xl font-bold mb-6">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Address & Payment */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                {addresses && addresses.length > 0 ? (
                  <div className="space-y-4">
                    <RadioGroup
                      value={selectedAddressId || ""}
                      onValueChange={setSelectedAddressId}
                    >
                      {addresses.map((address) => (
                        <div
                          key={address.id}
                          className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedAddressId === address.id
                              ? "border-primary bg-primary/5"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                          onClick={() => setSelectedAddressId(address.id)}
                        >
                          <RadioGroupItem value={address.id} id={address.id} />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">
                                {address.firstName} {address.lastName}
                              </span>
                              {address.label && (
                                <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">
                                  {address.label}
                                </span>
                              )}
                              {address.isDefault && (
                                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              {address.streetAddress}
                              {address.apartment && `, ${address.apartment}`}
                            </p>
                            <p className="text-sm text-gray-600">
                              {cityLabels[address.city] || address.city}
                              {address.neighborhood && ` - ${address.neighborhood}`}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                              {address.phone}
                            </p>
                          </div>
                        </div>
                      ))}
                    </RadioGroup>

                    <Dialog open={showAddressForm} onOpenChange={setShowAddressForm}>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="w-full">
                          <Plus className="w-4 h-4 mr-2" />
                          Add New Address
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle>Add New Address</DialogTitle>
                        </DialogHeader>
                        <AddressForm
                          address={newAddress}
                          onChange={setNewAddress}
                          onSubmit={handleCreateAddress}
                          isLoading={createAddressMutation.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <MapPin className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-600 mb-4">
                      You don't have any saved addresses
                    </p>
                    <Dialog open={showAddressForm} onOpenChange={setShowAddressForm}>
                      <DialogTrigger asChild>
                        <Button>
                          <Plus className="w-4 h-4 mr-2" />
                          Add Address
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle>Add New Address</DialogTitle>
                        </DialogHeader>
                        <AddressForm
                          address={newAddress}
                          onChange={setNewAddress}
                          onSubmit={handleCreateAddress}
                          isLoading={createAddressMutation.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Payment Method
                </CardTitle>
                <CardDescription>
                  Select how you'd like to pay for this item
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  value={selectedPaymentMethod}
                  onValueChange={setSelectedPaymentMethod}
                >
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedPaymentMethod === method.id
                          ? "border-primary bg-primary/5"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setSelectedPaymentMethod(method.id)}
                    >
                      <RadioGroupItem value={method.id} id={method.id} />
                      <method.icon className="w-5 h-5 text-gray-600 mt-0.5" />
                      <div>
                        <span className="font-medium">{method.name}</span>
                        <p className="text-sm text-gray-500">{method.description}</p>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Item Preview */}
                <div className="flex gap-4">
                  <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {item.images[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingCart className="w-6 h-6 text-gray-300" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{item.title}</h3>
                    <p className="text-sm text-gray-500">
                      @{item.seller.username}
                    </p>
                    {item.size && (
                      <p className="text-sm text-gray-500">Size: {item.size}</p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Selected Address Preview */}
                {selectedAddress && (
                  <>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Ship to:</p>
                      <p className="text-sm text-gray-600">
                        {selectedAddress.firstName} {selectedAddress.lastName}
                      </p>
                      <p className="text-sm text-gray-600">
                        {selectedAddress.streetAddress}
                      </p>
                      <p className="text-sm text-gray-600">
                        {cityLabels[selectedAddress.city] || selectedAddress.city}
                      </p>
                    </div>
                    <Separator />
                  </>
                )}

                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Item price</span>
                    <span>Bs. {itemPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Platform fee (10%)</span>
                    <span>Bs. {platformFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span>Bs. {SHIPPING_COST.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-primary">Bs. {totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                {/* Place Order Button */}
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePlaceOrder}
                  disabled={!selectedAddressId || isCreatingOrder}
                >
                  {isCreatingOrder ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating Order...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Place Order
                    </>
                  )}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  By placing your order, you agree to our Terms of Service and
                  Privacy Policy.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// Address Form Component
function AddressForm({
  address,
  onChange,
  onSubmit,
  isLoading,
}: {
  address: {
    firstName: string;
    lastName: string;
    phone: string;
    streetAddress: string;
    apartment: string;
    city: string;
    neighborhood: string;
    deliveryRef: string;
    label: string;
  };
  onChange: (address: typeof address) => void;
  onSubmit: () => void;
  isLoading: boolean;
}) {
  const handleChange = (field: keyof typeof address, value: string) => {
    onChange({ ...address, [field]: value });
  };

  const isValid =
    address.firstName &&
    address.lastName &&
    address.phone &&
    address.streetAddress &&
    address.city;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="firstName">First Name *</Label>
          <Input
            id="firstName"
            value={address.firstName}
            onChange={(e) => handleChange("firstName", e.target.value)}
            placeholder="Juan"
          />
        </div>
        <div>
          <Label htmlFor="lastName">Last Name *</Label>
          <Input
            id="lastName"
            value={address.lastName}
            onChange={(e) => handleChange("lastName", e.target.value)}
            placeholder="Perez"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="phone">Phone (WhatsApp) *</Label>
        <Input
          id="phone"
          value={address.phone}
          onChange={(e) => handleChange("phone", e.target.value)}
          placeholder="+591 7xxxxxxx"
        />
      </div>

      <div>
        <Label htmlFor="streetAddress">Street Address *</Label>
        <Input
          id="streetAddress"
          value={address.streetAddress}
          onChange={(e) => handleChange("streetAddress", e.target.value)}
          placeholder="Av. 6 de Agosto #1234"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="apartment">Apt / Suite</Label>
          <Input
            id="apartment"
            value={address.apartment}
            onChange={(e) => handleChange("apartment", e.target.value)}
            placeholder="Depto 3B"
          />
        </div>
        <div>
          <Label htmlFor="city">City *</Label>
          <Select
            value={address.city}
            onValueChange={(value) => handleChange("city", value)}
          >
            <SelectTrigger id="city">
              <SelectValue placeholder="Select city" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={City.LA_PAZ}>La Paz</SelectItem>
              <SelectItem value={City.SANTA_CRUZ}>Santa Cruz</SelectItem>
              <SelectItem value={City.COCHABAMBA}>Cochabamba</SelectItem>
              <SelectItem value={City.SUCRE}>Sucre</SelectItem>
              <SelectItem value={City.ORURO}>Oruro</SelectItem>
              <SelectItem value={City.POTOSI}>Potosi</SelectItem>
              <SelectItem value={City.TARIJA}>Tarija</SelectItem>
              <SelectItem value={City.BENI}>Beni</SelectItem>
              <SelectItem value={City.PANDO}>Pando</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="neighborhood">Neighborhood / Zone</Label>
        <Input
          id="neighborhood"
          value={address.neighborhood}
          onChange={(e) => handleChange("neighborhood", e.target.value)}
          placeholder="Zona Sur, Calacoto"
        />
      </div>

      <div>
        <Label htmlFor="deliveryRef">Delivery Reference</Label>
        <Textarea
          id="deliveryRef"
          value={address.deliveryRef}
          onChange={(e) => handleChange("deliveryRef", e.target.value)}
          placeholder="Near the yellow pharmacy, green gate with flowers..."
          rows={2}
        />
      </div>

      <div>
        <Label htmlFor="label">Address Label</Label>
        <Input
          id="label"
          value={address.label}
          onChange={(e) => handleChange("label", e.target.value)}
          placeholder="Home, Office, etc."
        />
      </div>

      <Button
        className="w-full"
        onClick={onSubmit}
        disabled={!isValid || isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Saving...
          </>
        ) : (
          "Save Address"
        )}
      </Button>
    </div>
  );
}
