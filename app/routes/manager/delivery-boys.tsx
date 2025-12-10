import type { DeliveryBoy, Order } from "@prisma/client";
import { IconEdit, IconPlus, IconSearch, IconUsers } from "@tabler/icons-react";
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
import { Input } from "~/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { getDeliveryBoys } from "~/lib/deliveryboy.server";
import { AddDeliveryBoyModal } from "~/routes/resources/add-deliveryboy";
import { EditDeliveryBoyModal } from "~/routes/resources/edit-deliveryboy";
import { formatDate } from "~/utils/hooks/format-date";
import { useDebounce } from "~/utils/hooks/use-debounce";

export const loader = async () => {
  const deliveryBoys = await getDeliveryBoys();
  return data({ deliveryBoys });
};

type DeliveryBoyWithRelations = DeliveryBoy & {
  deliveries: Order[];
};

type DeliveryBoyWithStats = DeliveryBoyWithRelations & {
  totalDeliveries: number;
  lastDeliveryDate: string | null;
};

export default function DeliveryBoys({
  loaderData,
}: {
  loaderData?: { deliveryBoys: DeliveryBoyWithRelations[] };
}) {
  const { deliveryBoys } = loaderData || { deliveryBoys: [] };
  const [searchTerm, setSearchTerm] = React.useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Calculate stats for each delivery boy
  const deliveryBoysWithStats: DeliveryBoyWithStats[] = deliveryBoys.map(
    (deliveryBoy) => {
      const totalDeliveries = deliveryBoy.deliveries.length;
      const lastDelivery =
        deliveryBoy.deliveries.length > 0
          ? deliveryBoy.deliveries.sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
            )[0]
          : null;
      const lastDeliveryDate = lastDelivery
        ? new Date(lastDelivery.createdAt).toLocaleDateString()
        : null;

      return {
        ...deliveryBoy,
        totalDeliveries,
        lastDeliveryDate,
      };
    }
  );

  // Filter delivery boys based on search term
  const filteredDeliveryBoys = React.useMemo(() => {
    if (!debouncedSearchTerm.trim()) {
      return deliveryBoysWithStats;
    }

    const searchLower = debouncedSearchTerm.toLowerCase();
    return deliveryBoysWithStats.filter(
      (deliveryBoy) =>
        deliveryBoy.firstName.toLowerCase().includes(searchLower) ||
        deliveryBoy.lastName.toLowerCase().includes(searchLower) ||
        deliveryBoy.email.toLowerCase().includes(searchLower) ||
        deliveryBoy.phoneNo.includes(searchLower) ||
        deliveryBoy.city.toLowerCase().includes(searchLower) ||
        deliveryBoy.state.toLowerCase().includes(searchLower) ||
        deliveryBoy.ssn.includes(searchLower)
    );
  }, [deliveryBoysWithStats, debouncedSearchTerm]);

  // Calculate overall stats
  const totalDeliveryBoys = deliveryBoys.length;
  const activeDeliveryBoys = deliveryBoysWithStats.filter(
    (e) => e.totalDeliveries > 0
  ).length;
  const newDeliveryBoys = deliveryBoysWithStats.filter((e) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return new Date(e.createdAt) > thirtyDaysAgo;
  }).length;

  const [isAddDeliveryBoyModalOpen, setIsAddDeliveryBoyModalOpen] =
    React.useState(false);
  const [isEditDeliveryBoyModalOpen, setIsEditDeliveryBoyModalOpen] =
    React.useState(false);
  const [selectedDeliveryBoy, setSelectedDeliveryBoy] =
    React.useState<DeliveryBoy | null>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-gray-900">
            Delivery Boys Management
          </h1>
          <p className="text-gray-600">
            View and manage all registered delivery boys in your system.
          </p>
        </div>
        <Button
          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 cursor-pointer"
          onClick={() => setIsAddDeliveryBoyModalOpen(true)}
        >
          <IconPlus className="w-4 h-4 mr-2" />
          Add Delivery Boy
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <IconUsers className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Delivery Boys
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalDeliveryBoys}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <IconUsers className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Active Delivery Boys
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {activeDeliveryBoys}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <IconUsers className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">
                  New Delivery Boys (30 days)
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {newDeliveryBoys}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delivery Boys Table */}
      <Card>
        <CardHeader>
          <CardTitle>Delivery Boys</CardTitle>
          <CardDescription>
            View all registered delivery boys and their delivery activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="relative max-w-sm">
              <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search delivery boys..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>DOB</TableHead>
                  <TableHead>SSN</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Deliveries</TableHead>
                  <TableHead>Last Delivery</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDeliveryBoys.map((deliveryBoy) => (
                  <TableRow key={deliveryBoy.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {deliveryBoy.firstName} {deliveryBoy.lastName}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{deliveryBoy.email}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{deliveryBoy.phoneNo}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {formatDate(deliveryBoy.dob)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{deliveryBoy.ssn}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {deliveryBoy.city}, {deliveryBoy.state}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          deliveryBoy.totalDeliveries > 0
                            ? "default"
                            : "secondary"
                        }
                      >
                        {deliveryBoy.totalDeliveries} deliveries
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-500">
                        {deliveryBoy.lastDeliveryDate || "No deliveries"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-500">
                        {formatDate(deliveryBoy.createdAt)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedDeliveryBoy(deliveryBoy);
                            setIsEditDeliveryBoyModalOpen(true);
                          }}
                          className="h-8 w-8 p-0 cursor-pointer"
                        >
                          <IconEdit className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Empty State */}
          {filteredDeliveryBoys.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <IconUsers className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm
                  ? "No delivery boys found"
                  : "No delivery boys found"}
              </h3>
              <p className="text-gray-500 mb-4">
                {searchTerm
                  ? "Try adjusting your search terms."
                  : "Get started by adding your first delivery boy."}
              </p>
              {!searchTerm && (
                <Button
                  onClick={() => setIsAddDeliveryBoyModalOpen(true)}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  <IconPlus className="w-4 h-4 mr-2" />
                  Add Delivery Boy
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <AddDeliveryBoyModal
        open={isAddDeliveryBoyModalOpen}
        onClose={() => setIsAddDeliveryBoyModalOpen(false)}
      />

      {selectedDeliveryBoy && (
        <EditDeliveryBoyModal
          open={isEditDeliveryBoyModalOpen}
          onClose={() => setIsEditDeliveryBoyModalOpen(false)}
          deliveryBoy={selectedDeliveryBoy}
        />
      )}
    </div>
  );
}
