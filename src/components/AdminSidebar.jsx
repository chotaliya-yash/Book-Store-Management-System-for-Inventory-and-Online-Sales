import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  PlusCircle, 
  List, 
  LogOut, 
  LayoutDashboard 
} from 'lucide-react'; // Optional: for clean icons

const AdminSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // 1. Clear your auth tokens here (e.g., localStorage.removeItem('token'))
    // 2. Redirect to login
    navigate('/admin/login');
  };

  // Helper function to handle active styling cleanly
  const linkClass = ({ isActive }) => 
    `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
      isActive 
        ? 'bg-blue-600 text-white font-medium' 
        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
    }`;

  return (
    <aside className="w-64 h-screen bg-gray-900 text-white flex flex-col justify-between p-4 fixed left-0 top-0">
      {/* Top Section: Brand & Navigation Links */}
      <div>
        <div className="flex items-center space-x-2 px-4 py-5 border-b border-gray-800 mb-6">
          <LayoutDashboard className="h-6 w-6 text-blue-500" />
          <span className="text-xl font-bold tracking-wider">Admin Panel</span>
        </div>

        <nav className="space-y-2">
          <NavLink to="/admin/productslist" className={linkClass}>
            <List className="h-5 w-5" />
            <span>Product List</span>
          </NavLink>

          <NavLink to="/admin/productsadd" className={linkClass}>
            <PlusCircle className="h-5 w-5" />
            <span>Add Product</span>
          </NavLink>
        </nav>
      </div>

      {/* Bottom Section: Logout */}
      <div className="border-t border-gray-800 pt-4">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-red-900/50 hover:text-red-400 rounded-lg transition-colors duration-200"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;