const usersController = require('express').Router(); 
const { PAGINATION, USER_LIKE_POST_RESPONSE_CODE } = require('../constants/users.constants');
const guards = require('../middlewares/guards.middlewares');
const usersService = require('../services/users.service'); 
const gendersService = require('../services/genders.service'); 
const citiesService = require('../services/cities.service'); 
const errorUtils = require('../utils/error.utils'); 

usersController 
    .get('/', async (req, res) => { 
        const userId = req.user?.id; 
        let query = req.query;  
        const { pageNumber, usersPerPageCount, ...filter } = req.query; 

        let paginationData = await usersService.getPaginated(userId, query); 

        res.json(paginationData); 
    }); 

usersController 
    .get('/:userId/profile', async (req, res) => { 
        const userId = req.params.userId; 
        const userData = await usersService.getProfile(userId);  

        res.json(userData); 
    }); 

// usersController 
//     .get('/edit', async (req, res) => { 
//         const userId = req.user.id; 
//         const updateData = await usersService.getById(userId);  

//         const genders = await gendersService.getAll(); 
//         const cities = await citiesService.getAll(); 

//         res.json({ updateData, genders, cities }); 
//     }) 
//     .post('/edit', async (req, res) => { 
//         const userId = req.user.id; 
//         const updateData = req.body; 

//         try { 
//             const updateSuccess = await usersService.update(userId, updateData); 
//             res.redirect(`/users/${userId}/profile`); 
//         } catch (err) { 
//             res.render('users/edit', { updateData, errors: errorUtils.normalize(err) }); 
//         }

        
//     });

// usersController
//     .post('/like', async (req, res) => { 
//         const userId = req.user.id; 
//         const otherUserId = req.body['user-id']; 

//         await usersService.toggleLike(userId, otherUserId); 

//         res.sendStatus(USER_LIKE_POST_RESPONSE_CODE); 
        
//     }); 

module.exports = usersController; 
