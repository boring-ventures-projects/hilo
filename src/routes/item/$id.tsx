import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Heart, MapPin, Package, Shield, ArrowLeft, Share2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar";
import { Separator } from "../../components/ui/separator";
import { getItem } from "../../server/items";
import { useAuth } from "../../hooks/useAuth";

export const Route = createFileRoute("/item/$id")({
  component: ItemDetailPage,
});

function ItemDetailPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: item, isLoading } = useQuery({
    queryKey: ["item", id],
    queryFn: () => getItem({ data: { id, userId: user?.id } }),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Item not found</h2>
          <p className="text-gray-600 mb-4">The item you're looking for doesn't exist</p>
          <Button onClick={() => navigate({ to: "/" })}>Go to Home</Button>
        </div>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return `Bs. ${Number(price).toFixed(2)}`;
  };

  const handleBuyNow = () => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    navigate({ to: "/item/$id/buy", params: { id } });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate({ to: "/" })}
          className="mb-4 flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to listings
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="aspect-square rounded-lg overflow-hidden bg-white border border-gray-200">
              {item.images && item.images.length > 0 ? (
                <img
                  src={item.images[selectedImage]}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  No image
                </div>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {item.images && item.images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {item.images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index
                        ? "border-primary"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${item.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            {/* Title and Price */}
            <div>
              <div className="flex items-start justify-between mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{item.title}</h1>
                <Button variant="ghost" size="icon">
                  <Heart
                    className={`w-6 h-6 ${
                      item.isLiked ? "fill-red-500 text-red-500" : "text-gray-600"
                    }`}
                  />
                </Button>
              </div>
              <p className="text-4xl font-bold text-primary mb-2">
                {formatPrice(Number(item.price))}
              </p>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <Badge>{item.condition.replace(/_/g, " ")}</Badge>
                <Badge variant="outline">{item.category}</Badge>
                {item.city && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {item.city.replace(/_/g, " ")}
                  </Badge>
                )}
              </div>
            </div>

            <Separator />

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4">
              {item.brand && (
                <div>
                  <p className="text-sm text-gray-500">Brand</p>
                  <p className="font-medium">{item.brand}</p>
                </div>
              )}
              {item.size && (
                <div>
                  <p className="text-sm text-gray-500">Size</p>
                  <p className="font-medium">{item.size}</p>
                </div>
              )}
              {item.color && (
                <div>
                  <p className="text-sm text-gray-500">Color</p>
                  <p className="font-medium">{item.color}</p>
                </div>
              )}
              {item.material && (
                <div>
                  <p className="text-sm text-gray-500">Material</p>
                  <p className="font-medium">{item.material}</p>
                </div>
              )}
            </div>

            <Separator />

            {/* Description */}
            {item.description && (
              <div>
                <h3 className="font-semibold text-lg mb-2">Description</h3>
                <p className="text-gray-700 whitespace-pre-wrap">{item.description}</p>
              </div>
            )}

            <Separator />

            {/* Seller Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold mb-3">Seller Information</h3>
              <Link
                to="/user/$username"
                params={{ username: item.seller.username }}
                className="flex items-center gap-3 hover:bg-gray-100 p-2 rounded-lg transition-colors"
              >
                <Avatar className="h-12 w-12">
                  <AvatarImage src={item.seller.avatarUrl || undefined} />
                  <AvatarFallback>
                    {(item.seller.displayName || item.seller.username)
                      .charAt(0)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">
                    {item.seller.displayName || item.seller.username}
                  </p>
                  <p className="text-sm text-gray-500">@{item.seller.username}</p>
                  {item.seller.rating && (
                    <p className="text-sm text-gray-600">
                      ⭐ {Number(item.seller.rating).toFixed(1)} ({item.seller.ratingCount} reviews)
                    </p>
                  )}
                </div>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Shield className="w-5 h-5 text-primary" />
                <span>Secure payment</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Package className="w-5 h-5 text-primary" />
                <span>Fast shipping</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {item.seller.id === user?.id ? (
                <Button className="w-full" size="lg" disabled>
                  This is your item
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleBuyNow}
                    className="w-full"
                    size="lg"
                  >
                    Buy Now
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full flex items-center gap-2"
                    size="lg"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </Button>
                </>
              )}
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>{item.viewCount} views</span>
              <span>·</span>
              <span>{item.likeCount} likes</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
