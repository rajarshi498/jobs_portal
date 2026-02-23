import React, { useState, useContext } from 'react';
import { JobCategories, JobLocations } from '../assets/assets'
import { toast } from 'react-toastify';
import axios from 'axios';
import { AppContext } from '../context/AppContext';

const AddJob = () => {
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobCategory, setJobCategory] = useState('Programming');
  const [jobLocation, setJobLocation] = useState('Bangalore');
  const [jobLevel, setJobLevel] = useState('Entry Level');
  const [salary, setSalary] = useState('');
  


  const { backendUrl, companyToken } = useContext(AppContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Validate required fields
    if (!jobTitle || !jobDescription || !salary) {
      toast.error('Please fill in all required fields');
      return;
    }

    const payload = {
      title: jobTitle,
      description: jobDescription,
      location: jobLocation,
      category: jobCategory,
      salary,
      level: jobLevel,
    };

    try {
      const { data } = await axios.post(
        `${backendUrl}/api/company/post-job`,
        payload,
        { headers: { token: companyToken } }
      );

      if (data.success) {
        toast.success(data.message || 'Job posted successfully');
        // Reset form
        setJobTitle('');
        setJobDescription('');
        setJobCategory('Programming');
        setJobLocation('Bangalore');
        setJobLevel('Entry Level');
        setSalary('');
      } else {
        toast.error(data.message || 'Failed to post job');
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message || 'Network error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex-1 p-4 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">Add New Job</h1>
          
          <div className="space-y-6">
            {/* Job Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Title
              </label>
              <input
                type="text"
                name="jobTitle"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Type here"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                required
              />
            </div>

            {/* Job Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Description
              </label>
              <textarea
                name="jobDescription"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Type here"
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors resize-vertical"
                required
              />
            </div>

            {/* Form Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Job Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <span className="flex items-center space-x-1">
                    <span>Job Category</span>
                  </span>
                </label>
                <select
                  name="jobCategory"
                  value={jobCategory}
                  onChange={(e) => setJobCategory(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                >
                  {JobCategories.map((category, index) => (
                    <option key={index} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              {/* Job Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <span className="flex items-center space-x-1">
                    <span>Job Location</span>
                  </span>
                </label>
                <select
                  name="jobLocation"
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                >
                  {JobLocations.map((location, index) => (
                    <option key={index} value={location}>{location}</option>
                  ))}
                </select>
              </div>

              {/* Job Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <span className="flex items-center space-x-1">
                    <span>Job Level</span>
                  </span>
                </label>
                <select
                  name="jobLevel"
                  value={jobLevel}
                  onChange={(e) => setJobLevel(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                >
                  <option value="Entry Level">Entry Level</option>
                  <option value="Mid Level">Mid Level</option>
                  <option value="Senior Level">Senior Level</option>
                  <option value="Lead Level">Lead Level</option>
                  <option value="Executive">Executive</option>
                </select>
              </div>
            </div>

            {/* Salary */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <span className="flex items-center space-x-1">
                  <span>Salary</span>
                </span>
              </label>
              <input
                type="number"
                name="salary"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="Enter salary (e.g., 80000)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                required
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-start">
              <button
                type="submit"
                className="bg-black text-white px-8 py-3 rounded-lg hover:bg-gray-800 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 outline-none transition-colors font-medium"
              >
                ADD JOB
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default AddJob;