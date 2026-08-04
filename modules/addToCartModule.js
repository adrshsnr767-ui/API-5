const mongoose = require('mongoose');

const addToCartSchema = new mongoose.Schema({
    userId:{
        type : mongoose.Schema.Types.ObjectId,
        ref:'user'
    },
      productId:{
        type : mongoose.Schema.Types.ObjectId,
        ref:'product'
    },
    quantity:{
        type:Number,
        default:1
    }
    


})
const AddToCart = mongoose.model('addToCart',addToCartSchema);
module.exports = AddToCart;