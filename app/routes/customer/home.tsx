import { IconEye } from "@tabler/icons-react";
import { useState } from "react";
import { Link } from "react-router";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { getProducts } from "~/lib/product.server";
import { formatCurrency } from "~/utils/hooks/format-currency";

interface Product {
  id: string;
  name: string;
  description: string;
  image?: string;
  category?: {
    name: string;
  };
  variants: Array<{
    id: string;
    size: string;
    color: string;
    targetAudience: string;
    price: number;
    quantity: number;
    guarantee: number;
  }>;
}

export const loader = async () => {
  const products = await getProducts();
  return { products };
};

export default function CustomerHome({
  loaderData,
}: {
  loaderData?: { products: Product[] };
}) {
  const { products } = loaderData || { products: [] };
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("featured");

  // Get unique categories
  const categories = [
    "all",
    ...Array.from(
      new Set(
        products
          .map((p) => p.category?.name)
          .filter((name): name is string => Boolean(name))
      )
    ),
  ];

  // Filter and sort products
  const filteredProducts = products
    .filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" ||
        product.category?.name === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return (
            // biome-ignore lint/suspicious/noExplicitAny: <explanation>
            Math.min(...a.variants.map((v: any) => v.price)) -
            // biome-ignore lint/suspicious/noExplicitAny: <explanation>
            Math.min(...b.variants.map((v: any) => v.price))
          );
        case "price-high":
          return (
            // biome-ignore lint/suspicious/noExplicitAny: <explanation>
            Math.max(...b.variants.map((v: any) => v.price)) -
            // biome-ignore lint/suspicious/noExplicitAny: <explanation>
            Math.max(...a.variants.map((v: any) => v.price))
          );
        case "name":
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  const getLowestPrice = (variants: any[]) => {
    if (!variants || variants.length === 0) return 0;
    return Math.min(...variants.map((v) => v.price));
  };

  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  const getHighestPrice = (variants: any[]) => {
    if (!variants || variants.length === 0) return 0;
    return Math.max(...variants.map((v) => v.price));
  };

  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  const getPriceRange = (variants: any[]) => {
    const lowest = getLowestPrice(variants);
    const highest = getHighestPrice(variants);
    return lowest === highest
      ? formatCurrency(lowest)
      : `${formatCurrency(lowest)} - ${formatCurrency(highest)}`;
  };

  return (
    <div className="space-y-6">
      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-end w-full">
        <div className="flex gap-4 w-full sm:w-auto justify-end">
          <div className="relative flex-1 sm:flex-none w-full">
            <IconEye className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="w-full">
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent className="w-full">
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="w-full">
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="name">Name: A to Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredProducts.map((product) => (
          <Card
            key={product.id}
            className="group hover:shadow-lg transition-all duration-300"
          >
            <CardHeader className="p-0">
              <div className="relative overflow-hidden rounded-t-lg">
                <img
                  src={
                    product.image ||
                    "https://via.placeholder.com/300x400?text=Product+Image"
                  }
                  alt={product.name || "Product"}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2 left-2">
                  <Badge
                    variant="secondary"
                    className="bg-white/90 text-gray-800"
                  >
                    {product.category?.name || "Uncategorized"}
                  </Badge>
                </div>

                <div className="absolute bottom-2 right-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 bg-white/90 hover:bg-white text-gray-600 hover:text-purple-600"
                    asChild
                  >
                    <Link to={`/${product.id}`}>
                      <IconEye className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <CardTitle className="text-lg font-semibold mb-2 line-clamp-2">
                {product.name}
              </CardTitle>
              <CardDescription className="text-sm text-gray-600 mb-3 line-clamp-2">
                {product.description}
              </CardDescription>

              <div className="flex items-center justify-between mb-4">
                <div className="text-lg font-bold text-purple-600">
                  {getPriceRange(product.variants)}
                </div>
                <Badge variant="outline" className="text-xs">
                  {product.variants?.length || 0} variants
                </Badge>
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  asChild
                >
                  <Link to={`/${product.id}`}>
                    <IconEye className="h-4 w-4 mr-2" />
                    View Product
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <IconEye className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No products found
          </h3>
          <p className="text-gray-500 mb-4">
            Try adjusting your search terms or filters.
          </p>
          <Button
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("all");
            }}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
