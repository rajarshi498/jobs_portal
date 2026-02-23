
import React, { useState,useContext,useEffect} from 'react';
import { assets } from '../assets/assets';
import { User, Menu, X, Briefcase, FileText, MapPin, TrendingUp, DollarSign } from 'lucide-react';
import { useNavigate, NavLink, Outlet } from 'react-router-dom'; // Added Outlet import
import { AppContext } from '../context/AppContext';

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const {companyData,setCompanyData,setCompanyToken} = useContext(AppContext);
  const logout=()=>{
    setCompanyData(null);
    setCompanyToken(null);
    localStorage.removeItem('companyToken');
    navigate('/');
  }
  useEffect(() => { 
    if(companyData) {
      navigate('/dashboard/manage-jobs');
    }
  }, [companyData]);


  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Fixed cursor pointer for logo */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-3">
            <button
              className="lg:hidden p-1"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="w-6 h-6 text-gray-600" />
            </button>
            <img 
              onClick={() => navigate('/')} 
              className="cursor-pointer" // Added cursor-pointer
              src={assets.logo} 
              alt="Logo" 
            />
          </div>
          {companyData && (
            <div className="flex items-center space-x-3">

              <span className="hidden sm:block text-sm text-gray-600">Welcome, {companyData.name}</span>
              <div className="relative group">
                <img className='w-8 border rounded-full cursor-pointer' src={companyData.image} alt="Profile" />
                {/* Fixed dropdown positioning */}
                <div className="absolute top-full right-0 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                  <ul className='list-none m-0 p-3 bg-white rounded-md border text-sm shadow-lg'>
                    <li onClick={logout} className='py-1 px-2 cursor-pointer pr-10 hover:bg-gray-100 rounded text-red-600'>Logout</li>
                  </ul>
                </div>
              </div>
            </div>

          )}
          

        </div>
      </div>

      <div className="flex">
        {/* Sidebar - Fixed navigation links */}
        <aside className={`fixed lg:relative lg:translate-x-0 inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:block`}>
          <div className="flex flex-col h-full pt-16 lg:pt-4">
            <div className="flex-1 px-4 py-6">
              <nav className="space-y-2">
                {/* Fixed NavLink paths and added active state styling */}
                <NavLink 
                  to={'add-job'} // Fixed: removed extra slash
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                      isActive 
                        ? 'text-blue-600 bg-blue-50' 
                        : 'text-gray-700 hover:bg-gray-100'
                    }`
                  }
                  onClick={() => setSidebarOpen(false)} // Close mobile sidebar on click
                >
                  <img src={assets.add_icon} alt="Add Jobs" className="w-5 h-5" />
                  <span>Add Jobs</span>
                </NavLink>
                
                <NavLink 
                  to="manage-jobs" // Fixed: corrected typo from t0 to to
                  className={({ isActive }) => 
                    `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                      isActive 
                        ? 'text-blue-600 bg-blue-50' 
                        : 'text-gray-700 hover:bg-gray-100'
                    }`
                  }
                  onClick={() => setSidebarOpen(false)}
                >
                  <img src={assets.home_icon} className="w-5 h-5" alt="Manage Jobs" />
                  <span>Manage Jobs</span>
                </NavLink>
                
                <NavLink 
                  to="view-applications"
                  className={({ isActive }) => 
                    `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                      isActive 
                        ? 'text-blue-600 bg-blue-50' 
                        : 'text-gray-700 hover:bg-gray-100'
                    }`
                  }
                  onClick={() => setSidebarOpen(false)}
                >
                  <img src={assets.person_tick_icon} className="w-5 h-5" alt="View Applications" />
                  <span>View Applications</span>
                </NavLink>
              </nav>
            </div>
            
            <div className="p-4 border-t border-gray-200">
              <div className="space-y-2">
                <a href="#" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                  My Profile
                </a>
                <a onClick={logout} className="block px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  Logout
                </a>
              </div>
            </div>
          </div>
        </aside>

        {/* Fixed mobile sidebar overlay z-index */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-40"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Main Content - Fixed wrapper */}
        <div className="flex-1 h-full p-2 sm:p-5"> {/* Added flex-1 to take remaining space */}
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;