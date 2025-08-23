const { Schema, model, Types } = require('mongoose'); 

const userSchema = new Schema({
    firstName: String, 
    lastName: String, 
    email: String, 
    imageUrl: String, 
    description: String, 
    interests: String, 
    lookingFor: String, 
    gender: String, 
    dateOfBirth: Date, 
    city: String, 
    dateOfJoin: Date, 
    password: String, 
    likesUsers: [{
        type: Types.ObjectId, 
        ref: 'User' 
    }] 
}); 

// Gets full user name
userSchema.virtual('userName').get(function() {
    return `${this.firstName} ${this.lastName}`; 
}); 

// Gets user age based on user birthdate 
userSchema.virtual('age').get(function() {
    const now = new Date(Date.now()); 
    const birthdate = new Date(this.dateOfBirth); 

    let age = now.getFullYear() - birthdate.getFullYear(); 
    const yearsAgo = new Date(Date.now()); 
    yearsAgo.setFullYear(now.getFullYear() - age); 
    if (yearsAgo.getMonth() < birthdate.getMonth() 
        || (birthdate.getMonth() === yearsAgo.getMonth() && yearsAgo.getDate() < birthdate.getDate())) { 
            age -= 1; 
    } 

    return age; 
}); 

// Attaches virtual properties to model object 
userSchema.set('toObject', { getters: true }); 

const User = model('User', userSchema); 

module.exports = User; 
