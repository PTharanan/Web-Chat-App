import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            require: true
        },
        receiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            require: true
        },
        text: {
            type: String,
            require: true,
            minlength: [1, "Message cannot be empty"],
            maxlength: [2000, "Message cannot exceed 2000 characters"],
        },
        image: {
            type: String,
        },
    },
    { timestamps: true }
)

export default mongoose.model("Message", messageSchema)
