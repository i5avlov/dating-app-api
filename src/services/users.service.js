const User = require('../models/User'); 
const pagination = require('../utils/pagination.utils'); 
const { PAGINATION } = require('../constants/users.constants'); 
const citiesService = require('./cities.service');
const gendersService = require('./genders.service');
const ValidationError = require('../errors/ValidationError'); 
const userUtils = require('../utils/user.utils');

module.exports = { 
    getAll: () => { 
        return User.find({}); 
    }, 

    getPaginated: async (userId, query) => { 
        let { pageNumber, usersPerPageCount, ...filter } = query; 

        // Values are parsed when not undefined and set to default when undefined 
        pageNumber = pageNumber ? Number(pageNumber) : PAGINATION.PAGE_NUMBER; 
        usersPerPageCount = usersPerPageCount ? Number(usersPerPageCount) : PAGINATION.USERS_PER_PAGE_COUNT; 

        let usersQuery = filterUsers(filter)
            .select('_id firstName lastName description imageUrl dateOfBirth city gender'); 
        let usersCount = await filterUsers(filter)
            .countDocuments(); 

        if (userId) {
            // Query of all users except current user 
            usersQuery = usersQuery 
                .where('_id')
                .ne(userId); 
            // Get all users count except current user 
            usersCount = usersCount - 1; 
        }

        const paginatedUsers = await pagination.getPaginated(usersQuery, usersCount, pageNumber, usersPerPageCount ); 
        paginatedUsers.elements = paginatedUsers.elements.map(user => userUtils.mapUser(user)); 

        return paginatedUsers; 
        
    }, 

    getProfile: async (userId) => { 
        const user = await User
            .findById(userId) 
            .select('_id firstName lastName description imageUrl interests lookingFor dateOfBirth gender city'); 

        return userUtils.mapUser(user); 
    }, 

    getUserIdByEmail: async (email) => { 
        const user = await User.findOne({ email: email }); 
        return user._id; 
    }, 

    getConversationPartnerById: async (partnerId) => { 
        const partnerUser = await User.findById(partnerId)
            .select('firstName lastName imageUrl dateOfBirth city'); 

        return userUtils.mapUser(partnerUser); 
    }, 

    toggleLike: async (currentUserId, otherUserId) => { 
        const user = await User.findById(currentUserId); 
        
        if (user.likesUsers.includes(otherUserId)) { 
            user.likesUsers.pull(otherUserId); 
        } else {
            user.likesUsers.push(otherUserId); 
        } 

        await user.save(); 
    }, 

    getById: (userId) => { 
        if (userId === undefined) { 
            throw new Error('No user id provided'); 
        } 
        return User.findById(userId); 
    }, 

    update: async (userId, updateData) => { 
        const { username, imageUrl, description, dateOfBirth, gender, city } = updateData; 

        // City exists not
        if (false === await citiesService.existsByName(city)) { 
            throw new ValidationError('city', 'City does not exist'); 

        } 

        // Gender exists not 
        if (false === await gendersService.existsByName(gender)) { 
            throw new ValidationError('gender', 'Gender does not exist');

        } 

        return User.findByIdAndUpdate(userId, {
            username, imageUrl, description, dateOfBirth, gender, city
        }); 

    }, 
    
}; 

function filterUsers(filter = {}) { 
    let query = User.find({}); 

    if (filter.gender) { 
        query = query.where({ gender: filter.gender }); 
    } 

    if (filter.minAge) { 
        const maxDate = getDate(filter.minAge); 
        query = query.where({ dateOfBirth: { $lt: maxDate } }); 
    } 

    if (filter.maxAge) { 
        const minDate = getDate(filter.maxAge); 
        query = query.where({ dateOfBirth: { $gt: minDate } }); 
    } 

    if (filter.city) { 
        query = query.where({ city: filter.city }); 
    } 

    return query; 
} 

function getDate(age) {
    const now = new Date(Date.now()); 
    const yearAgo = now.getFullYear() - Number(age); 
    const dateAgo = new Date(Date.now()); 
    dateAgo.setFullYear(yearAgo, now.getMonth(), now.getDate()); 

    return dateAgo; 
}
