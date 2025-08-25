const userUtils = require('../utils/user.utils'); 

module.exports = { 
    auth: () => { 
        return (req, res, next) => { 
            const token = req.header('authorization'); 

            // No token 
            if (token === undefined) { 
                return next(); 
            } 

            // Removes 'Bearer' from header token string 
            const tokenCode = token.split(' ').at(1); 

            try { 
                // Token valid 
                const user = userUtils.verifyToken(tokenCode); 

                // Attaches user data to request 
                req.user = user; 

                next(); 
            } catch (err) { 
                console.log(err); 

                // Token not valid 
                res
                    .status(401)
                    .send({ message: 'Authorization failed' }); 
            }

        };  
    }

}; 