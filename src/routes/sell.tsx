import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Camera,
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  ImagePlus,
  Loader2,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Progress } from "../components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Card, CardContent } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { createListing } from "../server/items";
import { uploadItemImages } from "../server/storage";
// Types for enums are used in the form
import { cn } from "../lib/utils";

export const Route = createFileRoute("/sell")({
  component: SellPage,
});

interface ListingFormData {
  images: File[];
  imageUrls: string[];
  title: string;
  price: string;
  category: string;
  condition: string;
  brand: string;
  size: string;
  description: string;
  color: string;
  material: string;
  city: string;
}

const initialFormData: ListingFormData = {
  images: [],
  imageUrls: [],
  title: "",
  price: "",
  category: "",
  condition: "",
  brand: "",
  size: "",
  description: "",
  color: "",
  material: "",
  city: "",
};

const STEPS = [
  { id: 1, title: "Photos", description: "Add up to 8 photos" },
  { id: 2, title: "Details", description: "Item information" },
  { id: 3, title: "Description", description: "Additional details" },
  { id: 4, title: "Review", description: "Check & publish" },
];

const CONDITION_LABELS: Record<string, string> = {
  NEW_WITH_TAGS: "New with Tags",
  NEW_WITHOUT_TAGS: "New without Tags",
  LIKE_NEW: "Like New",
  GOOD: "Good",
  FAIR: "Fair",
};

const CATEGORY_LABELS: Record<string, string> = {
  TOPS: "Tops",
  BOTTOMS: "Bottoms",
  DRESSES: "Dresses",
  OUTERWEAR: "Outerwear",
  SHOES: "Shoes",
  ACCESSORIES: "Accessories",
  BAGS: "Bags",
  VINTAGE: "Vintage",
  STREETWEAR: "Streetwear",
  OTHER: "Other",
};

const CITY_LABELS: Record<string, string> = {
  LA_PAZ: "La Paz",
  SANTA_CRUZ: "Santa Cruz",
  COCHABAMBA: "Cochabamba",
  SUCRE: "Sucre",
  TARIJA: "Tarija",
  ORURO: "Oruro",
  POTOSI: "Potosí",
  BENI: "Beni",
  PANDO: "Pando",
};

