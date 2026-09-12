import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  Outlet,
} from "react-router-dom";

// Component Imports (Update paths based on your folder structure)
import AuthLogin from "./components/AuthLogin";
import AuthSignup from "./components/AuthSignup";
import AdminCreateProduct from "./page/AdminCreateProduct";
import AdminProductList from "./page/AdminProductList";
import AdminUpdateProduct from "./page/AdminUpdateProduct";
import UserLayout from "./Layout/UserLayout";
import AdminLayout from "./Layout/AdminLayout";
import UserLogin from "./page/UserLogin";
import UserHome from "./page/UserHome";
import ShoppingCart from "./page/ShoppingCart";
import Categories from "./page/Categories";
import EmployeeManagement from "./components/EmployeeManagement";
import CustomerOrderPage from "./page/CustomerOrderPage";
import OrderPreparePage from "./page/OrderPreparePage";
import Dashboard from "./page/Dashboard";
import DeliveryPage from "./page/DeliveryPage";
import ProductDetails from "./page/ProductDetails";
import ExpenseManagement from "./page/ExpenseManagement";
import AdminReviewManager from "./page/AdminReviewManager";

const RoleDashboard = ["SUPERVISOR"];
const RoleReviews = ["SUPERVISOR", "MANAGER"];
const RoleProduct = ["SUPERVISOR", "MANAGER"];
const RoleEmployee = ["SUPERVISOR"];
const RoleCategories = ["SUPERVISOR", "MANAGER"];
const RolePACKAGE = ["PACKAGEWORKERS"];
const RoleDELIVERYWORKERS = ["DELIVERYWORKERS"];
const RoleExpense = ["ACCOUNTANT", "SUPERVISOR"];
const AuthRole = [
  "SUPERVISOR",
  "MANAGER",
  "DELIVERYWORKERS",
  "PACKAGEWORKERS",
  "ACCOUNTANT",
];

const AdminProtectedRoute = () => {
  const token = localStorage.getItem("adminToken");
  return token ? <Outlet /> : <Navigate to="/admin/login" replace />;
};
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {RoleDELIVERYWORKERS.includes(localStorage.getItem("Role")) && (
          <Route path="/delivery" element={<DeliveryPage />} />
        )}
        {/* === Customer Public Routes === */}
        <Route element={<UserLayout />}>
          <Route path="/" element={<UserHome />} />
          <Route path="/cart" element={<ShoppingCart />} />
          <Route path="/orders" element={<CustomerOrderPage />} />
          <Route path="/product/:id" element={<ProductDetails />} />
        </Route>

        {/* === Customer Auth (No Layout) === */}
        <Route path="/register" element={<AuthSignup />} />
        <Route path="/login" element={<UserLogin />} />

        {/* === Admin Public Auth === */}
        <Route path="/admin/login" element={<AuthLogin />} />

        {/* === Admin Protected Backend Routes === */}
        <Route element={<AdminProtectedRoute />}>
          <Route element={<AdminLayout />}>
            {RoleEmployee.includes(localStorage.getItem("Role")) && (
              <Route path="/admin/dashboard" element={<Dashboard />} />
            )}

            {RoleProduct.includes(localStorage.getItem("Role")) && (
              <>
                <Route
                  path="/admin/productslist"
                  element={<AdminProductList />}
                />
                <Route
                  path="/admin/productsadd"
                  element={<AdminCreateProduct />}
                />
                <Route
                  path="/admin/productsupdate/:productId"
                  element={<AdminUpdateProduct />}
                />
              </>
            )}

            {RoleEmployee.includes(localStorage.getItem("Role")) && (
              <Route path="/admin/employees" element={<EmployeeManagement />} />
            )}
            {RoleReviews.includes(localStorage.getItem("Role")) && (
              <Route path="/admin/reviews" element={<AdminReviewManager />} />
            )}
            {RoleCategories.includes(localStorage.getItem("Role")) && (
              <Route path="/admin/categories" element={<Categories />} />
            )}
            {RolePACKAGE.includes(localStorage.getItem("Role")) && (
              <Route path="/package" element={<OrderPreparePage />} />
            )}
            {RoleExpense.includes(localStorage.getItem("Role")) && (
              <Route path="/expense" element={<ExpenseManagement />} />
            )}
          </Route>
        </Route>

        {/* === Global Fallback Redirect === */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
