import { createContext, useState, useEffect } from "react";
import { jobsData } from "../assets/assets";
import { toast } from "react-toastify";
import { useUser,useAuth } from "@clerk/clerk-react";
import axios from "axios";

// 1. Create context
export const AppContext = createContext();

// 2. Create provider
export const AppContextProvider = ({ children }) => {
  const backendUrl = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000').trim();
  const {user}= useUser();
  const {getToken}= useAuth();
  const [searchFilter, setSearchFilter] = useState({
    title: "",
    location: "",
  });
  const [isSearched, setIsSearched] = useState(false);
  const [jobs,setJobs] = useState([])
  const [userData,setUserData] = useState(null);
  const [userApplications,setUserApplications] = useState([]);
  const [userDataLoading, setUserDataLoading] = useState(false);

  // Fetch jobs from backend
  const fetchUserData = async ()=>{
    setUserDataLoading(true);
    try{
      const token= await getToken();
      
      // Get user email from Clerk user object
      const userEmail = user?.primaryEmailAddress?.emailAddress || user?.emailAddresses?.[0]?.emailAddress;
      const userName = user?.fullName || user?.firstName || 'User';
      const userImage = user?.imageUrl || '';
      
      const {data} = await axios.get(backendUrl + '/api/user/user',{
        headers: {
          Authorization: `Bearer ${token}`, 
          'x-clerk-user-id': user?.id,
          'x-clerk-user-email': userEmail || '',
          'x-clerk-user-name': userName,
          'x-clerk-user-image': userImage
        }
      });

      if(data.success){
        setUserData(data.user);
        console.log('User data fetched:', data.user);
        // If user needs email, we might want to prompt them later
        if(data.user.needsEmail){
          console.warn('User record needs email to be completed');
        }
      }else{
        toast.error(data.message);
      }

    }catch(error){
      console.error('fetchUserData error:', error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setUserDataLoading(false);
    }
  }
  useEffect(()=>{
    if(user){
      fetchUserData();
      fetchUserApplications();
    }
  },[user]);

  const fetchJobs = async ()=>{
    try{
      const {data} = await axios.get(backendUrl + '/api/jobs/jobs');
      if(data.success){
        console.log('✅ Jobs fetched successfully:', data.jobs.length);
        // Use fallback data if backend returns empty array
        if(data.jobs && data.jobs.length > 0){
          setJobs(data.jobs);
          console.log(data.jobs);
        }else{
          console.warn('⚠️ Backend returned empty jobs, using fallback data:', jobsData.length);
          setJobs(jobsData);
        }
      }else{
        console.warn('⚠️ Backend returned non-success, using fallback data:', jobsData.length);
        toast.error(data.message);
        // fallback to sample data when backend returns non-success
        setJobs(jobsData);
      }
    }catch(error){
      console.error('❌ fetchJobs error, using fallback data:', error.message, 'Sample jobs:', jobsData.length);
      toast.error(error.message);
      // fallback to sample data when backend is unreachable
      setJobs(jobsData);
    }

  }
  const fetchCompanyData = async ()=>{
    try{
      const {data} = await axios.get(backendUrl + '/api/company/company',{headers: {token: companyToken}});
      if(data.success){
        setCompanyData(data.company);
        console.log(data);
      }else{
        toast.error(data.message);
      }

    }catch(error){
      toast.error(error.message);
    }
  }
  const [showRecruiterLogin,setShowRecruiterLogin] = useState(false);
  const [companyToken,setCompanyToken] = useState(null);
  const [companyData,setCompanyData] = useState(null);

  //function to fetch user's applied applications data
  const fetchUserApplications = async()=>{
    try{
      const token= await getToken();
      const {data} = await axios.get(backendUrl + '/api/user/applications',{headers: {Authorization: `Bearer ${token}`, 'x-clerk-user-id': user?.id} });

      if(data.success){
        setUserApplications(data.applications);
        console.log(data);
      }else{
        toast.error(data.message);
      }

    }catch(error){
      toast.error(error.message);
    }
  }

  useEffect(()=>{
    fetchJobs()
    const storedCompanyToken = localStorage.getItem('companyToken');
    if(storedCompanyToken){
      setCompanyToken(storedCompanyToken);
    }
  },[]);
  useEffect(()=>{
    if(companyToken){
      fetchCompanyData();
    }
  },[companyToken]);

  const value = {
    searchFilter,
    setSearchFilter,
    isSearched,
    setIsSearched,
    jobs,
    setJobs,
    showRecruiterLogin,
    setShowRecruiterLogin,
    companyToken,setCompanyToken,
    companyData,setCompanyData,
    backendUrl,
    userData,setUserData,
    userApplications,setUserApplications,
    fetchUserData,fetchUserApplications,
    userDataLoading
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
