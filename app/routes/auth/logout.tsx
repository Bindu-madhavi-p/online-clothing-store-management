import { redirect, type ActionFunctionArgs } from "react-router";
import { logout } from "~/lib/session.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  return logout(request);
};

export const loader = async () => {
  return redirect("/login");
};
