const modelProducts = require('../models/ModelProducts');
const ModelPayment = require('../models/ModelPayment');
const modelCoupon = require('../models/coupon');

var slugify = require('slugify');
var fs = require('fs/promises');
const path = require('path');

const mongoose = require('mongoose');

class controllerProducts {
    AddProducts(req, res, next) {
        const { nameProduct, priceProduct, description, checkType, size } = req.body;
        const imgUrls = req.files.map((file) => file.filename);
        const slug = slugify(nameProduct, '-', {
            replacement: '-',
            remove: undefined,
            lower: false,
            strict: false,
            locale: 'vi',
            trim: true,
        });
        const newProducts = new modelProducts({
            name: nameProduct,
            price: priceProduct,
            description: description,
            slug,
            img: imgUrls,
            type: checkType,
            size: JSON.parse(size),
        });
        newProducts.save();
        res.status(200).json({ message: 'Thêm sản phẩm thành công' });
    }
    GetProducts(req, res, next) {
        modelProducts.find({}).then((dataProduct) => {
            return res.status(200).json(dataProduct);
        });
    }
    async GetOneProducts(req, res) {
        try {
            const id = req.query.id;
            const dataProduct = await modelProducts.findOne({ _id: id });
            const findCoupon = await modelCoupon.find({ minPrice: { $lte: dataProduct.price } });
            if (!dataProduct) {
                return res.status(200).json([]);
            }
            return res.status(200).json({ dataProduct, findCoupon });
        } catch (error) {
            console.log(error);
        }
    }
    async SearchProduct(req, res) {
        try {
            const { nameProduct } = req.query;
            if (!nameProduct || nameProduct.trim() === '' || nameProduct === 'undefined') {
                return res.status(200).json([]);
            }

            const dataProducts = await modelProducts.find({ name: { $regex: nameProduct, $options: 'i' } });
            if (!dataProducts) {
                return res.status(200).json([]);
            }
            const validProducts = dataProducts.filter((product) => mongoose.Types.ObjectId.isValid(product._id));

            if (validProducts.length === 0) {
                return res.status(200).json([]);
            }

            return res.status(200).json(validProducts);
        } catch (error) {
            console.error('Lỗi tìm kiếm sản phẩm:', error);
            return res.status(500).json({ message: 'Lỗi server, vui lòng thử lại sau' });
        }
    }
    async EditPro(req, res) {
        try {
            const { _id } = req.body.id;

            const dataPro = await modelProducts.findOne({ _id: _id });
            if (!dataPro) {
                return res.status(404).json({ message: 'Sản phẩm không tồn tại!' });
            }

            dataPro.name = req.body.nameProduct;
            dataPro.price = req.body.priceProduct;
            dataPro.description = req.body.description;
            dataPro.size = req.body.size;

            await dataPro.save();

            return res.status(200).json({ message: 'Cập nhật sản phẩm thành công!' });
        } catch (error) {
            console.log(error);
        }
    }
    async deletePro(req, res) {
        try {
            const { id } = req.query;
            const dataPro = await modelProducts.findOne({ _id: id });

            if (!dataPro) {
                return res.status(404).json({ message: 'Sản phẩm không tồn tại!' });
            }

            // Lấy danh sách ảnh từ sản phẩm
            const arrayImg = dataPro.img || [];
            const filePaths = arrayImg.map((item) => path.join(__dirname, '../uploads', item));

            // Xóa sản phẩm trong database
            await modelProducts.deleteOne({ _id: id });

            // Xóa từng file ảnh trong thư mục uploads
            await Promise.all(filePaths.map((file) => fs.unlink(file).catch(() => {})));

            return res.status(200).json({ message: 'Xóa thành công!' });
        } catch (error) {
            return res.status(500).json({ message: 'Lỗi server!', error });
        }
    }

    async EditOrder(req, res) {
        try {
            const { valueOption, id } = req.body;

            const dataOrder = await ModelPayment.findOne({ _id: id });
            if (dataOrder.nameCoupon) {
                await modelCoupon.findOneAndUpdate({ nameCoupon: dataOrder.nameCoupon }, { $inc: { quantity: -1 } });
            }

            if (valueOption !== 0) {
                dataOrder.products.map(async (item) => {
                    const findProduct = await modelProducts.findOne({ _id: item.idProduct });

                    findProduct.size.map((item2) => {
                        if (Number(item2.size) === Number(item.size)) {
                            item2.quantity -= item.quantity;
                        }
                    });
                    await findProduct.save();
                });
            }

            if (dataOrder) {
                dataOrder
                    .updateOne({ status: valueOption === 0 ? 'Đang vận chuyển' : 'Đã giao hàng' })
                    .then(() => res.status(200).json({ message: 'Cập Nhật Thành Công !!!' }));
            } else {
                return;
            }
        } catch (error) {
            console.log(error);
        }
    }
    async SimilarProduct(req, res) {
        const keyword = req.query.nameProduct;
        modelProducts.find({ slug: { $regex: keyword, $options: 'i' } }).then((dataProducts) => {
            if (dataProducts.length <= 0) {
                return res.status(200).json([]);
            } else {
                return res.status(200).json(dataProducts);
            }
        });
    }
}

module.exports = new controllerProducts();
