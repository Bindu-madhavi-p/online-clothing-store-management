import type { Category, Product } from "@prisma/client";

import { IconEdit, IconPlus } from "@tabler/icons-react";

import * as React from "react";
import { data } from "react-router";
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
import { AddCategoryModal } from "~/routes/resources/add-category";
import { EditCategoryModal } from "~/routes/resources/edit-category";

type CategoryWithProducts = Category & {
  products: Product[];
};

export const loader = async () => {
  const categories = await getCategories();
  return data({ categories: categories as CategoryWithProducts[] });
};

export default function AdminCategories({
  loaderData,
}: {
  loaderData: { categories: CategoryWithProducts[] };
}) {
  const { categories } = loaderData;
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false);

  const [selectedCategory, setSelectedCategory] =
    React.useState<CategoryWithProducts | null>(null);

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold text-gray-900">
              Categories Management
            </h1>
            <p className="text-gray-600">
              Manage product categories, add new categories, and organize your
              inventory.
            </p>
          </div>
          <Button
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 cursor-pointer"
            onClick={() => setIsAddModalOpen(true)}
          >
            <IconPlus className="w-4 h-4 mr-2" />
            Add Category
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Categories</CardTitle>
            <CardDescription>
              View and manage all product categories
            </CardDescription>
          </CardHeader>
          <CardContent>
            {categories.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <IconPlus className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No categories found
                </h3>
                <p className="text-gray-500 mb-4">
                  Get started by adding your first category.
                </p>
                <Button
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 cursor-pointer"
                >
                  <IconPlus className="w-4 h-4 mr-2" />
                  Add Category
                </Button>
              </div>
            ) : (
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category Name</TableHead>
                      <TableHead>Products Count</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{category.name}</Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-gray-600">
                            {category.products.length}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedCategory(category);
                                setIsEditModalOpen(true);
                              }}
                              className="cursor-pointer"
                            >
                              <IconEdit className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AddCategoryModal
        onClose={() => setIsAddModalOpen(false)}
        open={isAddModalOpen}
      />

      {selectedCategory && (
        <EditCategoryModal
          category={selectedCategory}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedCategory(null);
          }}
          open={isEditModalOpen}
        />
      )}
    </>
  );
}
