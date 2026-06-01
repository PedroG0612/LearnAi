import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import "../../styles/global.css"; // Usa a base de estilos global
import "./AdminSidebar.css"; // Estilo específico para layout admin

/**
 * Layout base exclusivo do painel administrativo.
 * Separa visualmente o ambiente de gerenciamento e carrega a sidebar e o painel de conteúdo.
 */
const AdminLayout = () => {
  return (
    <div className="dashboard">
      <AdminSidebar />
      <div className="main-content">
        <div className="container" style={{ paddingTop: "20px" }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
