const { PASSWORD } = require('../constants/security.constants'); 
const ValidationError = require('../errors/ValidationError');
const User = require('../models/User'); 
const bcrypt = require('bcrypt'); 
const userUtils = require('../utils/user.utils'); 


module.exports = {
    register: async (registerData) => { 
        const { 
            firstName, lastName, email, imageUrl, description, interests, lookingFor, dateOfBirth, gender, city, password 
        } = registerData; 

        // User exists 
        if (await userUtils.userExistsByEmail(email)) { 
            throw new ValidationError('email', 'User exists'); 
        }

        // Hashing password 
        const hashedPassword = await bcrypt.hash(password, PASSWORD.HASH_ROUNDS); 

        const user = await User.create({ 
            firstName, lastName, email, imageUrl, description, interests, lookingFor, dateOfBirth, gender, city, password: hashedPassword 
        }); 

        // Generating authentication  token
        const token = userUtils.generateToken(user); 

        return { 
            id: user._id, 
            userName: user.userName, 
            token
        }; 

    }, 

    login: async (loginData) => { 
        const { email, password } = loginData; 

        // Get user by email 
        const user = await userUtils.getUserByEmail(email); 
        // If user exists, get saved password and compare with posted password 
        const passwordMatch = user !== null && await bcrypt.compare(password, user.password); 

        // No user or password does not match 
        if (user === null || passwordMatch === false) { 
            throw new ValidationError('login', 'Email or password error'); 
        } 

        // Generating authentication token 
        const token = userUtils.generateToken(user); 

        return { 
            id: user._id, 
            userName: user.userName, 
            token: token 
        }; 
    }
}; 
