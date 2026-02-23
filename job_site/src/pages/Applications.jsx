import React, { useState, useEffect, useContext } from 'react';
import Navbar from '../components/Navbar';
import { assets, jobsApplied } from '../assets/assets';
import moment from 'moment';
import { useUser, useAuth } from '@clerk/clerk-react';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const Applications = () => {
  const {user} = useUser();
  const {getToken} = useAuth();
  const [isEdit,setIsEdit]= useState(false);
  const [resume,setResume] = useState(null);

  const {backendUrl,userData,userApplications,fetchUserData,fetchUserApplications} = useContext(AppContext);
    const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-blue-100 text-blue-700'
      case 'Rejected':
        return 'bg-red-100 text-red-700'
      case 'Accepted':
        return 'bg-green-100 text-green-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const updateResume = async () =>{
    try{
      const formData = new FormData();
      formData.append('resume', resume);
      const token= await getToken();
      const {data} = await axios.post(backendUrl + '/api/user/update-resume', formData,{
        headers: {
          Authorization: `Bearer ${token}`,
          'x-clerk-user-id': user?.id
        }
      });

      if(data.success){
        fetchUserData();
        toast.success('Resume updated successfully');
      }else{
        toast.error(data.message);
      } 
    }catch(error){
      toast.error(error.response?.data?.message || error.message);
      console.error('updateResume error:', error.response || error.message);
    }
    setIsEdit(false);
    setResume(null);

  }



  const getLogoColor = (company) => {
    const colors = {
      Amazon: 'bg-orange-500',
      Meta: 'bg-blue-600',
      Google: 'bg-red-500',
      Qualcomm: 'bg-blue-900',
      Microsoft: 'bg-green-600'
    }
    return colors[company] || 'bg-gray-500'
  }

  useEffect(()=>{
    if(user){
      fetchUserApplications();
    }

    if(userData){
      setIsEdit(!userData.resume);
    }

  },[user, userData]);

  return (
    <>
      <Navbar />
      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        {/* Header Section */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">Your Resume</h1>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {isEdit || !userData?.resume ?
            <>
              <label htmlFor="upload" className='flex items-center'>
                <p className='bg-blue-100 text-blue-600 px-4 py-2 rounded-lg mr-2'>{resume ? resume.name : 'Select Resume'}</p>
                <input id="upload" onChange={e=> setResume(e.target.files[0])} accept='application/pdf' type='file' hidden />
                <img src={assets.profile_upload_icon} alt="" />
              </label>
              <button className='bg-green-100 border border-green-400 rounded-lg px-4 py-2' onClick={updateResume}>Save</button>

            </>
            :
            <div className='flex gap-2'>
              <a 
                href={`${backendUrl}/api/user/resume?userId=${user?.id}`}
                target="_blank" 
                className="px-3 sm:px-4 py-2 bg-blue-100 text-blue-600 rounded-md hover:bg-blue-700 transition-colors text-sm sm:text-base" 
                rel="noopener noreferrer"
              >
                Resume
              </a>
              <a onClick={()=>setIsEdit(true)} className="px-3 sm:px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm sm:text-base">
                Edit
              </a>
            </div>
            }
          </div>
        </div>

        {/* Jobs Applied Section */}
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4 sm:mb-6">Jobs Applied</h2>
          
          {/* Desktop Table View */}
          <div className="hidden lg:block bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-5 gap-4 px-6 py-4 bg-gray-50 border-b border-gray-200 text-sm font-medium text-gray-700">
              <div>Company</div>
              <div>Job Title</div>
              <div>Location</div>
              <div>Date</div>
              <div>Action</div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-gray-200">
              {userApplications.map((job,index) => (
                <div key={job._id || index} className="grid grid-cols-5 gap-4 px-6 py-4 items-center hover:bg-gray-50 transition-colors">
                  {/* Company */}
                  <div className="flex items-center gap-3">
                    <img src={job.companyId?.image || assets.company_icon} className='w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm' alt={job.companyId?.name || ''} />

                    <span className="font-medium text-gray-900">{job.companyId.name}</span>
                  </div>

                  {/* Job Title */}
                  <div className="text-gray-900">
                    {job.jobId?.title}
                  </div>

                  {/* Location */}
                  <div className="text-gray-600">
                    {job.jobId?.location}
                  </div>

                  {/* Date */}
                  <div className="text-gray-600">
                    {moment(job.dates || job.date).format('ll')}
                  </div>

                  {/* Status */}
                  <div>
                    <span className={`${job.status === 'Accepted'? 'bg-green-100': job.status === 'Rejected' ? 'bg-red-100' : 'bg-blue-100'} px-4 py-1.5 rounded`}>
                      {job.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-4">
            {userApplications.map((job,index) => (
              <div key={job._id || index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
                {/* Company Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <img src={job.companyId?.image || assets.company_icon} alt={job.companyId?.name || ''} className='w-10 h-10 rounded-full' />
                    <div>
                      <h3 className="font-medium text-gray-900 text-sm sm:text-base">{job.companyId?.name}</h3>
                      <p className="text-gray-600 text-xs sm:text-sm">{job.jobId?.location}</p>
                    </div>
                  </div>
                  <span className='px-2 py-1 rounded-full text-xs font-medium'>
                    {job.status}
                  </span>
                </div>

                {/* Job Details */}
                <div className="space-y-2">
                  <div>
                    <span className="text-xs text-gray-500 uppercase tracking-wide">Job Title</span>
                    <p className="text-gray-900 font-medium text-sm sm:text-base">{job.jobId?.title}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 uppercase tracking-wide">Applied Date</span>
                    <p className="text-gray-600 text-sm">{moment(job.dates || job.date).format('ll')}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet View */}
          <div className="hidden md:block lg:hidden bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            Table Header
            <div className="grid grid-cols-4 gap-4 px-4 py-3 bg-gray-50 border-b border-gray-200 text-sm font-medium text-gray-700">
              <div>Company</div>
              <div>Job Title</div>
              <div>Date</div>
              <div>Status</div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-gray-200">
              {jobsApplied.map((application) => (
                <div key={application.id} className="grid grid-cols-4 gap-4 px-4 py-4 items-center hover:bg-gray-50 transition-colors">
                  {/* Company */}
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${getLogoColor(application.company)}`}>
                      {application.logo}
                    </div>
                    <div>
                      <span className="font-medium text-gray-900 text-sm block">{application.company}</span>
                      <span className="text-gray-500 text-xs">{application.location}</span>
                    </div>
                  </div>

                  {/* Job Title */}
                  <div className="text-gray-900 text-sm">
                    {application.jobTitle}
                  </div>

                  {/* Date */}
                  <div className="text-gray-600 text-sm">
                    {application.date}
                  </div>

                  {/* Status */}
                  <div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(application.status)}`}>
                      {application.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Applications