import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Textarea } from "~/components/ui/textarea";

import { useFetcherCallback } from "~/utils/hooks/use-fetcher-callback";

import type { Category } from "@prisma/client";

import { redirect } from "react-router";
import type { ActionData } from "~/lib/add-product.server";
import { ClothType } from "~/utils/prisma-enums";
export { action } from "~/lib/add-product.server";

const ADD_PRODUCT_ROUTE = "/add-product";

interface AddProductModalProps {
  categories: Category[];
  onClose: () => void;
  open: boolean;
}

export function AddProductModal({
  categories,
  open,
  onClose,
}: AddProductModalProps) {
  const fetcher = useFetcherCallback<ActionData>({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || "Product added successfully!");
        redirect(`/admin/products`);
        onClose();
      }
    },
    onError: (error) => {
      toast.error("Failed to add product", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });
  const isSubmitting = fetcher.state !== "idle";

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="min-w-2xl border border-pink-100 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-pink-600">
            Add Product
          </DialogTitle>
        </DialogHeader>

        <fetcher.Form
          action={ADD_PRODUCT_ROUTE}
          className="space-y-4"
          method="POST"
        >
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="Enter product name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Enter product description"
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Image URL</Label>
              <Input
                id="image"
                name="image"
                placeholder="Enter image URL"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Material Type</Label>
              <Select name="type">
                <SelectTrigger>
                  <SelectValue placeholder="Select material type" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(ClothType).map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0) + type.slice(1).toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoryId">Category</Label>
              <Select name="categoryId">
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="border-pink-200 text-gray-700 hover:bg-pink-50 hover:text-pink-700"
            >
              Cancel
            </Button>
            <Button
              disabled={isSubmitting}
              type="submit"
              className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white"
            >
              {isSubmitting ? "Adding..." : "Add Product"}
            </Button>
          </div>
        </fetcher.Form>
      </DialogContent>
    </Dialog>
  );
}
