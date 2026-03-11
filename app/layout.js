import { AuthProvider } from "./context/AuthContext";
import "./globals.css";

export const metadata = {
  title: "Priorify — AI Task Manager",
  description: "Manage tasks smarter with AI prioritization",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}