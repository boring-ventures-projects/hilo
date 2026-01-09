import { Link } from "@tanstack/react-router";
import { Heart, MapPin } from "lucide-react";
import { useState } from "react";
import { Badge } from "../ui/badge";
import type { ItemWithSeller } from "../../types";

interface ItemCardProps {
  item: ItemWithSeller;
  onLike?: (itemId: string) => void;
  isLiked?: boolean;
}

export function ItemCard({ item, onLike, isLiked = false }: ItemCardProps) {
  const [liked, setLiked] = useState(isLiked);

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLiked(!liked);
    onLike?.(item.id);
  };

  const formatPrice = (price: number) => {
    return `Bs. ${price.toFixed(2)}`;
  };

  return (
    <Link
      to="/item/$id"
      params={{ id: item.id }}
      className="group block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-200"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        {item.images && item.images.length > 0 ? (
          <img
            src={item.images[0]}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No image
          </div>
        )}

        {/* Like button */}
        <button
          onClick={handleLike}
          className="absolute top-2 right-2 p-2 rounded-full bg-white/90 hover:bg-white shadow-sm transition-all"
        >
          <Heart
            className={`w-5 h-5 ${
              liked ? "fill-red-500 text-red-500" : "text-gray-600"
            }`}
          />
        </button>

        {/* Condition badge */}
        {item.condition && (
          <div className="absolute bottom-2 left-2">
            <Badge variant="secondary" className="bg-white/90">
              {item.condition.replace(/_/g, " ")}
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="font-semibold text-gray-900 line-clamp-2 mb-1">
          {item.title}
        </h3>

        {/* Brand & Size */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
          {item.brand && <span>{item.brand}</span>}
          {item.brand && item.size && <span>·</span>}
          {item.size && <span>Size {item.size}</span>}
        </div>

        {/* Price */}
        <p className="text-lg font-bold text-primary mb-2">
          {formatPrice(Number(item.price))}
        </p>

        {/* Seller info */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden">
              {item.seller.avatarUrl ? (
                <img
                  src={item.seller.avatarUrl}
                  alt={item.seller.displayName || item.seller.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-600">
                  {(item.seller.displayName || item.seller.username)
                    .charAt(0)
                    .toUpperCase()}
                </div>
              )}
            </div>
            <span className="text-gray-600 truncate max-w-[120px]">
              {item.seller.displayName || item.seller.username}
            </span>
          </div>

          {/* Location */}
          {item.city && (
            <div className="flex items-center gap-1 text-gray-500">
              <MapPin className="w-3 h-3" />
              <span className="text-xs">{item.city.replace(/_/g, " ")}</span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
          <span>{item.likeCount} likes</span>
          <span>·</span>
          <span>{item.viewCount} views</span>
        </div>
      </div>
    </Link>
  );
}
