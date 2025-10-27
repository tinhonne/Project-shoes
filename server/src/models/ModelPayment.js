const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const modelPayment = new Schema({
    products: [
        {
            idProduct: { type: String, default: '' },
            nameProduct: { type: String, default: '' },
            quantity: { type: Number, default: 0 },
            price: { type: Number, default: 0 },
            size: { type: Number, default: 0 },
            img: { type: String, default: '' },
            type: { type: Number, default: 0 },
        },
    ],
    sumprice: { type: Number, default: 0 },
    status: {
        type: String,
        enum: ['Đang xử lý', 'Đang chuẩn bị hàng', 'Đã giao hàng', 'Đã hủy'],
        default: 'Đang xử lý',
    },
    trangthai: { type: Boolean, default: false },
    phone: { type: Number, default: 0 },
    user: { type: String, default: '' },
    address: { type: String, default: '' },
    username: { type: String },
    nameCoupon: { type: String, default: '' },
});

module.exports = mongoose.model('payment', modelPayment);
