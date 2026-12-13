import Message from "../Model/messageSchema.js"
import User from "../Model/userSchema.js"
import ApiResponse from "../utils/ApiResponse.js"
import mongoose from "mongoose";
import cloudinary from "../utils/cloudinary.js";
import { getReceiverSocketId, io } from "../utils/socket.js";

// Send message  to a specific user
export const sendMessage = async (req, res) => {
    try {
        const { text, image } = req.validatedData;
        const { id: receiverId } = req.params;
        const senderId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(receiverId)) {
            return res.status(400).json(new ApiResponse(400, "Invalid receiver ID format"));
        }

        if (senderId.toString() === receiverId.toString()) {
            return res.status(400).json(new ApiResponse(400, "Cannot send message to yourself"))
        }

        const reciverExist = await User.exists({ _id: receiverId });

        if (!reciverExist) {
            return res.status(404).json(new ApiResponse(404, "Reciver not found"))
        }

        const uploadResponse = image
            ? await cloudinary.uploader.upload(image)
            : null;
        const newMessage = new Message({
            senderId,
            receiverId,
            text,
            image: uploadResponse?.secure_url
        })
        await newMessage.save();

        const receiverSocketId = getReceiverSocketId(receiverId)
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage)
        }

        res.status(201).json(new ApiResponse(201, "Messages successfully send", newMessage))
    } catch (error) {
        console.error(`MessageController sendMessge error: ${error.message}`)
        res.status(500).json(new ApiResponse(500, "Server error"))
    }
}

export const getAllContacts = async (req, res) => {
    try {
        const loggedInUserId = req.user.id;
        const filteredUsers = await User.find({ _id: { $ne: loggedInUserId } }).select("-password")
        res.status(200).json(new ApiResponse(200, "Successfully getAllContacts", filteredUsers))

    } catch (error) {
        console.error(`MessageController getAllContacts error: ${error.message}`)
        res.status(500).json(new ApiResponse(500, "Server error"))
    }
}

export const getMessagesByUserId = async (req, res) => {
    try {
        const myId = req.user.id;
        const { id: userToChatId } = req.params;
        const message = await Message.find({
            $or: [
                { senderId: myId, receiverId: userToChatId },
                { senderId: userToChatId, receiverId: myId }
            ]
        }).sort({ createdAt: 1 })
        res.status(200).json(new ApiResponse(200, "Successfully get Messages", message))
    } catch (error) {
        console.error(`MessageController getMessagesByUserId error: ${error.message}`)
        res.status(500).json(new ApiResponse(500, "Server error"))
    }
}

export const getChatPartners = async (req, res) => {
    try {
        const loggedInUserId = req.user.id;
        const message = await Message.find({
            $or: [{ senderId: loggedInUserId }, { receiverId: loggedInUserId }],
        });
        const chatPartnerIds = [
            ...new Set(
                message.map((msg) =>
                    msg.senderId.toString() === loggedInUserId.toString()
                        ? msg.receiverId.toString()
                        : msg.senderId.toString()
                )
            )
        ];
        const chatPartners = await User.find({ _id: { $in: chatPartnerIds } }).select("-password")
        res.status(200).json(new ApiResponse(200, "Successfully get chatPartners", chatPartners))
    } catch (error) {
        console.error(`MessageController getChatPartners error: ${error.message}`)
        res.status(500).json(new ApiResponse(500, "Server error"))
    }
}