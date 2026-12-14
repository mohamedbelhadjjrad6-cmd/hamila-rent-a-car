import { createFileRoute, redirect } from "@tanstack/react-router";
import { RegisterPage } from "@/components/auth/RegisterPage";

// Les inscriptions sont fermées : seuls les comptes de l'agence (administrateurs) se connectent.
export const Route = createFileRoute("/register")({
  ssr: false,
  beforeLoad: () => {
    throw redirect({ to: "/login" });
  },
  component: RegisterPage,
});