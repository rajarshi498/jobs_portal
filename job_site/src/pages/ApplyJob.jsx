import React, { useContext, useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import Loading from '../components/Loading';
import { assets } from '../assets/assets';
import Navbar from '../components/Navbar';
import moment from 'moment';
import { toast } from 'react-toastify';
import { useUser, useAuth } from '@clerk/clerk-react';
import axios from 'axios';

const ApplyJob = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [JobData,setJobData] = useState(null);
  const {jobs,backendUrl,userData,userApplications,fetchUserApplications,userDataLoading} = useContext(AppContext);
  const { getToken } = useAuth();
  const { user } = useUser();
  const [isAlreadyApplied,setIsAlreadyApplied] = useState(false);

  
  const fetchJob = async()=>{
    try{
      const {data} = await axios.get(backendUrl+`/api/jobs/job/${id}`);
      if(data.success){
        setJobData(data.job);
      }else{
        // If backend returns error (like invalid ID for sample data), try to find from local jobs
        console.warn('Failed to fetch from backend, searching local jobs:', data.message);
        const localJob = jobs.find(j => j._id === id);
        if(localJob){
          setJobData(localJob);
        }else{
          toast.error(data.message || 'Job not found');
        }
      }
    }catch(error){
      console.error('Fetch job error:', error);
      // Try to find from local jobs as fallback
      const localJob = jobs.find(j => j._id === id);
      if(localJob){
        setJobData(localJob);
      }else{
        toast.error(error.response?.data?.message || error.message);
      }
    }

  }
  const applyHandler = async()=>{
    try{
      // Check if user is authenticated with Clerk
      if(!user){
        toast.error('Please login to apply for job');
        navigate('/');
        return;
      }
      
      // Check if userData is still loading
      if(userDataLoading){
        toast.info('Loading user data, please wait...');
        return;
      }
      
      // Check if userData is loaded
      if(!userData){
        toast.error('Unable to load user data. Please refresh the page and try again.');
        return;
      }
      
      // Check if user has uploaded resume
      if(!userData.resume || userData.resume === ""){
        navigate('/applications')
        toast.error('Please upload your resume to apply for job');
        return;
      }
      
      // Check if this is sample data (non-ObjectId format)
      if(JobData._id.length < 20){
        toast.info('This is sample job data. Please wait for real jobs to be posted by recruiters.');
        return;
      }
      
      const token = await getToken()
      const {data} = await axios.post(backendUrl + '/api/jobs/apply', { jobId: JobData._id},{headers: {Authorization: `Bearer ${token}`, 'x-clerk-user-id': user?.id} });

      if(data.success){
        toast.success(data.message || 'Applied successfully');
        fetchUserApplications();
      }else{
        toast.error(data.message || 'Failed to apply');
      }


    }catch(error){
      console.error('Apply error:', error);
      toast.error(error.response?.data?.message || error.message);

    }

  }
  const checkAlreadyApplied = ()=>{
    if(!JobData) return;
    const hasApplied = userApplications.some(item=> item.jobId._id === JobData._id);
    setIsAlreadyApplied(hasApplied);
  }

  useEffect(()=>{
    if(userApplications.length>0 && jobs.length>0 && JobData){
      checkAlreadyApplied();
    }

  },[JobData,userApplications,id,jobs])
  
  useEffect(()=>{
    fetchJob()
  },[id]);

  // When JobData changes (e.g., user navigates to another job), scroll the main job container to center it in viewport
  const mainRef = useRef(null);
  useEffect(() => {
    if (JobData && mainRef.current) {
      try {
        mainRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (e) {
        // fallback
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [JobData]);

  return JobData ? (
    <>
      <Navbar/>
      <div ref={mainRef} className='min-h-screen flex py-10 container px-4 2xl:px-20 mx-auto gap-8'>
        {/* Main Content */}
        <div className='flex-1'>
          <div className='bg-white text-black rounded-lg w-full'>
            {/* Job Header Section */}
            <div className='flex justify-center md:justify-between flex-wrap gap-8 px-14 py-20 mb-6 bg-sky-50 border border-sky-400 rounded-xl'>
              <div className='flex flex-col md:flex-row items-center'>
                <img className='h-24 bg-white rounded-lg p-4 mr-4 max-md:mb-4 border' src={assets.company_icon} alt="" />
                <div className='text-center md:text-left text-neutral-700'>
                  <h1 className='text-2xl sm:text-4xl font-medium'>{JobData.title}</h1>
                  <div className='flex flex-row flex-wrap max-md:justify-center gap-y-2 gap-6 items-center text-gray-600 mt-2'>
                    <span className='flex items-center gap-1'>
                      <img src={assets.suitcase_icon} alt="" />
                      {JobData.companyId.name}
                    </span>
                    <span className='flex items-center gap-1'>
                      <img src={assets.location_icon} alt="" />
                      {JobData.location}
                    </span>
                    <span className='flex items-center gap-1'>
                      <img src={assets.person_icon} alt="" />
                      {JobData.level}
                    </span>
                    <span className='flex items-center gap-1'>
                      <img src={assets.money_icon} alt="" />
                      CTC: {JobData.salary}
                    </span>
                  </div>
                </div>

              </div>
           
              <div className='flex flex-col justify-center text-end text-sm max-md:mx-auto max-md:text-center'>
                <button 
                  onClick={applyHandler} 
                  disabled={userDataLoading || isAlreadyApplied}
                  className={`rounded px-8 py-2.5 mb-2 ${userDataLoading ? 'bg-gray-400 cursor-wait' : isAlreadyApplied ? 'bg-gray-500' : 'bg-blue-500 hover:bg-blue-600'} text-white`}
                >
                  {userDataLoading ? 'Loading...' : isAlreadyApplied ? 'Already Applied' : 'Apply Now'}
                </button>
                <p className='mt-1 text-gray-600'>Posted {moment(JobData.date).fromNow()}</p>
              </div>
            </div>

            {/* Job Details Section */}
            <div className='px-8 pb-8'>
              {/* Job Description */}
              <div className='mb-8'>
                <h2 className='text-2xl font-semibold text-gray-800 mb-4'>Job description</h2>
                <div className='text-gray-600 leading-relaxed mb-6' dangerouslySetInnerHTML={{__html: JobData.description}}></div>
              </div>

              {/* Key Responsibilities */}
              <div className='mb-8'>
                <h3 className='text-xl font-semibold text-gray-800 mb-4'>Key responsibility</h3>
                <ul className='text-gray-600 space-y-2 pl-4'>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Build, test, and deploy highly experience web applications using modern front- and back-end technologies.
                  </li>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Design and implement user interfaces using HTML, CSS, JavaScript (React, Angular, or Vue).
                  </li>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Develop and maintain APIs, server-side logic, and databases using technologies such as Node.js, Ruby, or Java.
                  </li>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Design and optimize databases SQL, NoSQL for efficiency and scalability.
                  </li>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Implement security best practices and ensure application performance.
                  </li>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Work closely with designers, product managers and engineers to understand requirements and implement features.
                  </li>
                </ul>
              </div>

              {/* Skills Required */}
              <div className='mb-8'>
                <h3 className='text-xl font-semibold text-gray-800 mb-4'>Skills required</h3>
                <ul className='text-gray-600 space-y-2 pl-4'>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Proficiency in front-end technologies: HTML, CSS, and JavaScript, plus experience with React, Angular, or Vue.js.
                  </li>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Experience working with server-side languages such as Node.js, Python, Ruby, or Java.
                  </li>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Familiarity with both relational databases (e.g., MySQL, PostgreSQL) and non-relational ones (e.g., MongoDB).
                  </li>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Understanding of version control systems, particularly Git.
                  </li>
                  <li className='flex items-start'>
                    <span className='text-blue-500 mr-2'>•</span>
                    Good communication and collaboration skills, able to work effectively with others.
                  </li>
                </ul>
              </div>

              {/* Apply Button */}
              <button onClick={applyHandler} className='bg-blue-500 hover:bg-blue-600 text-white rounded px-8 py-2.5'>{isAlreadyApplied?'Already Applied':'Apply Now'}</button>
            </div>
          </div>
        </div>
        
        {/* Sidebar - More jobs from Stack */}
        <div className='w-80 max-lg:hidden'>
          <div className='bg-white rounded-lg border p-6'>
            <h3 className='text-lg font-semibold text-gray-800 mb-4'>More jobs from {JobData.companyId.name}</h3>
            <div className='space-y-4'>
                {jobs.filter(job=> job._id!== JobData._id && job.companyId._id === JobData.companyId._id).filter(job=> !userApplications.some(application => application.jobId._id === job._id)).slice(0,4).map((job, index) => (
                <div key={job._id} onClick={()=>{navigate(`/apply-job/${job._id}`)}} className='border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer'>
                  <div className='flex items-start gap-3'>
                    <img src={assets.company_icon} alt="" className='w-10 h-10 rounded border p-1' />
                    <div className='flex-1'>
                      <h4 className='font-medium text-gray-800 mb-1'>{job.title}</h4>
                      <p className='text-sm text-gray-600 mb-2'>{job.companyId.name}</p>
                      <div className='flex flex-wrap gap-2 text-xs text-gray-500'>
                        <span className='bg-blue-50 text-blue-600 px-2 py-1 rounded'>{job.location}</span>
                        <span className='bg-gray-50 text-gray-600 px-2 py-1 rounded'>{job.level}</span>
                      </div>
                      <div className='flex justify-between items-center mt-3'>
                        <span className='text-sm font-medium text-gray-700'>{job.salary}</span>
                        <button className='bg-blue-500 hover:bg-blue-600 text-white px-4 py-1 rounded text-sm'>
                          Apply Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  ) : (
    <Loading />
  )
}

export default ApplyJob
