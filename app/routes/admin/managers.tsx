import type { Route } from ".react-router/types/app/routes/admin/+types/managers";
import type { Manager } from "@prisma/client";
import { IconEdit, IconPlus, IconSearch, IconUsers } from "@tabler/icons-react";
import * as React from "react";
import { data } from "react-router";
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
import { getManagers } from "~/lib/manager.server";
import { AddManagerModal } from "~/routes/resources/add-manager";
import { EditManagerModal } from "~/routes/resources/edit-manager";
import { formatDate } from "~/utils/hooks/format-date";
import { useDebounce } from "~/utils/hooks/use-debounce";

export const loader = async () => {
  const managers = await getManagers();
  return data({ managers });
};

export default function Managers({ loaderData }: Route.ComponentProps) {
  const { managers } = loaderData;
  const [searchTerm, setSearchTerm] = React.useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Filter delivery boys based on search term
  const filteredManagers = React.useMemo(() => {
    if (!debouncedSearchTerm.trim()) {
      return managers;
    }

    const searchLower = debouncedSearchTerm.toLowerCase();
    return managers.filter(
      (manager) =>
        manager.firstName.toLowerCase().includes(searchLower) ||
        manager.lastName.toLowerCase().includes(searchLower) ||
        manager.email.toLowerCase().includes(searchLower) ||
        manager.phoneNo.includes(searchLower) ||
        manager.city.toLowerCase().includes(searchLower) ||
        manager.state.toLowerCase().includes(searchLower) ||
        manager.ssn.includes(searchLower)
    );
  }, [managers, debouncedSearchTerm]);

  const [isAddManagerModalOpen, setIsAddManagerModalOpen] =
    React.useState(false);
  const [isEditManagerModalOpen, setIsEditManagerModalOpen] =
    React.useState(false);
  const [selectedManager, setSelectedManager] = React.useState<Manager | null>(
    null
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-gray-900">
            Managers Management
          </h1>
          <p className="text-gray-600">
            View and manage all registered managers in your system.
          </p>
        </div>
        <Button
          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 cursor-pointer"
          onClick={() => setIsAddManagerModalOpen(true)}
        >
          <IconPlus className="w-4 h-4 mr-2" />
          Add Manager
        </Button>
      </div>

      {/* Managers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Managers</CardTitle>
          <CardDescription>
            View all registered managers and their delivery activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="relative max-w-sm">
              <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search managers..."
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
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredManagers.map((manager) => (
                  <TableRow key={manager.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {manager.firstName} {manager.lastName}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{manager.email}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{manager.phoneNo}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{formatDate(manager.dob)}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{manager.ssn}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {manager.city}, {manager.state}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="text-sm text-gray-500">
                        {formatDate(manager.createdAt)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedManager(manager);
                            setIsEditManagerModalOpen(true);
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
          {filteredManagers.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <IconUsers className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm ? "No managers found" : "No managers found"}
              </h3>
              <p className="text-gray-500 mb-4">
                {searchTerm
                  ? "Try adjusting your search terms."
                  : "Get started by adding your first manager."}
              </p>
              {!searchTerm && (
                <Button
                  onClick={() => setIsAddManagerModalOpen(true)}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  <IconPlus className="w-4 h-4 mr-2" />
                  Add Manager
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <AddManagerModal
        open={isAddManagerModalOpen}
        onClose={() => setIsAddManagerModalOpen(false)}
      />

      {selectedManager && (
        <EditManagerModal
          open={isEditManagerModalOpen}
          onClose={() => setIsEditManagerModalOpen(false)}
          manager={selectedManager}
        />
      )}
    </div>
  );
}
