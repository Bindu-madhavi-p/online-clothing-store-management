import type { DeliveryBoy } from "@prisma/client";
import {
  IconEyeClosed,
  IconEyeFilled,
  IconIdBadge2,
  IconLock,
  IconPhone,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import { useState } from "react";
import { redirect } from "react-router";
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
import { Switch } from "~/components/ui/switch";
import type { ActionData } from "~/lib/edit-deliveryboy.server";
import { useFetcherCallback } from "~/utils/hooks/use-fetcher-callback";
export { action } from "~/lib/edit-deliveryboy.server";

const EDIT_DELIVERY_BOY_ROUTE = "/edit-deliveryboy";

interface EditDeliveryBoyModalProps {
  deliveryBoy: DeliveryBoy;
  open: boolean;
  onClose: () => void;
}

export function EditDeliveryBoyModal({
  open,
  onClose,
  deliveryBoy,
}: EditDeliveryBoyModalProps) {
  const fetcher = useFetcherCallback<ActionData>({
    onSuccess: (data) => {
      if (data.success) {
        toast.success("Delivery boy edited successfully!");
        redirect(`/admin/delivery-boys`);
        onClose();
      }
    },
    onError: (_error) => {
      toast.error("Failed to edit delivery boy", {
        description: "An unexpected error occurred",
      });
    },
  });

  const [dob, setDob] = useState(
    new Date(deliveryBoy.dob).toISOString().split("T")[0]
  );
  const [ssn, setSsn] = useState(deliveryBoy.ssn);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updatePassword, setUpdatePassword] = useState(false);
  const isSubmitting = fetcher.state !== "idle";

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="min-w-md border border-pink-100 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-pink-600">
            Edit Delivery Boy
          </DialogTitle>
        </DialogHeader>

        <fetcher.Form
          action={EDIT_DELIVERY_BOY_ROUTE}
          className="space-y-6"
          method="POST"
        >
          <input type="hidden" name="id" value={deliveryBoy.id} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="firstName"
                className="text-sm font-medium text-gray-700"
              >
                First name
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-3 flex items-center">
                  <IconIdBadge2 className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  defaultValue={deliveryBoy.firstName}
                  className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                    fetcher.data?.fieldErrors?.firstName ? "border-red-500" : ""
                  }`}
                />
              </div>
              {fetcher.data?.fieldErrors?.firstName && (
                <p className="text-xs text-red-600 mt-1">
                  {fetcher.data.fieldErrors.firstName}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="lastName"
                className="text-sm font-medium text-gray-700"
              >
                Last name
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-3 flex items-center">
                  <IconIdBadge2 className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  defaultValue={deliveryBoy.lastName}
                  className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                    fetcher.data?.fieldErrors?.lastName ? "border-red-500" : ""
                  }`}
                />
              </div>
              {fetcher.data?.fieldErrors?.lastName && (
                <p className="text-xs text-red-600 mt-1">
                  {fetcher.data.fieldErrors.lastName}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-sm font-medium text-gray-700"
            >
              Email address
            </Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center">
                <IconUser className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                defaultValue={deliveryBoy.email}
                className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                  fetcher.data?.fieldErrors?.email ? "border-red-500" : ""
                }`}
              />
            </div>
            {fetcher.data?.fieldErrors?.email && (
              <p className="text-xs text-red-600 mt-1">
                {fetcher.data.fieldErrors.email}
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="updatePassword"
                checked={updatePassword}
                onCheckedChange={setUpdatePassword}
              />
              <Label
                htmlFor="updatePassword"
                className="text-sm font-medium text-gray-700"
              >
                Update Password
              </Label>
            </div>

            {updatePassword && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="password"
                    className="text-sm font-medium text-gray-700"
                  >
                    New Password
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-3 flex items-center">
                      <IconLock className="h-5 w-5 text-gray-400" />
                    </div>
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required={updatePassword}
                      className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                        fetcher.data?.fieldErrors?.password
                          ? "border-red-500"
                          : ""
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-3 flex items-center"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? (
                        <IconEyeFilled className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                      ) : (
                        <IconEyeClosed className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                      )}
                    </button>
                  </div>
                  {fetcher.data?.fieldErrors?.password && (
                    <p className="text-xs text-red-600 mt-1">
                      {fetcher.data.fieldErrors.password}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="confirmPassword"
                    className="text-sm font-medium text-gray-700"
                  >
                    Confirm New Password
                  </Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-3 flex items-center">
                      <IconLock className="h-5 w-5 text-gray-400" />
                    </div>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required={updatePassword}
                      className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                        fetcher.data?.fieldErrors?.confirmPassword
                          ? "border-red-500"
                          : ""
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute inset-y-0 right-3 flex items-center"
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                    >
                      {showConfirmPassword ? (
                        <IconEyeFilled className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                      ) : (
                        <IconEyeClosed className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                      )}
                    </button>
                  </div>
                  {fetcher.data?.fieldErrors?.confirmPassword && (
                    <p className="text-xs text-red-600 mt-1">
                      {fetcher.data.fieldErrors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="phoneNumber"
                className="text-sm font-medium text-gray-700"
              >
                Phone number
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-3 flex items-center">
                  <IconPhone className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  maxLength={10}
                  defaultValue={deliveryBoy.phoneNo}
                  className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                    fetcher.data?.fieldErrors?.phoneNumber
                      ? "border-red-500"
                      : ""
                  }`}
                />
              </div>
              {fetcher.data?.fieldErrors?.phoneNumber && (
                <p className="text-xs text-red-600 mt-1">
                  {fetcher.data.fieldErrors.phoneNumber}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ssn" className="text-sm font-medium text-gray-700">
              SSN (Required)
            </Label>
            <div className="relative">
              <div className="absolute inset-y-0 left-3 flex items-center">
                <IconIdBadge2 className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                id="ssn"
                name="ssn"
                type="text"
                value={ssn}
                maxLength={9}
                defaultValue={deliveryBoy.ssn}
                onChange={(e) => setSsn(e.target.value)}
                className={`pl-10 h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl ${
                  fetcher.data?.fieldErrors?.ssn ? "border-red-500" : ""
                }`}
              />
            </div>
            {fetcher.data?.fieldErrors?.ssn && (
              <p className="text-xs text-red-600 mt-1">
                {fetcher.data.fieldErrors.ssn}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Address</Label>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="street" className="text-xs text-gray-500">
                  Street
                </Label>
                <Input
                  id="street"
                  name="street"
                  type="text"
                  defaultValue={deliveryBoy.street}
                  className={`h-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-md ${
                    fetcher.data?.fieldErrors?.street ? "border-red-500" : ""
                  }`}
                />
                {fetcher.data?.fieldErrors?.street && (
                  <p className="text-xs text-red-600 mt-1">
                    {fetcher.data.fieldErrors.street}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="city" className="text-xs text-gray-500">
                  City
                </Label>
                <Input
                  id="city"
                  name="city"
                  type="text"
                  defaultValue={deliveryBoy.city}
                  className={`h-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-md ${
                    fetcher.data?.fieldErrors?.city ? "border-red-500" : ""
                  }`}
                />
                {fetcher.data?.fieldErrors?.city && (
                  <p className="text-xs text-red-600 mt-1">
                    {fetcher.data.fieldErrors.city}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="state" className="text-xs text-gray-500">
                  State
                </Label>
                <Input
                  id="state"
                  name="state"
                  type="text"
                  defaultValue={deliveryBoy.state}
                  className={`h-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-md ${
                    fetcher.data?.fieldErrors?.state ? "border-red-500" : ""
                  }`}
                />
                {fetcher.data?.fieldErrors?.state && (
                  <p className="text-xs text-red-600 mt-1">
                    {fetcher.data.fieldErrors.state}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="zipcode" className="text-xs text-gray-500">
                  Zipcode
                </Label>
                <Input
                  id="zipcode"
                  name="zipcode"
                  type="text"
                  maxLength={5}
                  defaultValue={deliveryBoy.zipcode}
                  className={`h-10 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-md ${
                    fetcher.data?.fieldErrors?.zipcode ? "border-red-500" : ""
                  }`}
                />
                {fetcher.data?.fieldErrors?.zipcode && (
                  <p className="text-xs text-red-600 mt-1">
                    {fetcher.data.fieldErrors.zipcode}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dob" className="text-sm font-medium text-gray-700">
              Date of birth
            </Label>
            <div className="relative">
              <Input
                id="dob"
                name="dob"
                type="date"
                defaultValue={dob}
                onChange={(e) => setDob(e.target.value)}
                className={`w-full h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 rounded-xl [color-scheme:light] text-gray-900 [&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-calendar-picker-indicator]:text-gray-600 ${
                  fetcher.data?.fieldErrors?.dob ? "border-red-500" : ""
                }`}
              />
            </div>
            {fetcher.data?.fieldErrors?.dob && (
              <p className="text-xs text-red-600 mt-1">
                {fetcher.data.fieldErrors.dob}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="border-pink-200 text-gray-700 hover:bg-pink-50 hover:text-pink-700"
            >
              <IconX className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              disabled={isSubmitting}
              type="submit"
              className="bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white"
            >
              {isSubmitting ? "Editing..." : "Edit Delivery Boy"}
            </Button>
          </div>
        </fetcher.Form>
      </DialogContent>
    </Dialog>
  );
}
