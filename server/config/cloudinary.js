import {v2 as cloudinary} from 'cloudinary'
const connectCloudinary = async () =>{
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_SECRET_KEY
    })
    // debug log to ensure values are loaded (don't log secrets)
    console.log('Cloudinary configured. cloud_name=', !!process.env.CLOUDINARY_NAME, 'api_key=', !!process.env.CLOUDINARY_API_KEY);
}

export default connectCloudinary

