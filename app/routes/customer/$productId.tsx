import {
  IconArrowLeft,
  IconMinus,
  IconPlus,
  IconShoppingCart,
} from "@tabler/icons-react";
import * as React from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Separator } from "~/components/ui/separator";
import { useCart } from "~/context/cart-context";
import { getProductById } from "~/lib/product.server";
import { formatCurrency } from "~/utils/hooks/format-currency";
import { Color, Size, TargetAudience } from "~/utils/prisma-enums";

interface ProductVariant {
  id: string;
  size: Size;
  color: Color;
  price: number;
  quantity: number;
  guarantee: number;
  targetAudience: TargetAudience;
}

interface Product {
  id: string;
  name: string;
  description: string;
  image?: string;
  type: string;
  category?: {
    name: string;
  };
  variants: ProductVariant[];
}

export const loader = async ({ params }: { params: { productId: string } }) => {
  const product = await getProductById(params.productId);
  if (!product) {
    throw new Response("Product not found", { status: 404 });
  }
  return { product };
};

export default function ProductDetail({
  loaderData,
}: {
  loaderData?: { product: Product };
}) {
  const { product } = loaderData || { product: null };
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = React.useState<string>("");
  const [selectedColor, setSelectedColor] = React.useState<string>("");
  const [selectedAudience, setSelectedAudience] = React.useState<string>("");
  const [quantity, setQuantity] = React.useState(1);
  const [selectedVariant, setSelectedVariant] =
    React.useState<ProductVariant | null>(null);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Product not found
          </h2>
          <p className="text-gray-600">
            The product you're looking for doesn't exist.
          </p>
        </div>
      </div>
    );
  }

  // Get available options for each selection based on current state
  const getAvailableSizes = () => {
    let availableVariants = product.variants.filter((v) => v.quantity > 0);
    if (selectedColor) {
      availableVariants = availableVariants.filter(
        (v) => v.color === selectedColor
      );
    }
    if (selectedAudience) {
      availableVariants = availableVariants.filter(
        (v) => v.targetAudience === selectedAudience
      );
    }
    return Array.from(new Set(availableVariants.map((v) => v.size)));
  };

  const getAvailableColors = () => {
    let availableVariants = product.variants.filter((v) => v.quantity > 0);
    if (selectedSize) {
      availableVariants = availableVariants.filter(
        (v) => v.size === selectedSize
      );
    }
    if (selectedAudience) {
      availableVariants = availableVariants.filter(
        (v) => v.targetAudience === selectedAudience
      );
    }
    return Array.from(new Set(availableVariants.map((v) => v.color)));
  };

  const getAvailableAudiences = () => {
    let availableVariants = product.variants.filter((v) => v.quantity > 0);
    if (selectedSize) {
      availableVariants = availableVariants.filter(
        (v) => v.size === selectedSize
      );
    }
    if (selectedColor) {
      availableVariants = availableVariants.filter(
        (v) => v.color === selectedColor
      );
    }
    return Array.from(new Set(availableVariants.map((v) => v.targetAudience)));
  };

  // Handle selection changes
  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    // Clear dependent selections if they become invalid
    if (
      selectedColor &&
      !getAvailableColors().includes(selectedColor as Color)
    ) {
      setSelectedColor("");
    }
    if (
      selectedAudience &&
      !getAvailableAudiences().includes(selectedAudience as TargetAudience)
    ) {
      setSelectedAudience("");
    }
  };

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    // Clear dependent selections if they become invalid
    if (selectedSize && !getAvailableSizes().includes(selectedSize as Size)) {
      setSelectedSize("");
    }
    if (
      selectedAudience &&
      !getAvailableAudiences().includes(selectedAudience as TargetAudience)
    ) {
      setSelectedAudience("");
    }
  };

  const handleAudienceChange = (audience: string) => {
    setSelectedAudience(audience);
    // Clear dependent selections if they become invalid
    if (selectedSize && !getAvailableSizes().includes(selectedSize as Size)) {
      setSelectedSize("");
    }
    if (
      selectedColor &&
      !getAvailableColors().includes(selectedColor as Color)
    ) {
      setSelectedColor("");
    }
  };

  // Update variant when all selections are made
  React.useEffect(() => {
    if (!selectedSize || !selectedColor || !selectedAudience) {
      setSelectedVariant(null);
      return;
    }

    const variant =
      product.variants.find(
        (v) =>
          v.size === selectedSize &&
          v.color === selectedColor &&
          v.targetAudience === selectedAudience
      ) || null;

    setSelectedVariant(variant);
  }, [selectedSize, selectedColor, selectedAudience, product.variants]);

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= 1 && newQuantity <= (selectedVariant?.quantity || 1)) {
      setQuantity(newQuantity);
    }
  };

  // Update quantity when variant changes to ensure it doesn't exceed available stock
  React.useEffect(() => {
    if (selectedVariant && quantity > selectedVariant.quantity) {
      setQuantity(selectedVariant.quantity);
    }
  }, [selectedVariant, quantity]);

  const handleAddToCart = () => {
    if (!selectedVariant || !product) {
      toast.error("Please select all variant options");
      return;
    }

    const cartItem = {
      id: `${product.id}-${selectedVariant.id}`,
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      size: selectedVariant.size,
      color: selectedVariant.color,
      audience: selectedVariant.targetAudience,
      price: selectedVariant.price,
      quantity,
      image: product.image,
    };

    addItem(cartItem);
    toast.success(`${product.name} added to cart!`);
  };

  const getLowestPrice = () => {
    const availableVariants = product.variants.filter((v) => v.quantity > 0);
    if (!availableVariants || availableVariants.length === 0) return 0;
    return Math.min(...availableVariants.map((v) => v.price));
  };

  const getHighestPrice = () => {
    const availableVariants = product.variants.filter((v) => v.quantity > 0);
    if (!availableVariants || availableVariants.length === 0) return 0;
    return Math.max(...availableVariants.map((v) => v.price));
  };

  const getPriceRange = () => {
    const lowest = getLowestPrice();
    const highest = getHighestPrice();
    return lowest === highest
      ? formatCurrency(lowest)
      : `${formatCurrency(lowest)} - ${formatCurrency(highest)}`;
  };

  // Check if product has any available variants
  const hasAvailableVariants = product.variants.some((v) => v.quantity > 0);

  // Function to get color value for display
  const getColorValue = (color: string): string => {
    const colorMap: Record<string, string> = {
      RED: "#FF0000",
      BLUE: "#0000FF",
      GREEN: "#008000",
      YELLOW: "#FFFF00",
      BLACK: "#000000",
      WHITE: "#FFFFFF",
      ORANGE: "#FFA500",
      PURPLE: "#800080",
      PINK: "#FFC0CB",
      BROWN: "#A52A2A",
      GREY: "#808080",
      NAVY: "#000080",
      WHEAT: "#F5DEB3",
      DARK_BROWN: "#654321",
      CORE_BLACK: "#000000",
      EARTH: "#8B4513",
      SILVER: "#C0C0C0",
      ROYAL_BLUE: "#4169E1",
      GRAY: "#808080",
    };
    return colorMap[color] || "#CCCCCC";
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 flex flex-col gap-4 items-start">
      <div>
        <Button variant="outline" size="icon" asChild>
          <Link to="/">
            <IconArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-white">
              <img
                src={
                  product.image ||
                  "https://via.placeholder.com/600x600?text=Product+Image"
                }
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            {/* Product Header */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary" className="text-sm">
                  {product.category?.name || "Uncategorized"}
                </Badge>
                <Badge variant="outline" className="text-sm">
                  {product.variants.length} variants
                </Badge>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {product.name}
              </h1>
              <p className="text-lg text-gray-600 mb-4">
                {product.description}
              </p>

              {/* Price */}
              <div className="text-3xl font-bold text-purple-600 mb-4">
                {selectedVariant
                  ? formatCurrency(selectedVariant.price)
                  : getPriceRange()}
              </div>
            </div>

            <Separator />

            {/* Out of Stock Message */}
            {!hasAvailableVariants && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg
                      className="h-5 w-5 text-red-400"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">
                      Out of Stock
                    </h3>
                    <div className="mt-2 text-sm text-red-700">
                      <p>
                        This product is currently out of stock. Please check
                        back later.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Variant Selection and Purchase Options */}
            {hasAvailableVariants ? (
              <>
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Select Options
                  </h3>

                  {/* Size Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Size
                    </label>
                    <Select
                      value={selectedSize}
                      onValueChange={handleSizeChange}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAvailableSizes().map((size) => (
                          <SelectItem key={size} value={size}>
                            {size}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Color Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Color
                    </label>

                    {/* Available Colors Display */}
                    <div className="mb-3">
                      <p className="text-xs text-gray-500 mb-2">
                        Available colors: {getAvailableColors().length}
                        {selectedSize && (
                          <span className="text-gray-400 ml-1">
                            (for {selectedSize})
                          </span>
                        )}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {getAvailableColors().map((color) => (
                          <div
                            key={color}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 cursor-pointer transition-all ${
                              selectedColor === color
                                ? "border-purple-500 bg-purple-50"
                                : "border-gray-200 hover:border-gray-300"
                            }`}
                            onClick={() => handleColorChange(color)}
                          >
                            <div
                              className="w-4 h-4 rounded-full border border-gray-300"
                              style={{
                                backgroundColor: getColorValue(color),
                              }}
                            />
                            <span className="text-sm font-medium">
                              {color.replace("_", " ")}
                            </span>
                          </div>
                        ))}
                      </div>
                      {selectedSize && getAvailableColors().length === 0 && (
                        <p className="text-sm text-gray-500 mt-2">
                          No colors available for {selectedSize}. Please select
                          a different size.
                        </p>
                      )}
                    </div>

                    {/* Dropdown for mobile/alternative selection */}
                    <Select
                      value={selectedColor}
                      onValueChange={handleColorChange}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select color" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAvailableColors().map((color) => (
                          <SelectItem key={color} value={color}>
                            <div className="flex items-center gap-2">
                              <div
                                className="w-4 h-4 rounded-full border border-gray-300"
                                style={{
                                  backgroundColor: getColorValue(color),
                                }}
                              />
                              {color.replace("_", " ")}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Target Audience Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Audience
                    </label>
                    <div className="mb-3">
                      <p className="text-xs text-gray-500 mb-2">
                        Available audiences: {getAvailableAudiences().length}
                        {(selectedSize || selectedColor) && (
                          <span className="text-gray-400 ml-1">
                            (for{" "}
                            {selectedSize && selectedColor
                              ? `${selectedSize}, ${selectedColor.replace(
                                  "_",
                                  " "
                                )}`
                              : selectedSize ||
                                selectedColor?.replace("_", " ")}
                            )
                          </span>
                        )}
                      </p>
                    </div>
                    <Select
                      value={selectedAudience}
                      onValueChange={handleAudienceChange}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select audience" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAvailableAudiences().map((audience) => (
                          <SelectItem key={audience} value={audience}>
                            {audience.charAt(0) +
                              audience.slice(1).toLowerCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {(selectedSize || selectedColor) &&
                      getAvailableAudiences().length === 0 && (
                        <p className="text-sm text-gray-500 mt-2">
                          No audiences available for the selected options.
                          Please try different selections.
                        </p>
                      )}
                  </div>

                  {/* Selected Variant Info */}
                  {selectedVariant && (
                    <Card className="bg-green-50 border-green-200">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-green-800">
                              Selected: {selectedVariant.size} |{" "}
                              {selectedVariant.color.replace("_", " ")} |{" "}
                              {selectedVariant.targetAudience}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-green-800">
                              {formatCurrency(selectedVariant.price)}
                            </p>
                            <p className="text-xs text-green-600">
                              {selectedVariant.guarantee} year guarantee
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>

                <Separator />

                {/* Quantity Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity
                  </label>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                    >
                      <IconMinus className="h-4 w-4" />
                    </Button>
                    <span className="text-lg font-medium w-12 text-center">
                      {quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={
                        !selectedVariant || quantity >= selectedVariant.quantity
                      }
                    >
                      <IconPlus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Button
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white cursor-pointer"
                    size="lg"
                    onClick={handleAddToCart}
                    disabled={!selectedVariant || quantity <= 0}
                  >
                    <IconShoppingCart className="h-5 w-5 mr-2" />
                    Add to Cart
                  </Button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
