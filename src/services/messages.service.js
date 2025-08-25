const { PAGINATION } = require('../constants/messages.constants');
const messagesController = require('../controllers/messages.controller');
const Message = require('../models/Message'); 
const paginationUtils = require('../utils/pagination.utils');
const userUtils = require('../utils/user.utils');

module.exports = { 
    add: (messageData, sourceUserId, targetUserId) => { 
        const { content } = messageData; 

        return Message.create({
            content: content, 
            sendDate: Date.now(), 
            sender: sourceUserId, 
            receiver: targetUserId 
        }); 

    }, 

    delete: (messageId) => {

    }, 

    getAll: () => {

    }, 

    getById: (messageId) => {

    }, 

    getPaginated: async (messagesToGet, userId, pageNumberValue, messagesPerPageCountValue) => { 
        // Values are parsed when not undefined 
        // and set to default when undefined 
        const pageNumber = pageNumberValue 
            ? Number(pageNumberValue) 
            : PAGINATION.PAGE_NUMBER; 
        const messagesPerPageCount = messagesPerPageCountValue 
            ? Number(messagesPerPageCountValue) 
            : PAGINATION.MESSAGES_PER_PAGE_COUNT; 

        let messages = queryMessagesToGet(messagesToGet, userId) 
            .populate('sender receiver', '_id firstName lastName imageUrl') 
            .sort({ sendDate: -1 }); 
        const messagesCount = await queryMessagesToGet(messagesToGet, userId)
            .countDocuments(); 
        const paginatedMessages = await paginationUtils.getPaginated(messages, messagesCount, pageNumber, messagesPerPageCount); 
        paginatedMessages.elements.forEach(message => {
            message.sender = userUtils.mapUser(message.sender); 
            message.receiver = userUtils.mapUser(message.receiver); 
        }); 

        return paginatedMessages; 

    }, 

    getReceived: (userId) => {

    }, 

    getUnread: (userId) => {

    }, 

    getConversation: async (currentUserId, otherUserId) => { 
        const messages = await queryConversation(currentUserId, otherUserId) 
            .select('content sendDate sender') 
            .populate('sender', '_id firstName lastName imageUrl')
            .sort({ sendDate: -1 });  

        messages.forEach(message => {
            message.sender = userUtils.mapUser(message.sender); 
        }); 

        return messages; 
    }, 

    updateReadDate: (currentUserId, otherUserId) => { 
        let messages = queryConversation(currentUserId, otherUserId); 
        return messages.updateMany({ receiver: currentUserId, readDate: undefined }, { readDate: new Date(Date.now()) }); 
    }
    
} 

function queryConversation(currentUserId, otherUserId) {
    return Message.find({
        $or: [ 
            { 
                $and: [ 
                    { sender: currentUserId }, 
                    { receiver: otherUserId } 
                ] 
            }, 
            {
                $and: [ 
                    { sender: otherUserId }, 
                    { receiver: currentUserId } 
                ] 
            }
        ]
    }); 

}

function queryMessagesToGet(messagesToGet, userId) {
    let messages = Message.find({}); 

    if (messagesToGet === 'sent') { 
        messages = messages.where({ sender: userId }); 
    } 

    if (!messagesToGet || messagesToGet === 'received') { 
        messages = messages.where({ receiver: userId }); 
    } 

    return messages; 
}
