import { redirect } from "next/navigation";

export default function UsersPage() {
  redirect("/panel/users/roles");
}