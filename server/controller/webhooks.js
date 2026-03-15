import {Webhook} from "svix";
import User from '../models/User.js'

export const ClerkWebhooks = async (req,res)=>{
    try{
        // Check if webhook secret is configured
        if(!process.env.CLERK_WEBHOOK_SECRET){
            console.error('❌ CLERK_WEBHOOK_SECRET is not configured in .env file');
            return res.status(500).json({success: false, message: 'Webhook secret not configured'});
        }
        
        const whook=new Webhook(process.env.CLERK_WEBHOOK_SECRET);
        
        // Convert raw body to string for verification
        const payload = req.body.toString();
        
        await whook.verify(payload,{
            "svix-id" :req.headers["svix-id"],
            "svix-timestamp" : req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"]
        })
        
        const {data,type} = JSON.parse(payload);
        console.log('Webhook received:', type, 'for user:', data.id);
        switch(type){
            case 'user.created' :{
                const email = data.email_addresses?.[0]?.email_address;
                if(!email){
                    console.log('⚠️ webhook user.created missing email for id', data.id);
                    res.json({});
                    break;
                }
                const userData = {
                    _id : data.id,
                    email,
                    name: (data.first_name || '') + " " + (data.last_name || ''),
                    image: data.image_url,
                    resume: "",
                }
                const createdUser = await User.create(userData);
                console.log('✅ User created in database:', createdUser._id, createdUser.email);
                res.json({})
                break;


            }
            case 'user.updated' :{
                const email = data.email_addresses?.[0]?.email_address;
                const userData = {};
                if(email) userData.email = email;
                if(data.first_name || data.last_name) {
                    userData.name = (data.first_name || '') + " " + (data.last_name || '');
                }
                if(data.image_url) userData.image = data.image_url;
                
                if(Object.keys(userData).length > 0){
                    await User.findByIdAndUpdate(data.id, userData);
                }
                res.json({})
                break;
                
            }
            case 'user.deleted' :{
                await User.findByIdAndDelete(data.id)
                res.json({})
                break;
                
            }
            default:
                break;
        }

    }catch(error){
        console.error('❌ Webhook error:', error.message);
        console.error('Full error:', error);
        res.status(400).json({success: false, message: 'WebHook Error'});

    }
}
