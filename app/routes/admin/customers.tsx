import type { Customer, Order, Payment } from "@prisma/client";
import { IconSearch, IconUsers } from "@tabler/icons-react";
import * as React from "react";
import { data } from "react-router";
import { Badge } from "~/components/ui/badge";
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
import { getCustomers } from "~/lib/customer.server";
import { formatDate } from "~/utils/hooks/format-date";
import { useDebounce } from "~/utils/hooks/use-debounce";

export const loader = async () => {
  const customers = await getCustomers();
  return data({ customers });
};

type CustomerWithRelations = Customer & {
  orders: Order[];
  payments: Payment[];
};

type CustomerWithStats = CustomerWithRelations & {
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string | null;
};

export default function Customers({
  loaderData,
}: {
  loaderData?: { customers: CustomerWithRelations[] };
}) {
  const { customers } = loaderData || { customers: [] };
  const [searchTerm, setSearchTerm] = React.useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Calculate stats for each customer
  const customersWithStats: CustomerWithStats[] = customers.map((customer) => {
    const totalOrders = customer.orders.length;
    const totalSpent = customer.payments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    );
    const lastOrder =
      customer.orders.length > 0
        ? customer.orders.sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )[0]
        : null;
    const lastOrderDate = lastOrder
      ? new Date(lastOrder.createdAt).toLocaleDateString()
      : null;

    return {
      ...customer,
      totalOrders,
      totalSpent,
      lastOrderDate,
    };
  });

  // Filter customers based on search term
  const filteredCustomers = React.useMemo(() => {
    if (!debouncedSearchTerm.trim()) {
      return customersWithStats;
    }

    const searchLower = debouncedSearchTerm.toLowerCase();
    return customersWithStats.filter(
      (customer) =>
        customer.firstName.toLowerCase().includes(searchLower) ||
        customer.lastName.toLowerCase().includes(searchLower) ||
        customer.email.toLowerCase().includes(searchLower) ||
        customer.phoneNo.includes(searchLower) ||
        customer.city.toLowerCase().includes(searchLower) ||
        customer.state.toLowerCase().includes(searchLower)
    );
  }, [customersWithStats, debouncedSearchTerm]);

  // Calculate overall stats
  const totalCustomers = customers.length;
  const activeCustomers = customersWithStats.filter(
    (c) => c.totalOrders > 0
  ).length;
  const newCustomers = customersWithStats.filter((c) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return new Date(c.createdAt) > thirtyDaysAgo;
  }).length;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-gray-900">
            Customers Management
          </h1>
          <p className="text-gray-600">
            View and manage all registered customers in your system.
          </p>
        </div>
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
                  Total Customers
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {totalCustomers}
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
                  Active Customers
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {activeCustomers}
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
                  New Customers (30 days)
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {newCustomers}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customers</CardTitle>
          <CardDescription>
            View all registered customers and their activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="relative max-w-sm">
              <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search customers..."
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
                  <TableHead>Location</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead>Last Order</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {customer.firstName} {customer.lastName}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{customer.email}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{customer.phoneNo}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {formatDate(new Date(customer.dob))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {customer.city}, {customer.state}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          customer.totalOrders > 0 ? "default" : "secondary"
                        }
                      >
                        {customer.totalOrders} orders
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">
                        {formatCurrency(customer.totalSpent)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-500">
                        {customer.lastOrderDate || "No orders"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-500">
                        {formatDate(customer.createdAt)}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Empty State */}
          {filteredCustomers.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <IconUsers className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? "No customers found" : "No customers found"}
              </h3>
              <p className="text-gray-500">
                {searchTerm
                  ? "Try adjusting your search terms."
                  : "No customers have registered yet."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
