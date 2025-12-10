import type { Route } from ".react-router/types/app/routes/admin/products/+types/index";
import type { Category, Product, ProductVariant } from "@prisma/client";
import { IconEye, IconPlus } from "@tabler/icons-react";
import * as React from "react";
import { data } from "react-router";
import { AdminProductCard } from "~/components/admin-product-card";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { getCategories } from "~/lib/category.server";
import { getProducts } from "~/lib/product.server";
import { AddProductModal } from "~/routes/resources/add-product";
import { useDebounce } from "~/utils/hooks/use-debounce";

export const loader = async () => {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return data({ products, categories });
};

type ProductWithVariants = Product & {
  variants: ProductVariant[];
  category: Category | null;
};

type ProductWithStats = ProductWithVariants & {
  totalStock: number;
  totalVariants: number;
  priceRange: string;
  lowestPrice: number;
};

export default function AdminProducts({ loaderData }: Route.ComponentProps) {
  const { products, categories } = loaderData || {
    products: [],
    categories: [],
  };
  const [searchTerm, setSearchTerm] = React.useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Calculate total stock for each product
  const productsWithStats: ProductWithStats[] = (
    products as ProductWithVariants[]
  ).map((product: ProductWithVariants) => {
    const totalStock = product.variants.reduce(
      (sum: number, variant: ProductVariant) => sum + variant.quantity,
      0
    );
    const totalVariants = product.variants.length;
    const prices = product.variants.map((v: ProductVariant) => v.price);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;

    return {
      ...product,
      totalStock,
      totalVariants,
      priceRange:
        minPrice === maxPrice ? `$${minPrice}` : `$${minPrice} - $${maxPrice}`,
      lowestPrice: minPrice,
    };
  });

  // Filter products based on search term
  const filteredProducts = React.useMemo(() => {
    if (!debouncedSearchTerm.trim()) {
      return productsWithStats;
    }

    const searchLower = debouncedSearchTerm.toLowerCase();
    return productsWithStats.filter(
      (product) =>
        product.name.toLowerCase().includes(searchLower) ||
        product.description.toLowerCase().includes(searchLower) ||
        product.category?.name.toLowerCase().includes(searchLower) ||
        product.type.toLowerCase().includes(searchLower) ||
        product.id.toLowerCase().includes(searchLower)
    );
  }, [productsWithStats, debouncedSearchTerm]);

  const activeProducts = filteredProducts.filter(
    (p: ProductWithStats) => p.totalStock > 10
  ).length;
  const lowStockProducts = filteredProducts.filter(
    (p: ProductWithStats) => p.totalStock > 0 && p.totalStock < 10
  ).length;
  const outOfStockProducts = filteredProducts.filter(
    (p: ProductWithStats) => p.totalStock === 0
  ).length;

  const [isAddProductModalOpen, setIsAddProductModalOpen] =
    React.useState(false);

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-gray-900">
              Products Management
            </h1>
            <p className="text-gray-600">
              Manage your product inventory, add new products, and update
              existing ones.
            </p>
          </div>
          <Button
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 cursor-pointer"
            onClick={() => setIsAddProductModalOpen(true)}
          >
            <IconPlus className="w-4 h-4 mr-2" />
            Add Product
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <IconEye className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Total Products
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {products.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <IconEye className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Active Products
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {activeProducts}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <IconEye className="w-4 h-4 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Low Stock</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {lowStockProducts}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                  <IconEye className="w-4 h-4 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Out of Stock
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {outOfStockProducts}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardHeader>
            <CardTitle>Products</CardTitle>
            <CardDescription>
              View and manage all products in your inventory
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <div className="relative max-w-sm">
                <IconEye className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product: ProductWithStats) => (
                <AdminProductCard
                  key={product.id}
                  product={product}
                  categories={categories}
                />
              ))}
            </div>

            {/* Empty State */}
            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <IconEye className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm ? "No products found" : "No products found"}
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm
                    ? "Try adjusting your search terms."
                    : "Get started by adding your first product."}
                </p>
                {!searchTerm && (
                  <Button
                    onClick={() => setIsAddProductModalOpen(true)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    <IconPlus className="w-4 h-4 mr-2" />
                    Add Product
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AddProductModal
        categories={categories}
        onClose={() => setIsAddProductModalOpen(false)}
        open={isAddProductModalOpen}
      />
    </>
  );
}
