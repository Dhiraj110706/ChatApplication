import { hasImageKitConfig, uploadChatMedia } from "../lib/imagekit.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";

export async function getUserForSidebar(req,res) {
    try {
        const loggedInUserID = req.user._id ;

        const filteredUsers = await User.find({_id:{$ne :loggedInUserID}}).select('-clerkId')

        res.status(200).json(filteredUsers);
    } catch (error) {
        console.error("Error in getUserForSidebar:",error.messsage)
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function getConversationsForSidebar(req,res) {
    try {
        const loggedInUserID = req.user._id ;

        const conversations = await Message.aggregate([
            // keep only the messsages I sent or received;
            {$match : {$or : [{senderId : loggedInUserID} , {receiverId : loggedInUserID}]}},
            // collapse them into one row per chat partner , noting our latest message time .
            {
                $group:{
                    // the other persons on the message (not me)
                    _id : {$cond:[{$eq:["$senderId",loggedInUserID]},"$receiverId","$senderId"]},
                    lastMessageAt : {$max: "$createdAt"},
                }
            },
            // put the most recent conversations at the top.
            {$sort : {lastMessageAt : -1}},
            // look up each partner's user profile (comes back as an array)
            {$lookup : {from :'users' , localField : "_id" ,foreignField:"_id",as:"user"}},
            // pull that profile out of the array and make it the document
            {$replaceRoot :{newRoot :{first:"user"}}},
            // hide the private clerkId field from the result 
            {$project :{clerkId:0}},
        ]);
        res.status(200).json(conversations)
    } catch (error) {
        console.error("Error in getConversationsForSidebar:",error.messsage)
        res.status(500).json({message:"Internal server error"})
    }    

}


export async function getMessages(req,res){
    try {
        const {id : userToChatId} = req.params
        const myId = req.user._id;

        const messages = await Message.find({
            $or : [
                {senderId : myId , receiverId : userToChatId},
                {senderId : userToChatId , receiverId : myId},

            ]
        }).sort({createdAt:1})

        res.status(200).json(messages);
    } catch (error) {
        console.error("Error in getMessages:",error.messsage)
        res.status(500).json({message:"Internal server error"})
    
    }
}

export async function sendMessage(req,res){
    try {
        const {text} = req.body ; 
        const {id:receiverId} = req.params ;
        const senderId = req.user._id; 

        let imageUrl ;
        let videoUrl ; 

        if(req.file){
            if(!hasImageKitConfig()){
                return res.status(500).json({message:"Media upload is not configured"});

                
            }
            const url = await uploadChatMedia(req.file);

            if(req.file.mimetype.startswith('video/')) videoUrl = url ;
            else imageUrl = url ;
        }

        const newMessage = new Message({
            senderId , 
            receiverId , 
            text ,
            image : imageUrl , 
            video : videoUrl ,

        })

        await newMessage.save()

        // realtime with socketio 

        const receiverSocketId = getReceiverSocketId(receiverId)

        // only send the message in realtime if user is online
        if(receiverSocketId){
            io.to(receiverSocketId).emit("newMessage",newMessage)
        }


        res.status(201).json(newMessage)
        
    } catch (error) {
        console.error("Error in sendtMessages:",error.messsage)
        res.status(500).json({message:"Internal server error"})
    
    }
}