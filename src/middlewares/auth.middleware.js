const userUtils = require('../utils/user.utils'); 

module.exports = { 
    auth: () => { 
        return (req, res, next) => { 
            const token = req.cookies[TOKEN.AUTH_COOKIE_NAME]; 

            // No token 
            if (token === undefined) { 
                return next(); 
            } 

            // Removes 'Bearer' from header token string 
            const tokenCode = token.split(' ').at(1); 

            try { 
                // Token valid 
                const user = userUtils.verifyToken(tokenCode); 

                req.user = user; 
                res.locals.user = user; 

                next(); 
            } catch (err) { 
                // Token not valid 
                res.clearCookie(TOKEN.AUTH_COOKIE_NAME); 
                res.redirect('/auth/login'); 
            }

        };  
    }

}; 