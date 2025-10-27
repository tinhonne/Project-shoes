import classNames from 'classnames/bind';
import styles from './ManagerCoupon.module.scss';

import TextField from '@mui/material/TextField';
import { Button } from '@mui/material';

import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

import { ToastContainer, toast } from 'react-toastify';

import { useEffect, useState } from 'react';

import dayjs from 'dayjs';

import { requestCreateCoupon, requestDeleteCoupon, requestGetCoupons } from '../../../../Config/api';

const cx = classNames.bind(styles);

function ManagerCoupon() {
    const [nameCoupon, setNameCoupon] = useState('');
    const [discount, setDiscount] = useState('');
    const [quantity, setQuantity] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [minValue, setMinValue] = useState('');

    const [dataCoupon, setDataCoupon] = useState([]);

    function createData(id, name, dateStart, dateEnd, discount, quantity, minPrice) {
        return { id, name, dateStart, dateEnd, discount, quantity, minPrice };
    }

    const rows = dataCoupon.map((item) => {
        return createData(
            item._id,
            item.nameCoupon,
            dayjs(item.startDate).format('DD/MM/YYYY'),
            dayjs(item.endDate).format('DD/MM/YYYY'),
            item.discount,
            item.quantity,
            item.minPrice,
        );
    });

    const handleCreateCoupon = async () => {
        const data = {
            nameCoupon,
            discount,
            quantity,
            startDate,
            endDate,
            minPrice: minValue,
        };
        try {
            const res = await requestCreateCoupon(data);
            toast.success(res.message);
        } catch (error) {
            toast.error(error.response.data.message);
        }
    };

    const fetchData = async () => {
        const res = await requestGetCoupons();
        setDataCoupon(res.coupons);
    };

    useEffect(() => {
        document.title = 'Quản lý mã giảm giá';

        fetchData();
    }, []);

    const handleDeleteCoupon = async (id) => {
        try {
            const res = await requestDeleteCoupon(id);
            await fetchData();
            toast.success(res.message);
        } catch (error) {
            toast.error(error.response.data.message);
        }
    };

    return (
        <div className={cx('wrapper')}>
            <ToastContainer />
            <h4>Quản lý mã giảm giá</h4>
            <div className={cx('content')}>
                <TextField
                    id="outlined-basic"
                    label="Tên mã giảm giá"
                    variant="outlined"
                    value={nameCoupon}
                    onChange={(e) => setNameCoupon(e.target.value)}
                />
                <TextField
                    id="outlined-basic"
                    label="Đơn hàng tối thiểu"
                    variant="outlined"
                    value={minValue}
                    onChange={(e) => setMinValue(e.target.value)}
                />
                <TextField
                    id="outlined-basic"
                    label="Số tiền giảm giá"
                    variant="outlined"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                />
                <TextField
                    id="outlined-basic"
                    label="Số lượng"
                    variant="outlined"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                />
                <div className={cx('date')}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DemoContainer components={['DatePicker']}>
                            <DatePicker
                                label="Ngày bắt đầu"
                                value={startDate ? dayjs(startDate) : null}
                                onChange={(newValue) => setStartDate(newValue)}
                            />
                        </DemoContainer>
                    </LocalizationProvider>

                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DemoContainer components={['DatePicker']}>
                            <DatePicker
                                label="Ngày kết thúc"
                                value={endDate ? dayjs(endDate) : null}
                                onChange={(newValue) => setEndDate(newValue)}
                            />
                        </DemoContainer>
                    </LocalizationProvider>
                </div>

                <Button onClick={handleCreateCoupon} variant="contained">
                    Thêm
                </Button>
            </div>

            <div style={{ marginTop: '20px' }}>
                <TableContainer component={Paper}>
                    <Table sx={{ minWidth: 650 }} aria-label="simple table">
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell align="right">Tên mã giảm giá</TableCell>
                                <TableCell align="right">Ngày bắt đầu</TableCell>
                                <TableCell align="right">Ngày kết thúc</TableCell>
                                <TableCell align="right">Số lượng còn lại</TableCell>
                                <TableCell align="right">Số tiền giảm giá</TableCell>
                                <TableCell align="right">Hành động</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.map((row, index) => (
                                <TableRow key={row.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                                    <TableCell component="th" scope="row">
                                        {index}
                                    </TableCell>
                                    <TableCell align="right">{row.name}</TableCell>
                                    <TableCell align="right">{row.dateStart}</TableCell>
                                    <TableCell align="right">{row.dateEnd}</TableCell>
                                    <TableCell align="right">{row.quantity}</TableCell>
                                    <TableCell align="right">{row.discount.toLocaleString()} đ</TableCell>
                                    <TableCell align="right">
                                        <Button
                                            onClick={() => handleDeleteCoupon(row.id)}
                                            sx={{ ml: 2 }}
                                            color="error"
                                            variant="contained"
                                        >
                                            Xoá
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </div>
        </div>
    );
}

export default ManagerCoupon;
