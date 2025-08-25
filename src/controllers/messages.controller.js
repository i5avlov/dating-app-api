const messagesController = require('express').Router(); 
const guards = require('../middlewares/guards.middlewares');
const messagesService = require('../services/messages.service');
const usersService = require('../services/users.service'); 

messagesController
    .get('/users/:userId/conversation', guards.isAuth(), async (req, res) => { 
        const currentUserId = req.user.id; 
        const partnerUserId = req.params.userId; 

        if (currentUserId === partnerUserId) { 
            return res
                .status(401)
                .json({ message: 'You are trying to send message to yourself' }); 
        } 

        const partnerData = await usersService.getConversationPartnerById(partnerUserId); 
        await messagesService.updateReadDate(currentUserId, partnerUserId); 
        const messages = await messagesService.getConversation(currentUserId, partnerUserId);  

        res.json({ messages, partnerData }); 
    }) 
    .post('/users/:userId/conversation', guards.isAuth(), async (req, res) => { 
        const sourceUserId = req.user.id; 
        const targetUserId = req.params.userId; 
        const messageData = req.body; 

        await messagesService.add(messageData, sourceUserId, targetUserId); 

        res.redirect(`/messages/users/${targetUserId}/conversation`); 
        
    }); 

messagesController
    .get('/', guards.isAuth(), async (req, res) => { 
        const { messagesToGet, pageNumber, messagesPerPageCount } = req.query; 
        const currentUserId = req.user.id; 

        const messagesData = await messagesService.getPaginated(messagesToGet, currentUserId, pageNumber, messagesPerPageCount); 

        res.json(messagesData); 
    }) 
    .post('/', guards.isAuth(), async (req, res) => { 
        let { messagesToGet, messagesPerPageCount } = req.body; 

        res.redirect(`/messages?messagesToGet=${messagesToGet}&pageNumber=1&messagesPerPageCount=${messagesPerPageCount}`); 
    }); 

module.exports = messagesController; 
