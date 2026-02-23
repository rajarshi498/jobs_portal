import React, { useState, useContext, useEffect } from 'react';
import { viewApplicationsPageData, assets } from '../assets/assets';
import Loading from '../components/Loading';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';
import axios from 'axios';

const ViewApplication = () => {
  const {backendUrl,companyToken} = useContext(AppContext);
  const [applicants,setApplicants] = useState(null);

  const [dropdownOpen, setDropdownOpen] = useState(null);

  const handleAction = (action, applicationId) => {
    console.log(`${action} application with ID: ${applicationId}`);
    setDropdownOpen(null);
    // Here you would typically make an API call to update the application status
  };

  const toggleDropdown = (id) => {
    setDropdownOpen(dropdownOpen === id ? null : id);
  };
  const changeJobApplicationStatus = async (id,status)=>{
    try{
      const {data} = await axios.post(backendUrl+'/api/company/change-status',
        {id,status},
        {headers: {token: companyToken}}
      )
      if(data.success){
        fetchCompanyJobApplications();
      }else{
        toast.error(data.message);
      }


    }catch(error){
      toast.error(error.message);

    }
  }




  const fetchCompanyJobApplications = async () =>{
    try{
      const {data} = await axios.get(backendUrl+ '/api/company/applicants',{headers: {token: companyToken}})
      if(data.success){
        setApplicants(data.applications.reverse())
      }
      else{
        toast.error(data.message);
      }
    }catch(error){
      toast.error(error.message);
    }
  }
  useEffect(()=>{
    if(companyToken){
      fetchCompanyJobApplications();
    }

  },[companyToken])

  if (applicants === null) return <Loading />;

  if (applicants.length === 0) return (
    <div className='flex items-center justify-center h-[70vh]'>
      <p className='text-xl sm:text-2xl'>No Applications Available</p>
    </div>
  );

  return (
    <div className="flex-1 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">View Applications</h1>
          </div>
          
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-t border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">#</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">User name</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Job Title</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Location</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Resume</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {applicants.filter(item=>item.jobId && item.userId).map((app, index) => (
                  <tr key={app._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{index + 1}</td>
                    <td className="px-6 py-4 flex items-center">
                      <div className="flex items-center space-x-3">
                        <img
                          src={app.userId?.image || assets.profile_img}
                          alt={app.userId?.name || 'Applicant'}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <span className="text-sm font-medium text-gray-900">{app.userId.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{app.jobId.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{app.jobId.location}</td>
                    <td className="px-6 py-4">
                      <a
                        href={app.userId.resume}
                        className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-sm"
                      >
                        <span>Resume</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </a>
                    </td>
                    <td className="px-6 py-4">
                      {app.status=== "Pending" ?
                      <div className="relative">
                        <button
                          onClick={() => toggleDropdown(app._id)}
                          className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                          </svg>
                        </button>
                        
                        {dropdownOpen === app._id && (
                          <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                            <div className="py-1">
                              <button
                                onClick={() => changeJobApplicationStatus(app._id, 'Accepted')}
                                className="block w-full text-left px-4 py-2 text-sm text-green-600 hover:bg-gray-50"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => changeJobApplicationStatus(app._id, 'Rejected')}
                                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50"
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                      : <div>{app.status}</div>
                      }

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
              <div className="lg:hidden space-y-4 p-4">
            {applicants.filter(item=>item.jobId && item.userId).map((app, index) => (
              <div key={app._id} className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                    <div>
                      <h3 className="font-medium text-gray-900">{app.userId.name}</h3>
                      <p className="text-sm text-gray-600">{app.jobId.title}</p>
                    </div>
                  </div>
                  {app.status === "Pending" ? (
                    <div className="relative">
                      <button
                        onClick={() => toggleDropdown(app._id)}
                        className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-white"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </button>
                      
                      {dropdownOpen === app._id && (
                        <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                          <div className="py-1">
                            <button
                              onClick={() => changeJobApplicationStatus(app._id, 'Accepted')}
                              className="block w-full text-left px-4 py-2 text-sm text-green-600 hover:bg-gray-50"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => changeJobApplicationStatus(app._id, 'Rejected')}
                              className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-sm font-medium text-gray-700 px-3 py-1 bg-white rounded-md">
                      {app.status}
                    </div>
                  )}
                </div>
                
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>{app.jobId.location}</span>
                  </div>
                  <a
                    href={app.userId.resume}
                    className="inline-flex items-center space-x-1 text-blue-600 hover:text-blue-800 text-sm"
                  >
                    <span>Resume</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Overlay to close dropdown on mobile */}
      {dropdownOpen && (
        <div
          className="fixed inset-0 z-5"
          onClick={() => setDropdownOpen(null)}
        />
      )}
    </div>

  );
};

export default ViewApplication;