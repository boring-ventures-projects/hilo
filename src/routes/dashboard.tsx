import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Plus,
  Package,
  Eye,
  Heart,
  TrendingUp,
  Trash2,
  MoreVertical,
  Loader2,
  ShoppingBag,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { getUserListings, getSellerStats, deleteListing } from "../server/items";
import { cn } from "../lib/utils";
import type { Item } from "../types";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: "Active",
  DRAFT: "Draft",
  PENDING: "Pending Sale",
  SOLD: "Sold",
  RESERVED: "Reserved",
  ARCHIVED: "Archived",
};

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: "bg-green-100 text-green-800",
  DRAFT: "bg-gray-100 text-gray-800",
  PENDING: "bg-yellow-100 text-yellow-800",
  SOLD: "bg-blue-100 text-blue-800",
  RESERVED: "bg-purple-100 text-purple-800",
  ARCHIVED: "bg-red-100 text-red-800",
};

function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("active");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  // Fetch user listings
  const { data: listings, isLoading: listingsLoading } = useQuery({
    queryKey: ["user-listings", user?.id],
    queryFn: () => getUserListings({ data: { userId: user!.id } }),
    enabled: !!user,
  });

  // Fetch seller stats
  const { data: stats } = useQuery({
    queryKey: ["seller-stats", user?.id],
    queryFn: () => getSellerStats({ data: { sellerId: user!.id } }),
    enabled: !!user,
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (itemId: string) =>
      deleteListing({ data: { id: itemId, sellerId: user!.id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-listings"] });
      queryClient.invalidateQueries({ queryKey: ["seller-stats"] });
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    },
  });

  // Redirect to login if not authenticated
  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <Package className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Sign in to access your dashboard</h2>
            <p className="text-gray-600 mb-4">
              Manage your listings and track your sales.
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

  if (authLoading || listingsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Filter listings by status
  const activeListings = listings?.filter((item: Item) => item.status === "AVAILABLE") || [];
  const draftListings = listings?.filter((item: Item) => item.status === "DRAFT") || [];
  const soldListings = listings?.filter((item: Item) => item.status === "SOLD") || [];
  const allListings = listings?.filter((item: Item) => item.status !== "ARCHIVED") || [];

  const handleDeleteClick = (itemId: string) => {
    setItemToDelete(itemId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      deleteMutation.mutate(itemToDelete);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Seller Dashboard</h1>
            <p className="text-gray-600">Manage your listings and track performance</p>
          </div>
          <Link to="/sell">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Listing
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Package className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Listings</p>
                  <p className="text-2xl font-bold">{stats?.totalListings || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Active</p>
                  <p className="text-2xl font-bold">{stats?.activeListings || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <ShoppingBag className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Sold</p>
                  <p className="text-2xl font-bold">{stats?.soldItems || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Eye className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Views</p>
                  <p className="text-2xl font-bold">{stats?.totalViews || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Heart className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Likes</p>
                  <p className="text-2xl font-bold">{stats?.totalLikes || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Listings Tabs */}
        <Card>
          <CardHeader>
            <CardTitle>Your Listings</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                <TabsTrigger value="active">
                  Active ({activeListings.length})
                </TabsTrigger>
                <TabsTrigger value="drafts">
                  Drafts ({draftListings.length})
                </TabsTrigger>
                <TabsTrigger value="sold">
                  Sold ({soldListings.length})
                </TabsTrigger>
                <TabsTrigger value="all">
                  All ({allListings.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="active">
                <ListingsGrid
                  listings={activeListings}
                  onDelete={handleDeleteClick}
                  emptyMessage="No active listings. Create your first listing!"
                />
              </TabsContent>

              <TabsContent value="drafts">
                <ListingsGrid
                  listings={draftListings}
                  onDelete={handleDeleteClick}
                  emptyMessage="No draft listings."
                />
              </TabsContent>

              <TabsContent value="sold">
                <ListingsGrid
                  listings={soldListings}
                  onDelete={handleDeleteClick}
                  emptyMessage="No sold items yet."
                />
              </TabsContent>

              <TabsContent value="all">
                <ListingsGrid
                  listings={allListings}
                  onDelete={handleDeleteClick}
                  emptyMessage="No listings yet. Create your first listing!"
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Listing</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this listing? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface ListingsGridProps {
  listings: Array<{
    id: string;
    title: string;
    price: number | { toString(): string };
    images: string[];
    status: string;
    viewCount: number;
    likeCount: number;
    createdAt: Date | string;
  }>;
  onDelete: (id: string) => void;
  emptyMessage: string;
}

function ListingsGrid({ listings, onDelete, emptyMessage }: ListingsGridProps) {
  if (listings.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="w-12 h-12 mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500">{emptyMessage}</p>
        <Link to="/sell">
          <Button className="mt-4">
            <Plus className="w-4 h-4 mr-2" />
            Create Listing
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {listings.map((item) => (
        <Card key={item.id} className="overflow-hidden">
          <Link to="/item/$id" params={{ id: item.id }}>
            <div className="aspect-square bg-gray-100 relative">
              {item.images[0] ? (
                <img
                  src={item.images[0]}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-12 h-12 text-gray-300" />
                </div>
              )}
              <Badge
                className={cn(
                  "absolute top-2 left-2",
                  STATUS_COLORS[item.status] || "bg-gray-100 text-gray-800"
                )}
              >
                {STATUS_LABELS[item.status] || item.status}
              </Badge>
            </div>
          </Link>

          <CardContent className="p-3">
            <div className="flex justify-between items-start">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm truncate">{item.title}</h3>
                <p className="text-primary font-semibold">
                  Bs. {typeof item.price === 'number' ? item.price.toFixed(2) : parseFloat(item.price.toString()).toFixed(2)}
                </p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <Link to="/item/$id" params={{ id: item.id }}>
                    <DropdownMenuItem>
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuItem
                    onClick={() => onDelete(item.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3" />
                {item.viewCount}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="w-3 h-3" />
                {item.likeCount}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
