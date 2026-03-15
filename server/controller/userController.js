import User from "../models/User.js"
import JobApplication from "../models/JobApplications.js"
import Job from "../models/Job.js"
import {v2 as cloudinary} from "cloudinary"
import fs from 'fs'
import {promises as fsp} from 'fs'

export const getUserData = async (req, res) => {
    const auth = (typeof req.auth === 'function') ? req.auth() : req.auth;
    // allow fallback user id via header for client token-based requests
    const fallbackUserId = req.headers['x-clerk-user-id'] || req.query.userId || req.body.userId;
    const userId = (auth && auth.userId) ? auth.userId : fallbackUserId;
    if(!userId){
        return res.status(401).json({success:false,message:"Not authenticated"});
    }
    try{
        let user = await User.findById(userId);
        
        // Fix existing resume URLs that have incorrect format
        if(user && user.resume && user.resume.includes('/image/upload/')){
            // Extract the public_id from the existing URL and fix it
            const publicIdMatch = user.resume.match(/\/([^/]+)\.[^.]+$/);
            if(publicIdMatch){
                const publicId = publicIdMatch[1];
                const correctUrl = user.resume.replace('/image/upload/', '/raw/upload/');
                user.resume = correctUrl;
                user.resume_public_id = publicId;
                await user.save();
                console.log('Fixed resume URL for user', userId, 'New URL:', correctUrl);
            }
        }
        if(!user){
            // Try to get user info from multiple sources
            const email = req.headers['x-clerk-user-email'] ||
                         auth?.sessionClaims?.email || 
                         auth?.sessionClaims?.email_addresses?.[0]?.email_address ||
                         req.body.email || 
                         req.query.email;
            const name = req.headers['x-clerk-user-name'] ||
                        auth?.sessionClaims?.name || 
                        auth?.sessionClaims?.firstName || 
                        auth?.sessionClaims?.full_name ||
                        'User';
            const image = req.headers['x-clerk-user-image'] ||
                         auth?.sessionClaims?.image_url || 
                         '';
            
            // If no email available, create user without email (will be updated via webhook or later)
            if(!email){
                console.log('⚠️ No email found for user', userId, 'creating partial user record');
                const userData = {
                    _id: userId,
                    email: `temp_${userId}@placeholder.com`, // Temporary email
                    name,
                    image,
                    resume: "",
                }
                user = await User.create(userData);
                console.log('✅ Created user with temporary email:', user._id);
            } else {
                const userData = {
                    _id: userId,
                    email,
                    name,
                    image,
                    resume: "",
                }
                user = await User.create(userData);
                console.log('✅ Created user in database:', user._id, user.email);
            }
        }
        res.json({success:true,user})
    }catch(error){
        console.error('❌ getUserData error:', error);
        res.status(500).json({success:false,message:error.message})
    }

}

export const applyForJob = async (req, res) => {
    const {jobId} = req.body;
    const auth = (typeof req.auth === 'function') ? req.auth() : req.auth;
    const fallbackUserId = req.headers['x-clerk-user-id'] || req.body.userId || req.query.userId;
    const userId = (auth && auth.userId) ? auth.userId : fallbackUserId;
    if(!userId){
        return res.status(401).json({success:false,message:"Not authenticated"});
    }
    try{
        const isAlreadyApplied = await JobApplication.find({jobId,userId});
        if(isAlreadyApplied.length>0){
            return res.json({success:false,message:"User has already applied for this job"})
        }
        const jobData = await Job.findById(jobId);
        if(!jobData){
            return res.json({success:false,message:"Job not found"})
        }

        await JobApplication.create({
            companyId: jobData.companyId,
            userId: userId,
            jobId: jobId,
            dates: Date.now(),
        })
        res.json({success:true,message:"Job application successful"})
    }catch(error){
        res.json({success:false,message:error.message})
    }


}

export const getUserJobApplications = async (req, res) => {
    try{
        const auth = (typeof req.auth === 'function') ? req.auth() : req.auth;
        const fallbackUserId = req.headers['x-clerk-user-id'] || req.body.userId || req.query.userId;
        const userId = (auth && auth.userId) ? auth.userId : fallbackUserId;
        if(!userId){
            return res.status(401).json({success:false,message:"Not authenticated"});
        }
        const applications = await JobApplication.find({userId})
        .populate('companyId','name email image')
        .populate('jobId','title description location salary level category')
        .exec();
        if(!applications){
            return res.json({success:false,message:" No job Applications found"})
        }
        return res.json({success:true,applications})



    }catch(error){
        res.json({success:false,message:error.message})

    }

}

