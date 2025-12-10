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

import { useFetcherCallback } from "~/utils/hooks/use-fetcher-callback";

import type { ActionData } from "~/lib/add-product-variant.server";
import { Size, Color, TargetAudience } from "~/utils/prisma-enums";
import { redirect } from "react-router";
export { action } from "~/lib/add-product-variant.server";

const ADD_PRODUCT_VARIANT_ROUTE = "/add-product-variant";

interface AddProductVariantModalProps {
  productId: string;
  onClose: () => void;
  open: boolean;
}

export function AddProductVariantModal({
  productId,
  open,
  onClose,
}: AddProductVariantModalProps) {
  const fetcher = useFetcherCallback<ActionData>({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || "Product variant added successfully!");
        redirect(`/admin/products/${productId}`);
        onClose();
      }
    },
    onError: (error) => {
      toast.error("Failed to add product variant", {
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
            Add Product Variant
          </DialogTitle>
        </DialogHeader>

        <fetcher.Form
          action={ADD_PRODUCT_VARIANT_ROUTE}
          className="space-y-4"
          method="POST"
        >
          <input defaultValue={productId} hidden name="productId" />

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 w-full">
                <Label htmlFor="size">Size</Label>
                <Select name="size">
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(Size).map((size) => (
                      <SelectItem key={size} value={size}>
                        {size.charAt(0) + size.slice(1).toLowerCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 w-full">
                <Label htmlFor="color">Color</Label>
                <Select name="color">
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select color" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(Color).map((color) => (
                      <SelectItem key={color} value={color}>
                        <div
                          className="w-4 h-4 rounded-full bg-gray-200 border"
                          style={{ backgroundColor: color }}
                        ></div>
                        <span className="ml-2">
                          {color.charAt(0) + color.slice(1).toLowerCase()}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price ($)</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Enter price"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="0"
                  placeholder="Enter quantity"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="guarantee">Guarantee (months)</Label>
                <Input
                  id="guarantee"
                  name="guarantee"
                  type="number"
                  min="1"
                  placeholder="Enter guarantee period"
                  required
                />
              </div>

              <div className="space-y-2 w-full">
                <Label htmlFor="targetAudience">Target Audience</Label>
                <Select name="targetAudience">
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select target audience" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(TargetAudience).map((audience) => (
                      <SelectItem key={audience} value={audience}>
                        {audience.charAt(0) + audience.slice(1).toLowerCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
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
              {isSubmitting ? "Adding..." : "Add Variant"}
            </Button>
          </div>
        </fetcher.Form>
      </DialogContent>
    </Dialog>
  );
}
