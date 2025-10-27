import Footer from '../Components/Footer';
import Header from '../Components/Header';

import classNames from 'classnames/bind';
import styles from '../Styles/SearchProduct.module.scss';
import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { requestSearchProduct } from '../Config/api';
import CardBody from '../Components/CardBody';
const cx = classNames.bind(styles);

function SearchProduct() {
    const { nameProduct } = useParams();

    const [dataSearch, setDataSearch] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            const res = await requestSearchProduct(nameProduct);
            setDataSearch(res);
        };
        fetchData();
    }, []);

    return (
        <div className={cx('wrapper')}>
            <header>
                <Header />
            </header>
            <h4 className={cx('title')}>Sản phẩm</h4>
            <h4 className={cx('title-2')}>Có {dataSearch.length} kết quả tìm kiếm</h4>

            <main className={cx('container')}>
                {dataSearch.map((item) => (
                    <CardBody key={item._id} item={item} />
                ))}
            </main>

            <footer>
                <Footer />
            </footer>
        </div>
    );
}

export default SearchProduct;
