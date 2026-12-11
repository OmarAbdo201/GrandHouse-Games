import { Catalog } from "./pages/Catalog";
import { Admin } from "./pages/Admin";

export default function App() {
  if (window.location.pathname === "/admin") return <Admin />;
  return <Catalog />;
}