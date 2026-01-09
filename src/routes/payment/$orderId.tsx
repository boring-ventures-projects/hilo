import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useRef } from "react";
import {
  ArrowLeft,
  Loader2,
  Upload,
  CheckCircle2,
  Clock,
  Building2,
  Smartphone,
  Copy,
  Check,
  AlertCircle,
  FileImage,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Separator } from "../../components/ui/separator";
import { Badge } from "../../components/ui/badge";
import { getOrder, uploadPaymentProof } from "../../server/orders";
import { uploadPaymentProofImage } from "../../server/storage";

export const Route = createFileRoute("/payment/$orderId")({
  component: PaymentPage,
});

// Bank account details (would be from env/config in production)
const BANK_DETAILS = {
  bank: "Banco Mercantil Santa Cruz",
  accountName: "Hilo Marketplace S.R.L.",
  accountNumber: "4500-123456-001",
  accountType: "Cuenta Corriente",
  nit: "123456789",
};

// QR Code placeholder (in production, generate dynamic QR)
const QR_CODE_URL = "https://placehold.co/300x300/fff/000?text=QR+Code";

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
    icon: Clock,
  },
  SHIPPED: {
    label: "Shipped",
    color: "bg-blue-100 text-blue-800",
    icon: CheckCircle2,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "bg-red-100 text-red-800",
    icon: AlertCircle,
  },
};

