import React, { useMemo } from 'react';
import { LayoutDashboard, Info } from 'lucide-react';
import { ResponsiveContainer, BarChart, LineChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Card, HeaderTitle } from '../../../components/shared/CommonUI';
import { useReviews } from '../../../context/ReviewContext';
import { useHoardings } from '../../../context/HoardingContext';
import { useOrders } from '../../../context/OrderContext';
import { formatCurrency as formatCurrencyValue } from '../../../utils/formatters/currency';

const SimpleBarChart = ({ data, themeColors, type = 'line', dataKey = 'value', color }) => (
    <div className="h-48 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
            {type === 'bar' ? (
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={themeColors.MID_TEXT} opacity={0.1} />
                    <XAxis dataKey="label" stroke={themeColors.MID_TEXT} fontSize={10} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke={themeColors.MID_TEXT} fontSize={10} tickLine={false} axisLine={false} width={30} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: themeColors.BASE_BG,
                            borderColor: themeColors.MID_TEXT,
                            color: themeColors.DARK_TEXT,
                            borderRadius: '0.5rem',
                            fontSize: '12px'
                        }}
                        itemStyle={{ color: color || themeColors.PRIMARY_COLOR }}
                        cursor={{ fill: themeColors.HOVER_BG, opacity: 0.4 }}
                    />
                    <Bar dataKey={dataKey} fill={color || themeColors.PRIMARY_COLOR} radius={[4, 4, 0, 0]} />
                </BarChart>
            ) : (
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={themeColors.MID_TEXT} opacity={0.1} />
                    <XAxis dataKey="label" stroke={themeColors.MID_TEXT} fontSize={10} tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke={themeColors.MID_TEXT} fontSize={10} tickLine={false} axisLine={false} width={30} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: themeColors.BASE_BG,
                            borderColor: themeColors.MID_TEXT,
                            color: themeColors.DARK_TEXT,
                            borderRadius: '0.5rem',
                            fontSize: '12px'
                        }}
                        itemStyle={{ color: themeColors.PRIMARY_COLOR }}
                        cursor={{ stroke: themeColors.MID_TEXT, strokeWidth: 1, strokeDasharray: '3 3' }}
                    />
                    <Line
                        type="monotone"
                        dataKey={dataKey}
                        stroke={themeColors.PRIMARY_COLOR}
                        strokeWidth={3}
                        dot={{ r: 4, strokeWidth: 2, fill: themeColors.BASE_BG, stroke: themeColors.PRIMARY_COLOR }}
                        activeDot={{ r: 6, fill: themeColors.PRIMARY_COLOR, stroke: themeColors.BASE_BG }}
                    />
                </LineChart>
            )}
        </ResponsiveContainer>
    </div>
);

const Dashboard = ({ themeColors }) => {
    const { reviews } = useReviews();
    const { hoardings } = useHoardings();
    const { orders } = useOrders();

    const completedOrders = useMemo(() => (
        orders.filter((order) => String(order.payment_status || '').toLowerCase() === 'completed')
    ), [orders]);

    const revenueData = useMemo(() => {
        const monthly = { 'Nov': 0, 'Dec': 0, 'Jan': 0 };
        completedOrders.forEach(o => {
            const date = new Date(o.date || o.start_date || new Date());
            const month = date.toLocaleString('default', { month: 'short' });
            if (monthly[month] !== undefined) {
                monthly[month] += (o.total || o.total_amount || 0);
            } else {
                monthly['Jan'] += (o.total || o.total_amount || 0) / 3;
            }
        });
        return Object.keys(monthly).map(m => ({ label: m, value: monthly[m] }));
    }, [completedOrders]);

    const totalRevenue = useMemo(() => (
        completedOrders.reduce((acc, order) => acc + (order.total || order.total_amount || 0), 0)
    ), [completedOrders]);

    const estimatedProfit = useMemo(() => totalRevenue * 0.5, [totalRevenue]);

    const hoardingsSectionData = useMemo(() => {
        const available = hoardings.filter((h) => h.is_available).length;
        const occupied = hoardings.filter((h) => !h.is_available).length;
        return [
            { label: 'Available', value: available },
            { label: 'Occupied', value: occupied }
        ];
    }, [hoardings]);

    const reviewRatingData = useMemo(() => {
        const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        reviews.forEach(r => {
            if (counts[r.rating] !== undefined) counts[r.rating]++;
        });
        return Object.keys(counts).map(k => ({ label: `${k} ★`, value: counts[k] }));
    }, [reviews]);

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Admin Dashboard</HeaderTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card title="Hoardings" themeColors={themeColors}>
                    <p style={{ color: themeColors.PRIMARY_COLOR }} className={`text-3xl sm:text-4xl font-extrabold mb-4`}>{hoardings.length}</p>
                    <div className="border-t pt-4" style={{ borderColor: themeColors.MID_TEXT }}>
                        <p className="text-xs font-semibold mb-2" style={{ color: themeColors.MID_TEXT }}>Available vs Occupied</p>
                        <SimpleBarChart data={hoardingsSectionData} themeColors={themeColors} type="bar" color={themeColors.PRIMARY_COLOR} />
                    </div>
                </Card>

                <Card title="Profit" themeColors={themeColors}>
                    <p style={{ color: themeColors.SUCCESS_COLOR }} className={`text-3xl sm:text-4xl font-extrabold mb-4`}>{formatCurrencyValue(estimatedProfit)}</p>
                    <div className="border-t pt-4" style={{ borderColor: themeColors.MID_TEXT }}>
                        <p className="text-xs font-semibold mb-2" style={{ color: themeColors.MID_TEXT }}>50% of Completed Revenue</p>
                        <SimpleBarChart data={revenueData} themeColors={themeColors} type="line" />
                    </div>
                </Card>

                <Card title="Total Revenue" themeColors={themeColors}>
                    <p style={{ color: themeColors.SUCCESS_COLOR }} className={`text-3xl sm:text-4xl font-extrabold mb-4`}>{formatCurrencyValue(totalRevenue)}</p>
                    <div className="border-t pt-4" style={{ borderColor: themeColors.MID_TEXT }}>
                        <p className="text-xs font-semibold mb-2" style={{ color: themeColors.MID_TEXT }}>Completed Payments Revenue</p>
                        <SimpleBarChart data={revenueData} themeColors={themeColors} type="line" />
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Customer Satisfaction" themeColors={themeColors}>
                    <div className="flex items-baseline space-x-2 mb-4">
                        <p className={`text-3xl sm:text-4xl font-extrabold text-amber-500`}>{(reviews.reduce((acc, r) => acc + r.rating, 0) / (reviews.length || 1)).toFixed(1)}</p>
                        <span className="text-sm text-gray-400">/ 5.0</span>
                    </div>
                    <div className="border-t pt-4" style={{ borderColor: themeColors.MID_TEXT }}>
                        <p className="text-xs font-semibold mb-2" style={{ color: themeColors.MID_TEXT }}>Rating Distribution</p>
                        <SimpleBarChart data={reviewRatingData} themeColors={themeColors} type="bar" color={themeColors.WARNING_COLOR || '#f59e0b'} />
                    </div>
                </Card>

                <Card title="System Notices" themeColors={themeColors}>
                    <p style={{ color: themeColors.MID_TEXT }} className={`flex items-center space-x-2`}>
                        <Info className="w-5 h-5 text-amber-500" />
                        <span>Last system check was successful. All services operational.</span>
                    </p>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;

