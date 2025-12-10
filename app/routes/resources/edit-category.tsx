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

import { useFetcherCallback } from "~/utils/hooks/use-fetcher-callback";

import type { Category } from "@prisma/client";

import { redirect } from "react-router";

import type { ActionData } from "~/lib/edit-category.server";
export { action } from "~/lib/edit-category.server";

const EDIT_CATEGORY_ROUTE = "/edit-category";

interface EditCategoryModalProps {
  category: Category;
  onClose: () => void;
  open: boolean;
}

export function EditCategoryModal({
  category,
  open,
  onClose,
}: EditCategoryModalProps) {
  const fetcher = useFetcherCallback<ActionData>({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message || "Category updated successfully!");
        redirect(`/admin/categories`);
        onClose();
      }
    },
    onError: (error) => {
      toast.error("Failed to update category", {
        description: error.message || "An unexpected error occurred",
      });
    },
  });
  const isSubmitting = fetcher.state !== "idle";

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="min-w-md border border-pink-100">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-pink-600">
            Edit Category
          </DialogTitle>
        </DialogHeader>

        <fetcher.Form
          action={EDIT_CATEGORY_ROUTE}
          className="space-y-4"
          method="POST"
        >
          <input defaultValue={category.id} hidden name="id" />

          <div className="space-y-2">
            <Label htmlFor="name">Category Name</Label>
            <Input
              id="name"
              name="name"
              defaultValue={category.name}
              placeholder="Enter category name"
              required
            />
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
              {isSubmitting ? "Updating..." : "Update Category"}
            </Button>
          </div>
        </fetcher.Form>
      </DialogContent>
    </Dialog>
  );
}