function SellPage() {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ListingFormData>(initialFormData);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createListingMutation = useMutation({
    mutationFn: async (data: {
      sellerId: string;
      title: string;
      description?: string;
      price: number;
      images: string[];
      category: string;
      condition: string;
      brand?: string;
      size?: string;
      color?: string;
      material?: string;
      city?: string;
    }) => {
      return createListing({ data });
    },
    onSuccess: (item) => {
      navigate({ to: "/item/$id", params: { id: item.id } });
    },
  });

  // Redirect to login if not authenticated
  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <Camera className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Sign in to Sell</h2>
            <p className="text-gray-600 mb-4">
              You need to be signed in to list items for sale.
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

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 8 - formData.images.length;
    const filesToAdd = files.slice(0, remainingSlots);

    // Create preview URLs
    const newPreviewUrls = filesToAdd.map((file) => URL.createObjectURL(file));

    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, ...filesToAdd],
    }));
    setImagePreviewUrls((prev) => [...prev, ...newPreviewUrls]);

    // Clear the input
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    // Revoke the URL to prevent memory leaks
    URL.revokeObjectURL(imagePreviewUrls[index]);

    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
    setImagePreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= formData.images.length) return;

    const newImages = [...formData.images];
    const newPreviews = [...imagePreviewUrls];

    [newImages[from], newImages[to]] = [newImages[to], newImages[from]];
    [newPreviews[from], newPreviews[to]] = [newPreviews[to], newPreviews[from]];

    setFormData((prev) => ({ ...prev, images: newImages }));
    setImagePreviewUrls(newPreviews);
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    switch (step) {
      case 1:
        if (formData.images.length === 0) {
          newErrors.images = "Please add at least one photo";
        }
        break;
      case 2:
        if (!formData.title.trim()) {
          newErrors.title = "Title is required";
        } else if (formData.title.length > 100) {
          newErrors.title = "Title must be 100 characters or less";
        }
        if (!formData.price || parseFloat(formData.price) <= 0) {
          newErrors.price = "Please enter a valid price";
        }
        if (!formData.category) {
          newErrors.category = "Please select a category";
        }
        if (!formData.condition) {
          newErrors.condition = "Please select a condition";
        }
        break;
      case 3:
        // Description is optional, no validation needed
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!user) return;

    setIsUploading(true);

    try {
      // Upload images to Supabase Storage (client-side)
      const uploadedUrls = await uploadItemImages(formData.images, user.id);

      // Create the listing
      await createListingMutation.mutateAsync({
        sellerId: user.id,
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        price: parseFloat(formData.price),
        images: uploadedUrls,
        category: formData.category,
        condition: formData.condition,
        brand: formData.brand.trim() || undefined,
        size: formData.size.trim() || undefined,
        color: formData.color.trim() || undefined,
        material: formData.material.trim() || undefined,
        city: formData.city || undefined,
      });
    } catch (error) {
      console.error("Failed to create listing:", error);
      setErrors({ submit: "Failed to create listing. Please try again." });
    } finally {
      setIsUploading(false);
    }
  };

  const progress = (currentStep / 4) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: "/" })}
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <h1 className="text-lg font-semibold">Create Listing</h1>
            <div className="w-20" /> {/* Spacer for alignment */}
          </div>

          {/* Progress bar */}
          <Progress value={progress} className="h-1" />

          {/* Step indicators */}
          <div className="flex justify-between mt-4">
            {STEPS.map((step) => (
              <button
                key={step.id}
                onClick={() => {
                  if (step.id < currentStep) {
                    setCurrentStep(step.id);
                  }
                }}
                className={cn(
                  "flex flex-col items-center text-xs",
                  step.id === currentStep
                    ? "text-primary"
                    : step.id < currentStep
                    ? "text-gray-600 cursor-pointer"
                    : "text-gray-400"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center mb-1 text-sm font-medium transition-colors",
                    step.id === currentStep
                      ? "bg-primary text-white"
                      : step.id < currentStep
                      ? "bg-primary/20 text-primary"
                      : "bg-gray-200 text-gray-500"
                  )}
                >
                  {step.id < currentStep ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    step.id
                  )}
                </div>
                <span className="hidden sm:block">{step.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Step 1: Photos */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-2">Add Photos</h2>
              <p className="text-gray-600 text-sm">
                Add up to 8 photos. The first photo will be your cover image.
              </p>
            </div>

            {errors.images && (
              <p className="text-red-500 text-sm">{errors.images}</p>
            )}

            {/* Image grid */}
            <div className="grid grid-cols-4 gap-3">
              {/* Existing images */}
              {imagePreviewUrls.map((url, index) => (
                <div
                  key={index}
                  className={cn(
                    "relative aspect-square rounded-lg overflow-hidden border-2",
                    index === 0 ? "col-span-2 row-span-2 border-primary" : "border-gray-200"
                  )}
                >
                  <img
                    src={url}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {index === 0 && (
                    <Badge className="absolute top-2 left-2 bg-primary">
                      Cover
                    </Badge>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-black/70"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  {/* Move buttons */}
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => moveImage(index, index - 1)}
                      className="absolute bottom-2 left-2 p-1 bg-black/50 rounded text-white hover:bg-black/70 text-xs"
                    >
                      <ChevronLeft className="w-3 h-3" />
                    </button>
                  )}
                  {index < imagePreviewUrls.length - 1 && (
                    <button
                      type="button"
                      onClick={() => moveImage(index, index + 1)}
                      className="absolute bottom-2 right-2 p-1 bg-black/50 rounded text-white hover:bg-black/70 text-xs"
                    >
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}

              {/* Add image button */}
              {formData.images.length < 8 && (
                <label
                  className={cn(
                    "aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors",
                    imagePreviewUrls.length === 0 && "col-span-2 row-span-2"
                  )}
                >
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <ImagePlus className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-500">Add Photo</span>
                  <span className="text-xs text-gray-400 mt-1">
                    {formData.images.length}/8
                  </span>
                </label>
              )}
            </div>

            {/* Photo tips */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <h3 className="font-medium text-blue-900 mb-2">Photo Tips</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Use natural lighting for best results</li>
                  <li>• Show the item from multiple angles</li>
                  <li>• Include close-ups of any details or flaws</li>
                  <li>• Use a clean, neutral background</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 2: Details */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-2">Item Details</h2>
              <p className="text-gray-600 text-sm">
                Tell buyers about your item.
              </p>
            </div>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Nike Air Max 90 White Size 42"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  maxLength={100}
                  className={errors.title ? "border-red-500" : ""}
                />
                <div className="flex justify-between mt-1">
                  {errors.title && (
                    <p className="text-red-500 text-xs">{errors.title}</p>
                  )}
                  <span className="text-xs text-gray-400 ml-auto">
                    {formData.title.length}/100
                  </span>
                </div>
              </div>

              {/* Price */}
              <div>
                <Label htmlFor="price">Price (Bs.) *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                    Bs.
                  </span>
                  <Input
                    id="price"
                    type="number"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, price: e.target.value }))
                    }
                    min="0"
                    step="0.01"
                    className={cn("pl-12", errors.price ? "border-red-500" : "")}
                  />
                </div>
                {errors.price && (
                  <p className="text-red-500 text-xs mt-1">{errors.price}</p>
                )}
              </div>

              {/* Category */}
              <div>
                <Label>Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, category: value }))
                  }
                >
                  <SelectTrigger
                    className={errors.category ? "border-red-500" : ""}
                  >
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <p className="text-red-500 text-xs mt-1">{errors.category}</p>
                )}
              </div>

              {/* Condition */}
              <div>
                <Label>Condition *</Label>
                <Select
                  value={formData.condition}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, condition: value }))
                  }
                >
                  <SelectTrigger
                    className={errors.condition ? "border-red-500" : ""}
                  >
                    <SelectValue placeholder="Select condition" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CONDITION_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.condition && (
                  <p className="text-red-500 text-xs mt-1">{errors.condition}</p>
                )}
              </div>

              {/* Brand */}
              <div>
                <Label htmlFor="brand">Brand</Label>
                <Input
                  id="brand"
                  placeholder="e.g., Nike, Zara, H&M"
                  value={formData.brand}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, brand: e.target.value }))
                  }
                  maxLength={50}
                />
              </div>

              {/* Size */}
              <div>
                <Label htmlFor="size">Size</Label>
                <Input
                  id="size"
                  placeholder="e.g., M, L, 42, US 10"
                  value={formData.size}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, size: e.target.value }))
                  }
                  maxLength={20}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Description */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-2">Description</h2>
              <p className="text-gray-600 text-sm">
                Add more details to help buyers.
              </p>
            </div>

            <div className="space-y-4">
              {/* Description */}
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your item in detail. Include information about fit, condition, and why you're selling."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  rows={5}
                />
              </div>

              {/* Color */}
              <div>
                <Label htmlFor="color">Color</Label>
                <Input
                  id="color"
                  placeholder="e.g., White, Black, Navy Blue"
                  value={formData.color}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, color: e.target.value }))
                  }
                  maxLength={30}
                />
              </div>

              {/* Material */}
              <div>
                <Label htmlFor="material">Material</Label>
                <Input
                  id="material"
                  placeholder="e.g., Cotton, Leather, Polyester"
                  value={formData.material}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, material: e.target.value }))
                  }
                  maxLength={50}
                />
              </div>

              {/* City */}
              <div>
                <Label>Location</Label>
                <Select
                  value={formData.city}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, city: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your city" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CITY_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-2">Review Your Listing</h2>
              <p className="text-gray-600 text-sm">
                Make sure everything looks good before publishing.
              </p>
            </div>

            {errors.submit && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {errors.submit}
              </div>
            )}

            {/* Preview */}
            <Card>
              <CardContent className="p-0">
                {/* Images preview */}
                <div className="relative aspect-square bg-gray-100">
                  {imagePreviewUrls[0] && (
                    <img
                      src={imagePreviewUrls[0]}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                  )}
                  <Badge className="absolute bottom-2 right-2 bg-black/70">
                    {imagePreviewUrls.length} photos
                  </Badge>
                </div>

                <div className="p-4 space-y-3">
                  <h3 className="text-lg font-semibold">{formData.title}</h3>
                  <p className="text-2xl font-bold text-primary">
                    Bs. {parseFloat(formData.price || "0").toFixed(2)}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">
                      {CATEGORY_LABELS[formData.category] || formData.category}
                    </Badge>
                    <Badge variant="outline">
                      {CONDITION_LABELS[formData.condition] || formData.condition}
                    </Badge>
                    {formData.size && (
                      <Badge variant="outline">Size: {formData.size}</Badge>
                    )}
                    {formData.brand && (
                      <Badge variant="outline">{formData.brand}</Badge>
                    )}
                  </div>

                  {formData.description && (
                    <p className="text-gray-600 text-sm whitespace-pre-wrap">
                      {formData.description}
                    </p>
                  )}

                  <div className="text-sm text-gray-500 space-y-1">
                    {formData.color && <p>Color: {formData.color}</p>}
                    {formData.material && <p>Material: {formData.material}</p>}
                    {formData.city && (
                      <p>Location: {CITY_LABELS[formData.city]}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Fee breakdown */}
            <Card className="bg-gray-50">
              <CardContent className="p-4">
                <h4 className="font-medium mb-3">When your item sells:</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Item price</span>
                    <span>Bs. {parseFloat(formData.price || "0").toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Hilo fee (10%)</span>
                    <span>
                      - Bs. {(parseFloat(formData.price || "0") * 0.1).toFixed(2)}
                    </span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-medium">
                    <span>You'll receive</span>
                    <span className="text-primary">
                      Bs. {(parseFloat(formData.price || "0") * 0.9).toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          {currentStep < 4 ? (
            <Button onClick={nextStep}>
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isUploading || createListingMutation.isPending}
            >
              {isUploading || createListingMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Publish Listing
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
