const messagesController = require('express').Router(); 
const guards = require('../middlewares/guards.middlewares');
const messagesService = require('../services/messages.service');
const usersService = require('../services/users.service'); 

messagesController 
    // Current user and another user messages exchanged 
    .get('/users/:userId', guards.isAuth(), async (req, res) => { 
        const sourceUserId = req.user.id; 
        const targetUserId = req.params.userId; 

        // User tries to send a message to self 
        if (sourceUserId === targetUserId) { 
            return res
                .status(400)
                .json({ error: { message: 'You are trying to send message to yourself' } }); 
        } 

        try { 
            // Partner user data 
            const partnerData = await usersService.getConversationPartnerById(targetUserId); 
            // Opening conversation marks all messages as read 
            await messagesService.updateReadDate(sourceUserId, targetUserId); 
            // Gets all messages exchanged 
            const messages = await messagesService.getConversation(sourceUserId, targetUserId);  

            res
                .status(200)
                .json({ messages, partnerData }); 
        } catch (err) { 
            console.log(err); 
            res
                .status(500)
                .json({ error: err }); 
        }
    }) 
    // Sending a message from current user to another user 
    .post('/users/:userId', guards.isAuth(), async (req, res) => { 
        const sourceUserId = req.user.id; 
        const targetUserId = req.params.userId; 
        const messageData = req.body; 

        try { 
            // Saves message and its sender/receiver 
            await messagesService.add(messageData, sourceUserId, targetUserId); 
            res
                .status(201)
                .redirect(`/messages/users/${targetUserId}`); 
        } catch (err) { 
            console.log(err); 
            res
                .status(500)
                .json({ error: err }); 

        }
        
    }); 

messagesController 
    // Gets all sent/received messages paginated for current user 
    .get('/', guards.isAuth(), async (req, res) => { 
        // Gets sent/received messages to load, page number, on page messages count from query string 
        const { messagesToGet, pageNumber, messagesPerPageCount } = req.query; 
        const currentUserId = req.user.id; 

        try { 
            const messagesData = await messagesService.getPaginated(messagesToGet, currentUserId, pageNumber, messagesPerPageCount); 
            res
                .status(200)
                .json(messagesData); 
        } catch (err) { 
            console.log(err); 
            res
                .status(500)
                .json({ error: err }); 
        }
    }); 

    // .post('/', guards.isAuth(), async (req, res) => { 
    //     let { messagesToGet, messagesPerPageCount } = req.body; 

    //     res.redirect(`/messages?messagesToGet=${messagesToGet}&pageNumber=1&messagesPerPageCount=${messagesPerPageCount}`); 
    // }); 

module.exports = messagesController; 
