import type { Category, Product, ProductVariant } from "@prisma/client";
import { IconEdit, IconEye } from "@tabler/icons-react";
import * as React from "react";
import { Link } from "react-router";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { EditProductModal } from "~/routes/resources/edit-product";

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

interface AdminProductCardProps {
  product: ProductWithStats;
  categories: Category[];
}

const getStatusBadge = (totalStock: number) => {
  if (totalStock === 0) {
    return (
      <Badge className="bg-red-100 text-red-800 hover:bg-red-100 text-xs">
        Out of Stock
      </Badge>
    );
  } else if (totalStock < 10) {
    return (
      <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 text-xs">
        Low Stock
      </Badge>
    );
  } else {
    return (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-100 text-xs">
        Active
      </Badge>
    );
  }
};

export function AdminProductCard({
  product,
  categories,
}: AdminProductCardProps) {
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);

  return (
    <Card className="h-[500px] overflow-hidden hover:shadow-lg transition-shadow duration-200">
      {/* Product Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = "https://placehold.co/400x200?text=No+Image";
          }}
        />

        {/* Action Buttons Overlay */}
        <div className="absolute top-2 right-2 flex space-x-1">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="h-8 w-8 p-0 bg-white/90 hover:bg-white shadow-sm"
          >
            <Link to={`/admin/products/${product.id}`}>
              <IconEye className="w-4 h-4" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 bg-white/90 hover:bg-white shadow-sm cursor-pointer"
            onClick={() => setIsEditModalOpen(true)}
          >
            <IconEdit className="w-4 h-4" />
          </Button>
        </div>

        {/* Status Badge */}
        <div className="absolute bottom-2 left-2">
          {getStatusBadge(product.totalStock)}
        </div>
      </div>

      {/* Product Info */}
      <CardContent className="p-4 h-[252px] flex flex-col">
        {/* Product Name and Category */}
        <div className="mb-2">
          <h3 className="font-semibold text-gray-900 text-base leading-tight mb-1">
            {product.name}
          </h3>
          <p className="text-sm text-gray-500">
            {product.category?.name || "Uncategorized"}
          </p>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 leading-relaxed mb-3 flex-1">
          {product.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          <Badge variant="outline" className="text-xs">
            {product.type}
          </Badge>
          <Badge variant="secondary" className="text-xs">
            {product.totalVariants} variants
          </Badge>
        </div>

        {/* Stock Info */}
        <div className="flex items-center justify-between text-sm mb-3">
          <span className="text-gray-600">
            Stock: <span className="font-medium">{product.totalStock}</span>
          </span>
        </div>

        {/* Price and Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex items-baseline space-x-1">
            <span className="text-lg font-bold text-gray-900">
              {product.priceRange}
            </span>
            {product.priceRange.includes("-") && (
              <span className="text-xs text-gray-500">from</span>
            )}
          </div>
        </div>
      </CardContent>

      <EditProductModal
        categories={categories}
        product={product}
        onClose={() => setIsEditModalOpen(false)}
        open={isEditModalOpen}
      />
    </Card>
  );
}
