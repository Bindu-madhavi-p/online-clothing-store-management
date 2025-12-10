import type { Category, Product, ProductVariant } from "@prisma/client";
import {
  IconArrowLeft,
  IconEdit,
  IconPackage,
  IconPlus,
  IconTag,
  IconUsers,
} from "@tabler/icons-react";
import * as React from "react";
import { Link, data, redirect } from "react-router";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { getCategories } from "~/lib/category.server";
import { getProductById } from "~/lib/product.server";
import { AddProductVariantModal } from "~/routes/resources/add-product-variant";
import { EditProductModal } from "~/routes/resources/edit-product";
import { EditProductVariantModal } from "~/routes/resources/edit-product-variant";
import { EditStockModal } from "~/routes/resources/edit-stock";

export const loader = async ({ params }: { params: { id: string } }) => {
  const [product, categories] = await Promise.all([
    getProductById(params.id),
    getCategories(),
  ]);
  if (!product) {
    return redirect("/admin/products");
  }

  return data({ product, categories });
};

type ProductWithVariants = Product & {
  variants: ProductVariant[];
  category: Category | null;
};

const getStatusBadge = (totalStock: number) => {
  if (totalStock === 0) {
    return (
      <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
        Out of Stock
      </Badge>
    );
  } else if (totalStock < 10) {
    return (
      <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
        Low Stock
      </Badge>
    );
  } else {
    return (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
        Active
      </Badge>
    );
  }
};

const getTargetAudienceIcon = (audience: string) => {
  switch (audience) {
    case "MEN":
      return <IconUsers className="w-4 h-4" />;
    case "WOMEN":
      return <IconUsers className="w-4 h-4" />;
    case "KIDS":
      return <IconUsers className="w-4 h-4" />;
    case "UNISEX":
      return <IconUsers className="w-4 h-4" />;
    default:
      return <IconUsers className="w-4 h-4" />;
  }
};

export default function ProductDetail({
  loaderData,
}: {
  loaderData: { product: ProductWithVariants; categories: Category[] };
}) {
  const { product, categories } = loaderData;
  const totalStock = product.variants.reduce(
    (sum, variant) => sum + variant.quantity,
    0
  );
  const totalVariants = product.variants.length;
  const prices = product.variants.map((v) => v.price);
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
  const priceRange =
    minPrice === maxPrice ? `$${minPrice}` : `$${minPrice} - $${maxPrice}`;

  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);

  const [selectedProductVariant, setSelectedProductVariant] =
    React.useState<ProductVariant | null>(null);

  const [isEditProductVariantModalOpen, setIsEditProductVariantModalOpen] =
    React.useState(false);

  const [isAddProductVariantModalOpen, setIsAddProductVariantModalOpen] =
    React.useState(false);

  const [isEditStockModalOpen, setIsEditStockModalOpen] = React.useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col items-start space-x-4">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/admin/products">
              <IconArrowLeft className="w-4 h-4 mr-2" />
              Back to Products
            </Link>
          </Button>
          <div className="mt-2">
            <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => setIsEditModalOpen(true)}>
            <IconEdit className="w-4 h-4 mr-2" />
            Edit Product
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsEditStockModalOpen(true)}
            className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
          >
            <IconPackage className="w-4 h-4 mr-2" />
            Edit Stock
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Product Images */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <IconPackage className="w-5 h-5" />
                <span>Product Image</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "https://placehold.co/400x400?text=No+Image";
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Product Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <IconTag className="w-5 h-5" />
                <span>Basic Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 mr-2">
                      Name
                    </label>
                    <p className="text-gray-900 font-medium">{product.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 mr-2">
                      Category
                    </label>
                    <Badge variant="outline">
                      {product.category?.name || "Uncategorized"}
                    </Badge>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 mr-2">
                      Material Type
                    </label>
                    <Badge variant="secondary">{product.type}</Badge>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 mr-2">
                      Status
                    </label>
                    <div>{getStatusBadge(totalStock)}</div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 mr-2">
                      Price Range
                    </label>
                    <p className="text-2xl font-bold text-gray-900">
                      {priceRange}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 mr-2">
                      Total Stock
                    </label>
                    <div className="flex items-center gap-2">
                      <p className="text-gray-900 font-medium">
                        {totalStock} pairs
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsEditStockModalOpen(true)}
                        className="h-6 px-2 text-green-600 hover:bg-green-50 hover:text-green-700"
                        title="Edit stock quantities"
                      >
                        <IconEdit className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 mr-2">
                      Total Variants
                    </label>
                    <p className="text-gray-900 font-medium">
                      {totalVariants} variants
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Description
                </label>
                <p className="text-gray-900 mt-1 leading-relaxed">
                  {product.description}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Product Variants */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 justify-between">
                <div className="flex items-center space-x-2">
                  <IconPackage className="w-5 h-5" />
                  <span>Product Variants</span>
                </div>
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsAddProductVariantModalOpen(true);
                    }}
                    className="cursor-pointer"
                  >
                    <IconPlus className="w-4 h-4 mr-2" />
                    Add Variant
                  </Button>
                </div>
              </CardTitle>
              <CardDescription>
                Manage different sizes, colors, and stock levels for this
                product
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border overflow-hidden">
                {product.variants.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40">
                    <p className="text-gray-500 mb-2">No variants found.</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsAddProductVariantModalOpen(true);
                      }}
                      className="cursor-pointer"
                    >
                      <IconPlus className="w-4 h-4 mr-2" />
                      Add Variant
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Size</TableHead>
                        <TableHead>Color</TableHead>
                        <TableHead>Target Audience</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Stock</TableHead>
                        <TableHead>Guarantee</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {product.variants.map((variant) => (
                        <TableRow key={variant.id}>
                          <TableCell>
                            <Badge variant="outline">{variant.size}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <div
                                className="w-4 h-4 rounded-full bg-gray-200 border"
                                style={{ backgroundColor: variant.color }}
                              ></div>
                              <span>{variant.color}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              {getTargetAudienceIcon(variant.targetAudience)}
                              <span>{variant.targetAudience}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            ${variant.price}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-between">
                              <span
                                className={
                                  variant.quantity < 10
                                    ? "text-red-600 font-medium"
                                    : ""
                                }
                              >
                                {variant.quantity}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 text-gray-400 hover:text-green-600"
                                onClick={() => {
                                  setIsEditStockModalOpen(true);
                                }}
                                title="Edit stock"
                              >
                                <IconEdit className="w-3 h-3" />
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell>{variant.guarantee} months</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="cursor-pointer"
                                onClick={() => {
                                  setSelectedProductVariant(variant);
                                  setIsEditProductVariantModalOpen(true);
                                }}
                              >
                                <IconEdit className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <EditProductModal
        product={product}
        categories={categories}
        onClose={() => setIsEditModalOpen(false)}
        open={isEditModalOpen}
      />

      {selectedProductVariant && (
        <EditProductVariantModal
          productVariant={selectedProductVariant}
          onClose={() => setIsEditProductVariantModalOpen(false)}
          open={isEditProductVariantModalOpen}
        />
      )}

      <AddProductVariantModal
        productId={product.id}
        onClose={() => setIsAddProductVariantModalOpen(false)}
        open={isAddProductVariantModalOpen}
      />

      <EditStockModal
        productVariants={product.variants}
        productId={product.id}
        onClose={() => setIsEditStockModalOpen(false)}
        open={isEditStockModalOpen}
      />
    </div>
  );
}