function PaymentPage() {
  const { orderId } = Route.useParams();
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [paymentReference, setPaymentReference] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const { data: order, isLoading: orderLoading } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrder({ data: { orderId, userId: user!.id } }),
    enabled: !!user,
  });

  const uploadProofMutation = useMutation({
    mutationFn: async (data: { proofUrl: string; reference?: string }) =>
      uploadPaymentProof({
        data: { orderId, proofUrl: data.proofUrl, reference: data.reference },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      setProofFile(null);
      setProofPreview(null);
      setPaymentReference("");
    },
  });

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be less than 5MB");
      return;
    }

    setUploadError(null);
    setProofFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setProofPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadProof = async () => {
    if (!proofFile || !user || !order) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      // Upload to storage
      const proofUrl = await uploadPaymentProofImage(proofFile, orderId, user.id);

      // Save proof URL to order
      await uploadProofMutation.mutateAsync({
        proofUrl,
        reference: paymentReference || undefined,
      });
    } catch (error) {
      console.error("Upload failed:", error);
      setUploadError("Failed to upload proof. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  if (authLoading || orderLoading) {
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
            <p className="text-gray-600">Please sign in to view your order</p>
            <Button className="mt-4" onClick={() => navigate({ to: "/login" })}>
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-12 h-12 mx-auto text-red-400 mb-4" />
            <p className="text-gray-600">Order not found</p>
            <Link to="/">
              <Button className="mt-4">Back to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const status = statusConfig[order.status] || statusConfig.PENDING_VERIFICATION;
  const StatusIcon = status.icon;
  const isPendingPayment = order.status === "PENDING_VERIFICATION";
  const hasProofUploaded = !!order.paymentProofUrl;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back Button */}
        <Link to="/orders">
          <Button variant="ghost" size="sm" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Orders
          </Button>
        </Link>

        {/* Order Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold">Order #{order.orderNumber}</h1>
            <p className="text-gray-500">
              Placed on {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>
          <Badge className={status.color}>
            <StatusIcon className="w-4 h-4 mr-1" />
            {status.label}
          </Badge>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Payment Instructions */}
          <div className="space-y-6">
            {isPendingPayment && !hasProofUploaded && (
              <>
                {/* QR Payment */}
                {order.paymentMethod === "qr" && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Smartphone className="w-5 h-5" />
                        QR Payment
                      </CardTitle>
                      <CardDescription>
                        Scan this QR code with your bank app to pay
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                      <div className="bg-white p-4 rounded-lg border inline-block mb-4">
                        <img
                          src={QR_CODE_URL}
                          alt="Payment QR Code"
                          className="w-64 h-64 mx-auto"
                        />
                      </div>
                      <p className="text-2xl font-bold text-primary">
                        Bs. {parseFloat(String(order.totalAmount)).toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-500 mt-2">
                        Reference: {order.orderNumber}
                      </p>
                    </CardContent>
                  </Card>
                )}

                {/* Bank Transfer Details */}
                {order.paymentMethod === "bank_transfer" && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Building2 className="w-5 h-5" />
                        Bank Transfer Details
                      </CardTitle>
                      <CardDescription>
                        Transfer the total amount to this account
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-primary/5 p-4 rounded-lg text-center mb-4">
                        <p className="text-sm text-gray-600">Amount to Transfer</p>
                        <p className="text-3xl font-bold text-primary">
                          Bs. {parseFloat(String(order.totalAmount)).toFixed(2)}
                        </p>
                      </div>

                      <BankDetailRow
                        label="Bank"
                        value={BANK_DETAILS.bank}
                        onCopy={() =>
                          copyToClipboard(BANK_DETAILS.bank, "bank")
                        }
                        copied={copiedField === "bank"}
                      />
                      <BankDetailRow
                        label="Account Name"
                        value={BANK_DETAILS.accountName}
                        onCopy={() =>
                          copyToClipboard(BANK_DETAILS.accountName, "name")
                        }
                        copied={copiedField === "name"}
                      />
                      <BankDetailRow
                        label="Account Number"
                        value={BANK_DETAILS.accountNumber}
                        onCopy={() =>
                          copyToClipboard(BANK_DETAILS.accountNumber, "account")
                        }
                        copied={copiedField === "account"}
                      />
                      <BankDetailRow
                        label="Account Type"
                        value={BANK_DETAILS.accountType}
                        onCopy={() =>
                          copyToClipboard(BANK_DETAILS.accountType, "type")
                        }
                        copied={copiedField === "type"}
                      />
                      <BankDetailRow
                        label="NIT"
                        value={BANK_DETAILS.nit}
                        onCopy={() => copyToClipboard(BANK_DETAILS.nit, "nit")}
                        copied={copiedField === "nit"}
                      />
                      <BankDetailRow
                        label="Reference"
                        value={order.orderNumber}
                        onCopy={() =>
                          copyToClipboard(order.orderNumber, "reference")
                        }
                        copied={copiedField === "reference"}
                        highlight
                      />
                    </CardContent>
                  </Card>
                )}

                {/* Upload Proof */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Upload className="w-5 h-5" />
                      Upload Payment Proof
                    </CardTitle>
                    <CardDescription>
                      Upload a screenshot of your payment confirmation
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />

                    {!proofPreview ? (
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-primary hover:bg-primary/5 transition-colors text-center"
                      >
                        <FileImage className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                        <p className="text-gray-600 font-medium">
                          Click to upload payment proof
                        </p>
                        <p className="text-sm text-gray-400 mt-1">
                          PNG, JPG up to 5MB
                        </p>
                      </button>
                    ) : (
                      <div className="relative">
                        <img
                          src={proofPreview}
                          alt="Payment proof"
                          className="w-full max-h-64 object-contain rounded-lg border"
                        />
                        <button
                          onClick={() => {
                            setProofFile(null);
                            setProofPreview(null);
                          }}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {uploadError && (
                      <p className="text-sm text-red-500 flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {uploadError}
                      </p>
                    )}

                    <div>
                      <Label htmlFor="reference">
                        Transfer Reference (optional)
                      </Label>
                      <Input
                        id="reference"
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        placeholder="Enter transfer reference number"
                      />
                    </div>

                    <Button
                      className="w-full"
                      onClick={handleUploadProof}
                      disabled={!proofFile || isUploading}
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Submit Payment Proof
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}

            {/* Payment Submitted Message */}
            {isPendingPayment && hasProofUploaded && (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle2 className="w-16 h-16 mx-auto text-green-500 mb-4" />
                  <h3 className="text-xl font-semibold mb-2">
                    Payment Proof Submitted
                  </h3>
                  <p className="text-gray-600 mb-4">
                    We're verifying your payment. This usually takes 1-24 hours.
                    You'll receive a notification once verified.
                  </p>
                  {order.paymentReference && (
                    <p className="text-sm text-gray-500">
                      Reference: {order.paymentReference}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Payment Verified Message */}
            {order.status === "PAYMENT_VERIFIED" && (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle2 className="w-16 h-16 mx-auto text-green-500 mb-4" />
                  <h3 className="text-xl font-semibold mb-2">
                    Payment Verified!
                  </h3>
                  <p className="text-gray-600">
                    Your payment has been verified. The seller will now prepare
                    your item for shipping.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <div>
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Item Preview */}
                <div className="flex gap-4">
                  <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {order.item.images[0] ? (
                      <img
                        src={order.item.images[0]}
                        alt={order.item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        No image
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{order.item.title}</h3>
                    <p className="text-sm text-gray-500">
                      Seller: @{order.seller.username}
                    </p>
                    {order.item.size && (
                      <p className="text-sm text-gray-500">
                        Size: {order.item.size}
                      </p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Shipping Address */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    Ship to:
                  </p>
                  <p className="text-sm text-gray-600">
                    {order.shippingAddress.firstName}{" "}
                    {order.shippingAddress.lastName}
                  </p>
                  <p className="text-sm text-gray-600">
                    {order.shippingAddress.streetAddress}
                    {order.shippingAddress.apartment &&
                      `, ${order.shippingAddress.apartment}`}
                  </p>
                  <p className="text-sm text-gray-600">
                    {order.shippingAddress.city}
                  </p>
                  <p className="text-sm text-gray-500">
                    {order.shippingAddress.phone}
                  </p>
                </div>

                <Separator />

                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Item price</span>
                    <span>
                      Bs. {parseFloat(String(order.itemPrice)).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Platform fee</span>
                    <span>
                      Bs. {parseFloat(String(order.platformFee)).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span>
                      Bs. {parseFloat(String(order.shippingCost)).toFixed(2)}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-primary">
                      Bs. {parseFloat(String(order.totalAmount)).toFixed(2)}
                    </span>
                  </div>
                </div>

                <Separator />

                {/* Payment Method */}
                <div className="flex items-center gap-2 text-sm">
                  {order.paymentMethod === "qr" ? (
                    <Smartphone className="w-4 h-4 text-gray-500" />
                  ) : (
                    <Building2 className="w-4 h-4 text-gray-500" />
                  )}
                  <span className="text-gray-600">
                    {order.paymentMethod === "qr"
                      ? "QR Payment"
                      : "Bank Transfer"}
                  </span>
                </div>

                {/* Order Actions */}
                <div className="pt-4 space-y-2">
                  <Link to="/orders">
                    <Button variant="outline" className="w-full">
                      View All Orders
                    </Button>
                  </Link>
                  <Link to="/">
                    <Button variant="ghost" className="w-full">
                      Continue Shopping
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

// Bank Detail Row Component
function BankDetailRow({
  label,
  value,
  onCopy,
  copied,
  highlight,
}: {
  label: string;
  value: string;
  onCopy: () => void;
  copied: boolean;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex justify-between items-center p-3 rounded-lg ${
        highlight ? "bg-primary/5 border border-primary/20" : "bg-gray-50"
      }`}
    >
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`font-medium ${highlight ? "text-primary" : ""}`}>
          {value}
        </p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={onCopy}
        className="shrink-0"
      >
        {copied ? (
          <Check className="w-4 h-4 text-green-500" />
        ) : (
          <Copy className="w-4 h-4" />
        )}
      </Button>
    </div>
  );
}
