import AdminDashboard from "./admin-dashboard";
import AdminAccessGate from "../shared/admin-access-gate";

export default function AdminPage() {
  return (
    <AdminAccessGate>
      <AdminDashboard />
    </AdminAccessGate>
  );
}
