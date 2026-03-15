import Job from "../models/Job.js"
import mongoose from "mongoose"

export const getJobs = async (req,res) =>{
    try{
        const jobs = await Job.find({visible:true})
        .populate({path: 'companyId',select: '-password'})
        res.json({success:true, jobs})
    }catch(error){
        res.json({success:false ,message:error.message})

    }

}

export const getJobById = async(req,res)=>{
    try{
        const {id} = req.params;
        
        // Validate if id is a valid MongoDB ObjectId
        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({success:false,message:"Invalid job ID format"})
        }
        
        const job = await Job.findById(id).populate({path: 'companyId',select: '-password'})
        if(!job){
            return res.json({success:false,message:"Job not found"})


        }
        res.json({success:true,job})
    }catch(error){
        res.json({success:false,message:error.message})

    }

}