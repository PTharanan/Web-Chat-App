import express from "express"
import { auth } from "../middleware/authMiddleware.js"
import { getAllContacts, getMessagesByUserId, sendMessage, getChatPartners } from "../Controller/messageController.js"
import { validateMessageImage, validateMessageText } from "../validations/messageValidation.js"

const route = express.Router()

route.get("/contacts", auth, getAllContacts)
route.get("/chats", auth, getChatPartners)
route.get("/:id", auth, getMessagesByUserId)
route.post("/send/:id", auth, validateMessageText, validateMessageImage, sendMessage)

export default route