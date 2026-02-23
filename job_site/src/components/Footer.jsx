import React from 'react'
import { assets } from '../assets/assets'

const Footer = () => {
  return (
    <div className='container px-4 2xl:px-20 mx-auto flex items-center justify-between gap-4 py-3 mt-2  mt-20'>
        <img width={160} src={assets.logo}/>
        <p className='flex items-center pl-4 text-sm text-gray-500 max-sm:hidden'>Copyright rd.dev | All right reserved.</p>
        <div className='flex gap-2.5'>
            <img src={assets.facebook_icon} width={38} alt="" />
            <img src={assets.twitter_icon} width={38} alt="" />
            <img src={assets.instagram_icon} width={38} alt="" />
        </div>

    </div>
  )
}

export default Footer


