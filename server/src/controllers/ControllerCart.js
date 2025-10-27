const modelCart = require('../models/ModelCart');
const modelUser = require('../models/ModelUser');
const modelCoupon = require('../models/coupon');

const { jwtDecode } = require('jwt-decode');

class ControllerCart {
    async AddToCart(req, res) {
        try {
            const token = req.cookies.Token;
            if (!token) {
                return res.status(401).json({ message: 'Không có token, vui lòng đăng nhập lại!' });
            }

            const decoded = jwtDecode(token);
            const { nameProduct, quantityProduct, priceProduct, imgProduct, size, type, idProduct } = req.body;

            if (!nameProduct || !quantityProduct || !priceProduct || !imgProduct || !size || !type) {
                return res.status(400).json({ message: 'Dữ liệu không đầy đủ!' });
            }

            const dataUser = await modelCart.findOne({ user: decoded.email });
            const dataUser2 = await modelUser.findOne({ email: decoded.email });

            if (dataUser) {
                const updatedCart = await modelCart.findOneAndUpdate(
                    { user: decoded.email },
                    {
                        $push: {
                            products: {
                                nameProduct: nameProduct,
                                quantity: quantityProduct,
                                price: priceProduct,
                                size: size,
                                img: imgProduct,
                                type: type,
                                idProduct: idProduct,
                            },
                        },
                        $inc: {
                            sumprice: priceProduct * quantityProduct,
                        },
                        $set: {},
                    },
                    { new: true },
                );

                if (updatedCart) {
                    return res.status(200).json({ message: 'Thêm Vào Giỏ Hàng Thành Công !!!' });
                }
            } else {
                const newCart = new modelCart({
                    products: [
                        {
                            nameProduct: nameProduct,
                            quantity: quantityProduct,
                            price: priceProduct,
                            size: size,
                            img: imgProduct,
                            type: type,
                            idProduct: idProduct,
                        },
                    ],
                    sumprice: priceProduct * quantityProduct,
                    user: decoded.email,
                    phone: dataUser2.phone,
                });

                await newCart.save();
                return res.status(200).json({ message: 'Thêm Vào Giỏ Hàng Thành Công !!!' });
            }
        } catch (err) {
            return res.status(500).json({ message: 'Có Lỗi Xảy Ra !!!', error: err.message });
        }
    }
    async GetCart(req, res) {
        const token = req.cookies;
        const decoded = jwtDecode(token.Token);
        modelCart.find({ user: decoded.email }).then((dataCart) => {
            return res.status(200).json(dataCart);
        });
    }
    async DeleteCart(req, res) {
        try {
            const token = req.cookies.Token;
            if (!token) {
                return res.status(401).json({ message: 'Không có token, vui lòng đăng nhập lại!' });
            }

            const decoded = jwtDecode(token);
            const { id } = req.body;

            if (!id) {
                return res.status(400).json({ message: 'ID sản phẩm không hợp lệ!' });
            }

            const cart = await modelCart.findOne({ user: decoded.email });

            if (cart) {
                const productIndex = cart.products.findIndex((product) => product._id.toString() === id);
                if (productIndex > -1) {
                    const removedProduct = cart.products[productIndex];

                    cart.sumprice -= removedProduct.price * removedProduct.quantity;

                    cart.products.splice(productIndex, 1);

                    await cart.save();

                    return res.status(200).json({ message: 'Xóa Sản Phẩm Thành Công !!!' });
                } else {
                    return res.status(404).json({ message: 'Sản phẩm không tồn tại trong giỏ hàng!' });
                }
            } else {
                return res.status(404).json({ message: 'Không tìm thấy giỏ hàng!' });
            }
        } catch (err) {
            return res.status(500).json({ message: 'Có Lỗi Xảy Ra !!!', error: err.message });
        }
    }

    async updateInfoCart(req, res) {
        const { name, phone, address, nameCoupon } = req.body;
        if (!name || !phone || !address) {
            return res.status(400).json({ message: 'Dữ liệu không đầy đủ' });
        }

        const token = req.cookies.Token;
        const decoded = jwtDecode(token);
        const dataUser = await modelCart.findOne({ user: decoded.email });
        if (dataUser) {
            const updatedCart = await modelCart.findOneAndUpdate(
                { user: decoded.email },
                { name, phone, address, nameCoupon },
            );
            return res.status(200).json({ message: 'Cập nhật thông tin giỏ hàng thành công', updatedCart });
        }
    }

    async applyCoupon(req, res) {
        const { nameCoupon } = req.body;
        const decoded = jwtDecode(req.cookies.Token);
        const dataUser = await modelCart.findOne({ user: decoded.email });
        const dataCart = await modelCart.findOne({ user: decoded.email });
        if (!dataCart.nameCoupon) {
            const dataCoupon = await modelCoupon.findOne({ nameCoupon });
            dataCart.sumprice -= dataCoupon.discount;
            await dataCart.save();
        }

        if (dataUser) {
            const updatedCart = await modelCart.findOneAndUpdate({ user: decoded.email }, { nameCoupon });
            return res.status(200).json({ message: 'Áp dụng mã giảm giá thành công', updatedCart });
        }
    }

    async updateQuantity(req, res) {
        try {
            const token = req.cookies.Token;
            if (!token) {
                return res.status(401).json({ message: 'Không có token, vui lòng đăng nhập lại!' });
            }
            const decoded = jwtDecode(token);
            const { id, quantity } = req.body;
            if (!id || typeof quantity !== 'number' || quantity < 1) {
                return res.status(400).json({ message: 'Dữ liệu không hợp lệ!' });
            }

            const cart = await modelCart.findOne({ user: decoded.email });
            if (cart) {
                const product = cart.products.id(id);
                if (product) {
                    // Cập nhật tổng giá trước khi thay đổi
                    cart.sumprice -= product.price * product.quantity;
                    product.quantity = quantity;
                    cart.sumprice += product.price * product.quantity;
                    await cart.save();
                    return res.status(200).json({ message: 'Cập nhật số lượng thành công!' });
                } else {
                    return res.status(404).json({ message: 'Sản phẩm không tồn tại trong giỏ hàng!' });
                }
            } else {
                return res.status(404).json({ message: 'Không tìm thấy giỏ hàng!' });
            }
        } catch (err) {
            return res.status(500).json({ message: 'Có Lỗi Xảy Ra !!!', error: err.message });
        }
    }
}

module.exports = new ControllerCart();
