const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const modelProduct = new Schema({
    img: [{ type: String, default: '' }],
    name: { type: String, default: '' },
    price: { type: Number, default: 0 },
    slug: { type: String, default: '' },
    description: { type: String, default: '' },
    type: { type: Number, default: 0 },
    size: [
        {
            size: { type: String, required: true },
            quantity: { type: Number, required: true },
        },
    ],
});

module.exports = mongoose.model('products', modelProduct);