export const updateUserResume = async (req,res) =>{
    try{
        const auth = (typeof req.auth === 'function') ? req.auth() : req.auth;
        const fallbackUserId = req.headers['x-clerk-user-id'] || req.body.userId || req.query.userId;
        const userId = (auth && auth.userId) ? auth.userId : fallbackUserId;
        if(!userId){
            return res.status(401).json({success:false,message:"Not authenticated"});
        }
        console.log('updateUserResume called. userId:', userId, 'headers:', {
            authPresent: !!auth,
            hasFallback: !!fallbackUserId
        });
        const resumeFile = req.file;
        if(!resumeFile){
            return res.status(400).json({success:false,message:"No resume file provided"});
        }

        const userData = await User.findById(userId);
        if(!userData){
            return res.status(404).json({success:false,message:'User not found'});
        }

        // Delete old resume from Cloudinary if it exists
        if(userData.resume_public_id){
            try{
                await cloudinary.uploader.destroy(userData.resume_public_id, { resource_type: 'raw' });
                console.log('Deleted old resume from Cloudinary:', userData.resume_public_id);
            }catch(e){
                console.warn('Failed to delete old resume:', e.message);
            }
        }

        // Upload new resume as raw resource (required for PDFs)
        const resumeUpload = await cloudinary.uploader.upload(resumeFile.path, { 
            resource_type: 'raw', // Critical: PDFs must be uploaded as raw
            folder: 'resumes', // Organize files in a folder
            use_filename: true,
            unique_filename: true
        });
        
        // Save the new resume info
        userData.resume_public_id = resumeUpload.public_id;
        userData.resume = resumeUpload.secure_url;
        await userData.save();
        
        console.log('Resume uploaded successfully:', {
            public_id: resumeUpload.public_id,
            url: resumeUpload.secure_url,
            resource_type: resumeUpload.resource_type
        });
                await userData.save();
                // remove temp file
                try{
                    if(resumeFile.path){
                        await fsp.unlink(resumeFile.path);
                    }
                }catch(e){
                    console.warn('Failed to remove temp resume file', e.message);
                }
        res.json({success:true,message:"Resume updated successfully"})

    }catch(error){
        res.json({success:false,message:error.message})

    }

}

export const getResumeInfo = async (req, res) => {
    try{
        const auth = (typeof req.auth === 'function') ? req.auth() : req.auth;
        const fallbackUserId = req.headers['x-clerk-user-id'] || req.query.userId || req.body.userId;
        const userId = (auth && auth.userId) ? auth.userId : fallbackUserId;
        const queryUserId = req.query.userId;
        const finalUserId = userId || queryUserId;
        if(!finalUserId){
            return res.status(401).json({success:false,message:'Authentication required'});
        }
        const user = await User.findById(finalUserId).select('resume resume_public_id');
        if(!user || !user.resume){
            return res.status(404).json({success:false,message:'Resume not found'});
        }
        return res.json({success:true, resume: user.resume, resume_public_id: user.resume_public_id});
    }catch(error){
        console.error('getResumeInfo error:', error);
        return res.status(500).json({success:false,message:error.message});
    }
}

export const serveResume = async (req, res) => {
    try{
        // Get userId from multiple sources including query params for direct URL access
        const auth = (typeof req.auth === 'function') ? req.auth() : req.auth;
        const fallbackUserId = req.headers['x-clerk-user-id'] || req.query.userId || req.body.userId;
        const userId = (auth && auth.userId) ? auth.userId : fallbackUserId;
        
        // If no userId from auth or headers, check if it's in query params
        const queryUserId = req.query.userId;
        const finalUserId = userId || queryUserId;
        
        if(!finalUserId){
            return res.status(401).json({success:false,message:"Authentication required. Please login to view resume."});
        }
        
        const user = await User.findById(finalUserId);
        if(!user || !user.resume){
            return res.status(404).json({success:false,message:'Resume not found'});
        }
        
        let resumeUrl = user.resume;
        console.log('Serving resume for user:', finalUserId, 'URL:', resumeUrl);
        
        // If it's a broken image URL, try to fix it or use backend proxy
        if(resumeUrl.includes('/image/upload/') && resumeUrl.includes('.pdf')){
            // For broken URLs, we'll fetch the file and serve it ourselves
            const axios = (await import('axios')).default;
            try {
                const response = await axios.get(resumeUrl, {
                    responseType: 'stream',
                    timeout: 10000
                });
                
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader('Content-Disposition', 'inline; filename="resume.pdf"');
                res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
                response.data.pipe(res);
                return;
            } catch(error) {
                console.error('Failed to fetch PDF from Cloudinary:', error.message);
                return res.status(404).json({success:false,message:'Resume file not accessible'});
            }
        }
        
        // For properly uploaded files, redirect to Cloudinary
        res.redirect(resumeUrl);
    }catch(error){
        console.error('serveResume error:', error);
        return res.status(500).json({success:false,message:error.message});
    }
}