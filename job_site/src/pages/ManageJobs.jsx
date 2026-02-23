import React, { useContext, useEffect, useState } from 'react';

import moment from 'moment';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { toast } from 'react-toastify';
import Loading from '../components/Loading';
import axios from 'axios';

const ManageJobs = () => {
  const  navigate = useNavigate();
  const [jobs, setJobs] = useState(false);
  const {backendUrl,companyToken}= useContext(AppContext);
  const fetchCompanyJobs= async()=>{
    try{
      const {data} = await axios.get(backendUrl+ '/api/company/list-jobs',
        {headers:{token:companyToken}}

      )
      if(data.success){
        setJobs(data.jobsData.reverse())
        console.log(data.jobsData);
      }else{
        toast.error(data.message)
      }
    }catch(error){
      toast.error(data.message);
    }

  }
  useEffect(()=>{
    if(companyToken){
      fetchCompanyJobs();
    }


  },[companyToken])


const toggleVisibility = async(id) => {
  try{
    const {data} = await axios.post(backendUrl + '/api/company/change-visibility',
      {id},
      {headers:{token:companyToken}}
    );
    if(data.success){
      toast.success(data.message)
      fetchCompanyJobs();
    } else {
      toast.error(data.message);
    }
  } catch(error){
    toast.error(error?.message || 'Something went wrong');
  }
};

  const handleAddNewJob = () => {
    // This would typically navigate to the add job page or open a modal
    console.log('Navigate to add new job page');
  };

  return jobs ? jobs.length === 0 ? (
  <div className='flex items-center justify-center h-[70vh'>
    <p className='text-xl sm:text-2xl'>No jobs available or posted</p>

  </div>)
  :(
    <div className="flex-1 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Manage Jobs</h1>
          </div>
          
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-t border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">#</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Job Title</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Date</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Location</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Applicants</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Visible</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {jobs.map((job, index) => (
                  <tr key={job._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{index + 1}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{job.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{moment(job.date).format('ll')}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{job.location}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{job.applicants}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleVisibility(job._id)}
                        className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                          job.visible 
                            ? 'bg-blue-500 border-blue-500 text-white' 
                            : 'border-gray-300 bg-white'
                        }`}
                      >
                        {job.visible && (
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden space-y-4 p-4">
            {jobs.map((job, index) => (
              <div key={job._id} className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                      <h3 className="font-medium text-gray-900">{job.title}</h3>
                    </div>
                    <div className="space-y-1 text-sm text-gray-600">
                      <div className="flex items-center space-x-4">
                        <span> {moment(job.date).format('ll')}</span>
                        <span> {job.location}</span>
                      </div>
                      <div> {job.applicants} applicants</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-center space-y-2">
                    <span className="text-xs text-gray-500">Visible</span>
                    <button
                      onClick={() => toggleVisibility(job._id)}
                      className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                        job.visible 
                          ? 'bg-blue-500 border-blue-500 text-white' 
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {job.visible && (
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Job Button */}
          <div className="p-6 lg:p-8 border-t border-gray-200 bg-gray-50">
            <div className="flex justify-end">
              <button
                onClick={()=>navigate('/dashboard/add-job')}
                className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 outline-none transition-colors font-medium text-sm"
              >
                Add new job
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  ): <Loading/>;
};

export default ManageJobs;