import React, { useContext,useRef } from 'react'
import { assets } from '../assets/assets'
import { AppContext } from '../context/AppContext'

const Hero = () => {
    const {setSearchFilter,setIsSearched} = useContext(AppContext);
    const titleRef= useRef(null);
    const locationRef= useRef(null);
    const onSearch=()=>{
        setSearchFilter({
            title:titleRef.current.value,
            location: locationRef.current.value
        })
        setIsSearched(true);
        console.log({
            title:titleRef.current.value,
            location: locationRef.current.value
        })
    }
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            onSearch();
        }
    }
  return (

    <div className='container 2xl:px-2 mx-auto my-10'>
                <div className='bg-gradient-to-r from-purple-800 to-purple-950 text-white py-16 text-center mx-2 rounded-xl'>
                        <h2 className='text-2xl md:text-3xl lg:text-4xl font-medium mb-4'>Over 10,000+ jobs to apply</h2>
                        <p className='mb-8 max-w-xl mx-auto text-sm sm:text-base font-light px-5'>Lorem ipsum dolor sit amet consectetur adipisicing eiente.</p>

                        {/* Centered search bar (similar structure to previous layout) */}
                        <div className='mx-auto w-full max-w-3xl'>
                            <div className='bg-white rounded-full shadow-sm overflow-hidden flex flex-col md:flex-row items-center text-gray-700'>
                                <div className='flex items-center gap-3 flex-1 min-w-0 px-4 py-3 md:py-2'>
                                    <img className='h-4 sm:h-5' src={assets.search_icon}  alt="search"/>
                                    <input type="text" placeholder='Search for jobs' className='text-sm sm:text-base p-2 rounded outline-none w-full bg-transparent' ref={titleRef} onKeyDown={handleKeyDown} />
                                </div>

                                <div className='hidden md:block h-8 w-px bg-gray-200' />

                                <div className='flex items-center gap-3 flex-1 min-w-0 px-4 py-3 md:py-2 border-t md:border-t-0 md:border-l border-gray-100 md:border-gray-200'>
                                    <img className='h-4 sm:h-5' src={assets.location_icon} alt="location" />
                                    <input type="text"  placeholder='Location' className='text-sm sm:text-base p-2 rounded outline-none w-full bg-transparent' ref={locationRef} onKeyDown={handleKeyDown} />
                                </div>

                                <div className='px-4 py-3 md:py-2 w-full md:w-auto'>
                                    <button onClick={onSearch} className='bg-blue-600 px-6 py-2 rounded-full text-white w-full md:w-auto'>Search</button>
                                </div>
                            </div>
                        </div>
                </div>

        <div className='border border-gray-300 shadow-md mx-2 mt-5 p-4 sm:p-6 rounded-md'>
            <div className="flex flex-wrap items-center justify-center gap-4">
                <p className='font-medium w-full text-center sm:w-auto'>Trusted by</p>
                <img src={assets.microsoft_logo} className='h-6 ' alt="microsoft" />
                <img src={assets.walmart_logo} className='h-6' alt="walmart" />
                <img src={assets.accenture_logo} className='h-6 ' alt="accenture" />
                <img src={assets.adobe_logo} className='h-6' alt="adobe" />
                <img src={assets.amazon_logo} className='h-6 ' alt="amazon" />
                <img src={assets.samsung_logo} className='h-6 ' alt="samsung" />
            </div>

        </div>
    </div>

  )
}

export default Hero
