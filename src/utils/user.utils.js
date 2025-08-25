const User = require('../models/User'); 
const { TOKEN } = require('../constants/security.constants'); 
const jwt = require('jsonwebtoken'); 

module.exports = {
    userExistsByEmail: async (email) => {
        const user = await User.findOne({ email: email }); 
        return user !== null; 
    },  
    
    getUserByEmail: (email) => {
        return User.findOne({ email: email }); 
    },  

    getResponse: (user, token) => { 
        return { 
            id: user._id, 
            userName: user.userName, 
            imageUrl: user.imageUrl, 
            token
        }; 
    }, 
    
    generateToken: (user) => { 
        const payload = {
            id: user._id, 
            email: user.email 
        }; 
    
        const token = jwt.sign(payload, TOKEN.SECRET_KEY); 
    
        return token; 
    }, 

    verifyToken: (token) => { 
        const user = jwt.verify(token, TOKEN.SECRET_KEY); 
        return user; 

    }, 

    mapUser: (user = {}) => { 
        // User props to keep when set 
        const keys = [
            'userName', 
            'imageUrl', 
            'description', 
            'interests', 
            'lookingFor', 
            'age', 
            'gender', 
            'city'
        ]; 

        let mappedUser = {
            id: user._id 
        }; 

        // Getting keys and setting mapped user keys
        keys.forEach(key => { 
            if (user[key] !== undefined) { 
                mappedUser[key] = user[key]; 
            }
        });  

        return mappedUser; 

    }
}; 
