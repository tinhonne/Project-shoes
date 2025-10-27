import classNames from 'classnames/bind';
import styles from '../Styles/DetailProducts.module.scss';
import Header from '../Components/Header';
import Footer from '../Components/Footer';
import request from '../Config/api';

import { useEffect, useState } from 'react';
import addToCartProduct from '../utils/HandleCart/AddToCart';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from '../Components/Navbar';

import CardBody from '../Components/CardBody';
import Slider from 'react-slick';
import SelectSize from '../utils/SelectSize/SelectSize';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleLeft, faAngleRight, faRulerHorizontal } from '@fortawesome/free-solid-svg-icons';
import { useLocation } from 'react-router-dom';
import { useStore } from '../hooks/useStore';

const cx = classNames.bind(styles);

function DetailProducts() {
    const location = useLocation();

    const id = location.pathname.split('/')[2];
    const nameProduct = window.location.pathname.split('/')[3];

    const [dataProduct, setDataProduct] = useState([]);
    const [quantity, setQuantity] = useState(1);
    const [selectImg, setSelectImg] = useState(0);
    const [selectSize, setSelectSize] = useState('');
    const [checkType, setCheckType] = useState(0);
    const [lengthCart, setLengthCart] = useState(0);
    const [dataCoupon, setDataCoupon] = useState([]);

    const [show, setShow] = useState(false);

    const [similarProduct, setSimilarProduct] = useState([]);

    const { getCart, dataUser } = useStore();

    const onCoppyCoupon = (nameCoupon) => {
        navigator.clipboard.writeText(nameCoupon);
        toast.success('Coppy Coupon thành công');
    };

    useEffect(() => {
        const fetchData = async () => {
            if (!dataUser._id) {
                return;
            }

            const res = await request.get('/api/cart');
            res.data.map((item) => setLengthCart(item.products.length));
        };
        fetchData();
    }, [dataUser]);

    useEffect(() => {
        const newNameProduct = nameProduct.slice(0, 16);
        request
            .get('/api/similarproduct', { params: { nameProduct: newNameProduct } })
            .then((res) => setSimilarProduct(res.data));
    }, [dataProduct, nameProduct]);

    useEffect(() => {
        request
            .get('/api/product', {
                params: { id },
            })
            .then((res) => {
                setDataProduct(res.data.dataProduct);
                setDataCoupon(res.data.findCoupon);
            });
    }, [id]);

    console.log(dataProduct);

    useEffect(() => {
        if (quantity < 1) {
            setQuantity(1);
        }
    }, [quantity]);

    const handleImgClick = (index) => {
        setSelectImg(index);
    };

    const handleAddProduct = async (props) => {
        if (!selectSize) {
            return toast.error('Vui lòng chọn size');
        }
        try {
            const data = await addToCartProduct(props, quantity, selectSize);
            toast.success(data.data.message);
            await getCart();
        } catch (error) {
            toast.error(error.response.data.message);
        }
    };

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    var settings = {
        dots: true,
        infinite: true,
        speed: 500,
        slidesToShow: 4,
        slidesToScroll: 4,
        initialSlide: 0,
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 3,
                    slidesToScroll: 3,
                    infinite: true,
                    dots: true,
                },
            },
            {
                breakpoint: 600,
                settings: {
                    slidesToShow: 2,
                    slidesToScroll: 2,
                    initialSlide: 0,
                },
            },
            {
                breakpoint: 500,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                    initialSlide: 0,
                    centerMode: true,
                    centerPadding: '20px',
                },
            },
        ],
    };

    const handleShowSelectSzie = () => {
        setShow(!show);
    };

    const onNextImg = () => {
        if (selectImg < dataProduct.img?.length - 1) {
            setSelectImg(selectImg + 1);
        } else {
            setSelectImg(0);
        }
    };

    const handleChangeQuantity = (e, item) => {
        if (e === '-') {
            setQuantity(quantity - 1);
            if (quantity < 1) {
                setQuantity(1);
            }
        }
        if (e === '+') {
            setQuantity(quantity + 1);
            if (quantity > item.size.find((item) => Number(item.size) === Number(selectSize))?.quantity) {
                setQuantity(item.size.find((item) => Number(item.size) === Number(selectSize))?.quantity);
            }
        }
    };

    const handleInputQuantity = (e, item) => {
        const value = parseInt(e.target.value) || 1;
        const maxQuantity = item.size.find((item) => Number(item.size) === Number(selectSize))?.quantity || 1;

        if (value < 1) {
            setQuantity(1);
        } else if (value > maxQuantity) {
            setQuantity(maxQuantity);
        } else {
            setQuantity(value);
        }
    };

    useEffect(() => {
        const product = dataProduct?.size?.find((item) => item.size === selectSize);
        if (product) {
            setQuantity(1);
        }
    }, [selectSize, dataProduct]);

    return (
        <div className={cx('wrapper')}>
            <ToastContainer />
            <header>
                <Header lengthCart={lengthCart} />
            </header>

            <main className={cx('main')}>
                <div className={cx('form-product')}>
                    <div className={cx('img-product')}>
                        <div className={cx('img-small')}>
                            {dataProduct?.img?.map((item2, index) => (
                                <img
                                    className={cx({ active: index === selectImg })}
                                    key={index}
                                    onClick={() => handleImgClick(index)}
                                    src={`${process.env.REACT_APP_IMG}/${item2}`}
                                    alt=""
                                />
                            ))}
                        </div>

                        <img
                            className={cx('img')}
                            src={`${process.env.REACT_APP_IMG}/${dataProduct?.img && dataProduct.img[selectImg]}`}
                            alt=""
                        />
                        <button onClick={onNextImg} id={cx('btn-1')}>
                            <FontAwesomeIcon icon={faAngleLeft} />
                        </button>
                        <button onClick={onNextImg} id={cx('btn-2')}>
                            <FontAwesomeIcon icon={faAngleRight} />
                        </button>
                    </div>
                    <div className={cx('info-product')}>
                        <div className={cx('title-product')}>
                            <h2>{dataProduct.name}</h2>
                            <span>{dataProduct.price?.toLocaleString()} đ</span>
                        </div>
                        <div className={cx('select-size')}>
                            <div className={cx('select-size')}>
                                <span>Kích Cỡ : {selectSize}</span>
                                <div className={cx('form-size')}>
                                    {dataProduct.size?.map((item) => (
                                        <div
                                            onClick={() => setSelectSize(item.size)}
                                            className={cx(selectSize === item.size ? 'active' : '')}
                                        >
                                            <button>{item.size}</button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div>
                            <div className={cx('form-quantity')}>
                                <button onClick={() => handleChangeQuantity('-', dataProduct)}>-</button>
                                <input
                                    id={cx('quantity')}
                                    value={quantity}
                                    onChange={(e) => handleInputQuantity(e, dataProduct)}
                                    type="number"
                                    min={1}
                                    max={
                                        dataProduct.size?.find((item) => Number(item.size) === Number(selectSize))
                                            ?.quantity
                                    }
                                />
                                <button onClick={() => handleChangeQuantity('+', dataProduct)}>+</button>
                            </div>
                        </div>
                        <p style={{ marginTop: '10px', fontWeight: 500 }}>
                            Còn lại:{' '}
                            <span style={{ color: 'red' }}>
                                {dataProduct.size?.find((item) => Number(item.size) === Number(selectSize))?.quantity}
                            </span>{' '}
                            đôi
                        </p>

                        <div className={cx('btn-add-cart')}>
                            <button onClick={() => handleAddProduct(dataProduct)}>Thêm Vào Giỏ Hàng</button>
                        </div>
                        <div className={cx('container')}>
                            <div className={cx('box')}>
                                <img
                                    src="https://theme.hstatic.net/200000940675/1001304908/14/policies_icon_1.png?v=187"
                                    alt=""
                                />
                                <div id={cx('info')}>
                                    <span style={{ fontWeight: '800' }}>Miễn phí vận chuyển</span>
                                    <span>Cho đơn hàng từ 800k</span>
                                </div>
                            </div>

                            <div className={cx('box')}>
                                <img
                                    src="https://theme.hstatic.net/200000940675/1001304908/14/policies_icon_2.png?v=187"
                                    alt=""
                                />
                                <div id={cx('info')}>
                                    <span style={{ fontWeight: '800' }}>Bảo hành 6 tháng</span>
                                    <span>15 ngày đổi trả</span>
                                </div>
                            </div>

                            <div className={cx('box')}>
                                <img
                                    src="https://theme.hstatic.net/200000940675/1001304908/14/policies_icon_3.png?v=187"
                                    alt=""
                                />
                                <div id={cx('info')}>
                                    <span style={{ fontWeight: '800' }}>Thanh toán COD</span>
                                    <span>Yên tâm mua sắm</span>
                                </div>
                            </div>

                            <div className={cx('box')}>
                                <img
                                    src="https://theme.hstatic.net/200000940675/1001304908/14/policies_icon_4.png?v=187"
                                    alt=""
                                />
                                <div id={cx('info')}>
                                    <span style={{ fontWeight: '800' }}>Hotline: 0866550286</span>
                                    <span>Hỗ trợ bạn 24/7</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                {dataProduct && dataProduct.description && (
                    <div className={cx('description')}>
                        <div>
                            <h2>THÔNG TIN SẢN PHẨM</h2>
                        </div>
                        <div dangerouslySetInnerHTML={{ __html: dataProduct.description }} />
                    </div>
                )}

                <div>
                    <div>
                        <h4>SẢN PHẨM TƯƠNG TỰ</h4>
                    </div>
                    <div>
                        <Slider {...settings}>
                            {similarProduct.slice(0, 8).map((item) => (
                                <div key={item?._id}>
                                    <div>
                                        <CardBody item={item} />
                                    </div>
                                </div>
                            ))}
                        </Slider>
                    </div>
                </div>
            </main>

            <footer>
                <Footer />
            </footer>
        </div>
    );
}

export default DetailProducts;
