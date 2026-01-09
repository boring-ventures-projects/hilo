import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Star, Calendar, Loader2, Package } from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { ItemCard } from "../components/items/ItemCard";
import { getItems } from "../server/items";
import type { ItemWithSeller } from "../types";

export const Route = createFileRoute("/user/$username")({
  component: UserProfilePage,
});

function UserProfilePage() {
  const { username } = Route.useParams();

  // For now, show a placeholder since we don't have a getUserByUsername function
  // In a real implementation, we'd fetch the user profile

  // Fetch user's listings (mock: we'd need to filter by username)
  const { data: itemsData, isLoading } = useQuery({
    queryKey: ["user-items", username],
    queryFn: () => getItems({ data: { filters: {}, limit: 20 } }),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <Avatar className="w-24 h-24">
                <AvatarFallback className="text-2xl">
                  {username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-2xl font-bold text-gray-900">@{username}</h1>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 mt-3 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span>New Seller</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Joined recently</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User's Listings */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Listings</h2>

          {itemsData && itemsData.items.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {itemsData.items.slice(0, 10).map((item: ItemWithSeller) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Package className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">No listings yet</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
