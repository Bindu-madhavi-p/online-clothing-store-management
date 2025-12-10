import type { Admin, DeliveryBoy, Customer, Manager } from "@prisma/client";
import bcrypt from "bcryptjs";

import { db } from "~/lib/prisma.server";
import { UserRole } from "~/utils/prisma-enums";

type AnyUser = Admin | Customer | DeliveryBoy | Manager;

type AdminReturn = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNo: string;
  city: string;
  state: string;
  zipcode: string;
  dob: Date;
  role: typeof UserRole.ADMIN;
};

type DeliveryBoyReturn = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNo: string;
  city: string;
  state: string;
  ssn: string;
  zipcode: string;
  dob: Date;
  role: UserRole;
};

type CustomerReturn = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNo: string;
  city: string;
  state: string;
  zipcode: string;
  dob: Date;
  role: typeof UserRole.CUSTOMER;
};

type ManagerReturn = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNo: string;
  city: string;
  state: string;
  zipcode: string;
  dob: Date;
  role: typeof UserRole.MANAGER;
};

export type UserReturn =
  | AdminReturn
  | DeliveryBoyReturn
  | CustomerReturn
  | ManagerReturn;
export async function getUserById(
  id: AnyUser["id"]
): Promise<UserReturn | null> {
  const [admin, deliveryBoy, customer, manager] = await Promise.all([
    db.admin.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNo: true,
        city: true,
        state: true,
        zipcode: true,
        dob: true,
      },
    }),
    db.deliveryBoy.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNo: true,
        city: true,
        state: true,
        ssn: true,
        zipcode: true,
        dob: true,
        role: true,
      },
    }),
    db.customer.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNo: true,
        city: true,
        state: true,
        zipcode: true,
        dob: true,
      },
    }),
    db.manager.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNo: true,
        city: true,
        state: true,
        zipcode: true,
        dob: true,
        role: true,
      },
    }),
  ]);

  if (admin) {
    return {
      ...admin,
      role: UserRole.ADMIN,
    } as AdminReturn;
  }

  if (deliveryBoy) {
    return {
      ...deliveryBoy,
    } as DeliveryBoyReturn;
  }

  if (customer) {
    return {
      ...customer,
      role: UserRole.CUSTOMER,
    } as CustomerReturn;
  }

  if (manager) {
    return {
      ...manager,
      role: UserRole.MANAGER,
    } as ManagerReturn;
  }

  return null;
}

export async function verifyLogin(
  email: string,
  password: string
): Promise<UserReturn | null> {
  const [admin, deliveryBoy, customer, manager] = await Promise.all([
    db.admin.findUnique({ where: { email } }),
    db.deliveryBoy.findUnique({ where: { email } }),
    db.customer.findUnique({ where: { email } }),
    db.manager.findUnique({ where: { email } }),
  ]);

  if (admin && (await bcrypt.compare(password, admin.password))) {
    const { password: _password, ...rest } = admin;
    return { ...rest, role: UserRole.ADMIN } as AdminReturn;
  }

  if (deliveryBoy && (await bcrypt.compare(password, deliveryBoy.password))) {
    const { password: _password, ...rest } = deliveryBoy;
    return { ...rest } as DeliveryBoyReturn;
  }

  if (customer && (await bcrypt.compare(password, customer.password))) {
    const { password: _password, ...rest } = customer;
    return { ...rest, role: UserRole.CUSTOMER } as CustomerReturn;
  }

  if (manager && (await bcrypt.compare(password, manager.password))) {
    const { password: _password, ...rest } = manager;
    return { ...rest, role: UserRole.MANAGER } as ManagerReturn;
  }

  return null;
}
