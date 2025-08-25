const authController = require('express').Router(); 
const { TOKEN } = require('../constants/security.constants');
const guards = require('../middlewares/guards.middlewares');
const authService = require('../services/auth.service'); 
const gendersService = require('../services/genders.service'); 
const citiesService = require('../services/cities.service'); 
const { normalize } = require('../utils/error.utils');
const loginValidator = require('../validators/login.validator');
const registerValidator = require('../validators/register.validator'); 
const cookieParser = require('cookie-parser'); 

authController
    .post('/register', guards.isGuest(), registerValidator.validation(), async (req, res) => { 
        const registerData = req.body; 
        const errors = registerValidator.validate(req); 
            
        try { 
            if (!errors.isEmpty()) { 
                throw errors; 
            } 

            const userAuth = await authService.register(registerData); 
            res
                .status(201)
                .json(userAuth); 
        } catch (err) { 
            console.log(err); 
            res
                .status(401)
                .json({ error: err }); 
        } 
        
    }); 

authController
    .post('/login', guards.isGuest(), loginValidator.validation(), async (req, res) => { 

        const loginData = req.body; 
        const errors = loginValidator.validate(req); 
            
        try { 
            if (!errors.isEmpty()) { 
                throw errors; 
            } 

            const userAuth = await authService.login(loginData); 
            res
                .status(201)
                .json(userAuth); 
        } catch (err) { 
            console.log(err); 
            res
                .status(401)
                .json({ error: err }); 
        } 
        
    }); 

authController
    .post('/logout', guards.isAuth(), (req, res) => { 
        res
            .status(200)
            .json({ ok: true }); 
    });

module.exports = authController; 
