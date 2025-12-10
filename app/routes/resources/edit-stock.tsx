import { toast } from "sonner";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

import { useFetcherCallback } from "~/utils/hooks/use-fetcher-callback";

import type { ProductVariant } from "@prisma/client";

import { redirect } from "react-router";
import type { ActionData } from "~/lib/edit-stock.server.ts";
export { action } from "~/lib/edit-stock.server";

const EDIT_STOCK_ROUTE = "/edit-stock";

interface EditStockModalProps {
  productVariants: ProductVariant[];
  productId: string;
  onClose: () => void;
  open: boolean;
}

export function EditStockModal({
  productVariants,
  productId,
  open,
  onClose,
}: EditStockModalProps) {
  const fetcher = useFetcherCallback<ActionData>({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || "Stock updated successfully!");
        redirect(`/admin/products/${productId}`);
        onClose();
      }
    },
    onError: (error) => {
      toast.error("Failed to update stock", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });
  const isSubmitting = fetcher.state !== "idle";

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="min-w-4xl border border-pink-100 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-pink-600">
            Edit Stock Quantities
          </DialogTitle>
        </DialogHeader>

        <fetcher.Form
          action={EDIT_STOCK_ROUTE}
          className="space-y-4"
          method="POST"
        >
          <input defaultValue={productId} hidden name="productId" />

          <div className="space-y-4">
            <div className="rounded-lg border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Size</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead>Target Audience</TableHead>
                    <TableHead>Current Stock</TableHead>
                    <TableHead>New Stock</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productVariants.map((variant) => (
                    <TableRow key={variant.id}>
                      <TableCell>
                        <Badge variant="outline">{variant.size}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div
                            className="w-4 h-4 rounded-full border border-gray-300"
                            style={{
                              backgroundColor: getColorValue(variant.color),
                            }}
                          />
                          <span>{variant.color.replace("_", " ")}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span>{variant.targetAudience}</span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={
                            variant.quantity < 10
                              ? "text-red-600 font-medium"
                              : ""
                          }
                        >
                          {variant.quantity}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Input
                          name={`quantity_${variant.id}`}
                          type="number"
                          min="0"
                          defaultValue={variant.quantity}
                          placeholder="Enter new quantity"
                          className="w-20"
                          required
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
              {isSubmitting ? "Updating..." : "Update Stock"}
            </Button>
          </div>
        </fetcher.Form>
      </DialogContent>
    </Dialog>
  );
}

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
