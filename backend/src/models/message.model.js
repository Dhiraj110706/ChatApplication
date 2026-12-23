import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    senderId : {
        type:String,
        ref : 'User',
        required : true 
    },
    recieverId:{
        type:String,
        ref : 'User',
        required : true 
    },
    text : {
        type:String
    },
    image :{
        type : String 
    },
    video :{
        type : String
    }

},{timestamps:true})

const Message = mongoose.model('Message',messageSchema)

export default Message ;