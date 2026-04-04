import React, { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
    AlertTriangle,
    BarChart3,
    Calendar,
    Download,
    FileText,
    IndianRupee,
    RefreshCw,
    ShieldCheck,
    ShoppingCart,
    Users
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { adminAPI } from '../../../services/api';
import { Button, Card, HeaderTitle, Input, Select } from '../../../components/shared/CommonUI';
import companyLogo from '../../../assets/main.png';
import { formatCurrency } from '../../../utils/formatters/currency';

const REPORT_TYPES = [
    { value: 'consolidated', label: 'Consolidated Report' },
    { value: 'sales', label: 'Sales Report' },
    { value: 'profit', label: 'Profit Report' },
    { value: 'customer', label: 'Customer Growth Report' },
    { value: 'product', label: 'Product Performance Report' }
];

const PRESET_RANGES = [
    { label: 'Last 7 Days', days: 7 },
    { label: 'Last 30 Days', days: 30 },
    { label: 'This Month', type: 'currentMonth' },
    { label: 'Last Month', type: 'lastMonth' }
];

const SECTION_MAP = {
    consolidated: ['summary', 'revenue', 'customers', 'orders', 'locations', 'products', 'creatives', 'health'],
    sales: ['summary', 'revenue', 'orders', 'locations'],
    profit: ['summary', 'revenue', 'health'],
    customer: ['summary', 'customers', 'orders', 'health'],
    product: ['summary', 'products', 'locations', 'creatives']
};

const formatPercent = (value) => `${Number(value || 0).toFixed(1)}%`;
const formatDate = (value) => new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const formatDateTime = (value) => new Date(value).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const loadImageDataUrl = (src) => new Promise((resolve, reject) => {
    const image = new window.Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0);
        resolve(canvas.toDataURL('image/png'));
    };
    image.onerror = reject;
    image.src = src;
});

// eslint-disable-next-line no-unused-vars
const MetricCard = ({ icon: Icon, label, value, subtext, accent }) => (
    <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
        <div className="flex items-center justify-between gap-3">
            <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
                <h4 className="text-2xl font-black text-slate-900 mt-2">{value}</h4>
                {subtext ? <p className="text-xs mt-2 text-slate-600">{subtext}</p> : null}
            </div>
            <div className={`w-10 h-10 rounded-xl ${accent} flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5 text-white" />
            </div>
        </div>
    </div>
);

const TableCard = ({ title, columns, rows, emptyMessage, themeColors }) => (
    <Card className="bg-white border-slate-200 shadow-sm" themeColors={themeColors}>
        <div className="flex items-center justify-between gap-3 mb-4">
            <h4 className="text-sm font-bold text-slate-900">{title}</h4>
            <span className="text-[10px] uppercase tracking-widest text-slate-500">{rows.length} entries</span>
        </div>
        {rows.length ? (
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            {columns.map((column) => (
                                <th key={column.key} className="py-2 pr-3 font-semibold">{column.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, index) => (
                            <tr key={`${title}-${index}`} className="border-b border-slate-100 last:border-b-0">
                                {columns.map((column) => (
                                    <td key={column.key} className="py-3 pr-3 text-slate-700">
                                        {column.render ? column.render(row) : row[column.key]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        ) : (
            <p className="text-sm text-slate-500 italic">{emptyMessage}</p>
        )}
    </Card>
);

const ReportPage = ({ themeColors }) => {
    const [reportType, setReportType] = useState('consolidated');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [activePreset, setActivePreset] = useState('This Month');
    const [reportData, setReportData] = useState(null);
    const [appliedReportType, setAppliedReportType] = useState('consolidated');
    const [loading, setLoading] = useState(false);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        setStartDate(firstDay.toISOString().split('T')[0]);
        setEndDate(today.toISOString().split('T')[0]);
    }, []);

    const applyPreset = (preset) => {
        const rangeEnd = new Date();
        let rangeStart = new Date();

        if (preset.days) {
            rangeStart.setDate(rangeEnd.getDate() - preset.days + 1);
        } else if (preset.type === 'currentMonth') {
            rangeStart = new Date(rangeEnd.getFullYear(), rangeEnd.getMonth(), 1);
        } else if (preset.type === 'lastMonth') {
            rangeStart = new Date(rangeEnd.getFullYear(), rangeEnd.getMonth() - 1, 1);
            rangeEnd.setDate(0);
        }

        setStartDate(rangeStart.toISOString().split('T')[0]);
        setEndDate(rangeEnd.toISOString().split('T')[0]);
        setActivePreset(preset.label);
    };

    const shouldShow = (section) => SECTION_MAP[appliedReportType]?.includes(section);

    const generateReport = async () => {
        if (!startDate || !endDate) {
            setError('Please select a valid date range.');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const response = await adminAPI.generateReport(startDate, endDate, reportType);
            const data = response;

            if (!data) {
                throw new Error('No report data returned from the server.');
            }

            setReportData(data);
            setAppliedReportType(data.meta?.reportType || reportType);
        } catch (err) {
            setError(err.message || 'Failed to generate report.');
        } finally {
            setLoading(false);
        }
    };

    const downloadPDF = async () => {
        if (!reportData) return;

        setIsGeneratingPDF(true);
        try {
            const doc = new jsPDF('p', 'mm', 'a4');
            const data = reportData;
            const logoDataUrl = await loadImageDataUrl(companyLogo);
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();
            const margin = 18;
            let y = 25;

            const ensurePage = (extraHeight = 12) => {
                if (y + extraHeight > pageHeight - 18) {
                    doc.addPage();
                    y = 20;
                }
            };

            const addSectionTitle = (title) => {
                ensurePage(14);
                doc.setTextColor(31, 41, 55);
                doc.setFontSize(15);
                doc.setFont(undefined, 'bold');
                doc.text(title, margin, y);
                y += 8;
            };

            const addKeyValueRows = (rows) => {
                rows.forEach(({ label, value }) => {
                    ensurePage(8);
                    doc.setFontSize(10);
                    doc.setFont(undefined, 'normal');
                    doc.setTextColor(75, 85, 99);
                    doc.text(label, margin, y);
                    doc.setFont(undefined, 'bold');
                    doc.setTextColor(17, 24, 39);
                    doc.text(String(value), pageWidth - margin, y, { align: 'right' });
                    y += 6.5;
                });
                y += 3;
            };

            const addListTable = (title, rows, formatter) => {
                if (!rows?.length) return;
                addSectionTitle(title);
                rows.forEach((row, index) => {
                    ensurePage(10);
                    doc.setDrawColor(229, 231, 235);
                    doc.roundedRect(margin, y - 1.5, pageWidth - (margin * 2), 8, 2, 2);
                    doc.setFontSize(10);
                    doc.setFont(undefined, 'bold');
                    doc.text(`${index + 1}. ${formatter.left(row)}`, margin + 3, y + 3.5);
                    doc.setFont(undefined, 'normal');
                    doc.text(formatter.right(row), pageWidth - margin - 3, y + 3.5, { align: 'right' });
                    y += 10;
                });
                y += 2;
            };

            doc.setFillColor(15, 23, 42);
            doc.rect(0, 0, pageWidth, pageHeight, 'F');
            doc.setFillColor(79, 70, 229);
            doc.roundedRect(12, 12, pageWidth - 24, pageHeight - 24, 10, 10, 'F');
            doc.addImage(logoDataUrl, 'PNG', margin, 24, 38, 26);
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(24);
            doc.setFont(undefined, 'bold');
            doc.text(data.meta?.companyName || 'Adrenaline ADS', margin, 64);
            doc.setFontSize(12);
            doc.setFont(undefined, 'normal');
            doc.text(REPORT_TYPES.find((item) => item.value === (data.meta?.reportType || appliedReportType))?.label || 'Business Report', margin, 73);
            doc.text(`Reporting Period: ${formatDate(startDate)} to ${formatDate(endDate)}`, margin, 81);
            doc.text(`Generated: ${formatDateTime(data.meta?.generatedAt)}`, margin, 89);
            doc.text('Scope: All campaigns', margin, 97);

            doc.setFillColor(255, 255, 255);
            doc.roundedRect(margin, 112, pageWidth - (margin * 2), 42, 6, 6, 'F');
            doc.setTextColor(31, 41, 55);
            doc.setFontSize(11);
            doc.setFont(undefined, 'bold');
            doc.text('Executive Snapshot', margin + 6, 124);
            doc.setFont(undefined, 'normal');
            doc.text(`Booked Revenue: ${formatCurrency(data.summary?.totalRevenue)}`, margin + 6, 134);
            doc.text(`Collected Revenue: ${formatCurrency(data.summary?.collectedRevenue)}`, margin + 6, 142);
            doc.text(`Total Bookings: ${data.summary?.totalBookings || 0}`, pageWidth / 2, 134);
            doc.text(`Active Customers: ${data.summary?.activeCustomers || 0}`, pageWidth / 2, 142);

            doc.addPage();
            y = 20;

            addSectionTitle('Summary');
            addKeyValueRows([
                { label: 'Booked Revenue', value: formatCurrency(data.summary?.totalRevenue) },
                { label: 'Collected Revenue', value: formatCurrency(data.summary?.collectedRevenue) },
                { label: 'Outstanding Revenue', value: formatCurrency(data.summary?.outstandingRevenue) },
                { label: 'Total Bookings', value: data.summary?.totalBookings || 0 },
                { label: 'Active Customers', value: data.summary?.activeCustomers || 0 },
                { label: 'Average Review Rating', value: data.summary?.averageReviewRating || 0 }
            ]);

            if (shouldShow('revenue')) {
                addSectionTitle('Revenue Performance');
                addKeyValueRows([
                    { label: 'Average Daily Revenue', value: formatCurrency(data.revenue?.avgDaily) },
                    { label: 'Average Booking Value', value: formatCurrency(data.revenue?.avgPerBooking) },
                    { label: 'Previous Period Revenue', value: formatCurrency(data.revenue?.previousPeriodTotal) },
                    { label: 'Growth vs Previous Period', value: formatPercent(data.revenue?.growthVsPrev) }
                ]);
            }

            if (shouldShow('orders')) {
                addSectionTitle('Booking Status Mix');
                addKeyValueRows([
                    { label: 'Pending', value: data.orders?.breakdown?.pending || 0 },
                    { label: 'Active', value: data.orders?.breakdown?.active || 0 },
                    { label: 'Completed', value: data.orders?.breakdown?.completed || 0 },
                    { label: 'Cancelled', value: data.orders?.breakdown?.cancelled || 0 }
                ]);
            }

            if (shouldShow('customers')) {
                addSectionTitle('Customer Insights');
                addKeyValueRows([
                    { label: 'New Customers', value: data.customers?.newCount || 0 },
                    { label: 'Customers Ordering in Period', value: data.customers?.orderingCount || 0 },
                    { label: 'Repeat Customers', value: data.customers?.repeatCount || 0 }
                ]);
                addListTable('Top Customers', data.customers?.topCustomers || [], {
                    left: (row) => `${row.name} (${row.bookings} bookings)`,
                    right: (row) => formatCurrency(row.spend)
                });
            }

            if (shouldShow('locations')) {
                addListTable('Top Cities', data.locations?.topCities || [], {
                    left: (row) => `${row.city} (${row.bookings} placements)`,
                    right: (row) => formatCurrency(row.revenue)
                });
            }

            if (shouldShow('products')) {
                addListTable('Top Hoardings', data.products?.topHoardings || [], {
                    left: (row) => `${row.name}`,
                    right: (row) => `${formatCurrency(row.revenue)} | ${row.bookings} bookings`
                });
            }

            if (shouldShow('creatives')) {
                addSectionTitle('Creative Review Health');
                addKeyValueRows([
                    { label: 'Approved Creatives', value: data.creatives?.approved || 0 },
                    { label: 'Pending Creatives', value: data.creatives?.pending || 0 },
                    { label: 'Rejected Creatives', value: data.creatives?.rejected || 0 },
                    { label: 'Missing Creatives', value: data.creatives?.missing || 0 },
                    { label: 'Approval Rate', value: formatPercent(data.creatives?.approvalRate) }
                ]);
            }

            if (shouldShow('health')) {
                addSectionTitle('Operational Health');
                addKeyValueRows([
                    { label: 'Collection Rate', value: formatPercent(data.healthSummary?.collectionRate) },
                    { label: 'Cancellation Rate', value: formatPercent(data.healthSummary?.cancellationRate) },
                    { label: 'Overall Rating', value: data.healthSummary?.rating || 'N/A' }
                ]);

                if (data.healthSummary?.attentionPoints?.length) {
                    addSectionTitle('Attention Points');
                    data.healthSummary.attentionPoints.forEach((point) => {
                        ensurePage(8);
                        doc.setFontSize(10);
                        doc.setTextColor(127, 29, 29);
                        doc.text(`- ${point}`, margin, y);
                        y += 6.5;
                    });
                }
            }

            doc.save(`AdrenalineAds_${data.meta?.reportType || 'report'}_${startDate}.pdf`);
        } catch (err) {
            console.error(err);
            setError('PDF generation failed.');
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    const revenueChartData = reportData ? [
        { name: 'Prev Period', value: reportData.revenue?.previousPeriodTotal || 0 },
        { name: 'Current', value: reportData.revenue?.total || 0 },
        { name: 'Collected', value: reportData.revenue?.collected || 0 }
    ] : [];

    const orderChartData = reportData ? [
        { name: 'Pending', value: reportData.orders?.breakdown?.pending || 0 },
        { name: 'Active', value: reportData.orders?.breakdown?.active || 0 },
        { name: 'Completed', value: reportData.orders?.breakdown?.completed || 0 },
        { name: 'Cancelled', value: reportData.orders?.breakdown?.cancelled || 0 }
    ] : [];

    const cityChartData = reportData?.locations?.topCities || [];

    return (
        <div className="space-y-8 pb-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <HeaderTitle themeColors={themeColors}>Business Analytics Dashboard</HeaderTitle>
                    <p className="text-sm text-gray-400 -mt-4">Useful revenue, operations, customer, and creative health reporting for the admin team.</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                    {PRESET_RANGES.map((preset) => (
                        <button
                            key={preset.label}
                            onClick={() => applyPreset(preset)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                activePreset === preset.label
                                    ? 'bg-indigo-600 text-white border border-indigo-500'
                                    : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                            }`}
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>
            </div>

            <Card themeColors={themeColors} className="bg-white/5 border-white/10 backdrop-blur-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 items-end">
                    <div className="space-y-1.5">
                        <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> Start Date
                        </label>
                        <Input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setActivePreset(null); }} themeColors={themeColors} />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> End Date
                        </label>
                        <Input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setActivePreset(null); }} themeColors={themeColors} />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] uppercase tracking-wider font-bold text-gray-500 flex items-center gap-1">
                            <BarChart3 className="w-3 h-3" /> Report Mode
                        </label>
                        <Select value={reportType} onChange={(e) => setReportType(e.target.value)} themeColors={themeColors}>
                            {REPORT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
                        </Select>
                    </div>
                    <Button
                        onClick={generateReport}
                        disabled={loading}
                        className="w-full h-[46px] bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/20 xl:col-span-2"
                        themeColors={themeColors}
                    >
                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                        <span>{loading ? 'Generating...' : 'Generate Report'}</span>
                    </Button>
                </div>
                {error ? (
                    <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                        <AlertTriangle className="w-3 h-3" /> {error}
                    </div>
                ) : null}
            </Card>

            {reportData ? (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="space-y-1">
                            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-indigo-400" />
                                {REPORT_TYPES.find((type) => type.value === appliedReportType)?.label}
                            </h3>
                            <p className="text-xs text-slate-600 italic">
                                {formatDate(startDate)} to {formatDate(endDate)}
                            </p>
                        </div>
                        <Button
                            onClick={downloadPDF}
                            disabled={isGeneratingPDF}
                            variant="secondary"
                            className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500 hover:text-white"
                            themeColors={themeColors}
                        >
                            {isGeneratingPDF ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                            <span>{isGeneratingPDF ? 'Exporting...' : 'Download PDF'}</span>
                        </Button>
                    </div>

                    {shouldShow('summary') ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                            <MetricCard icon={IndianRupee} label="Booked Revenue" value={formatCurrency(reportData.summary?.totalRevenue)} subtext={`Collected ${formatCurrency(reportData.summary?.collectedRevenue)}`} accent="bg-indigo-500" />
                            <MetricCard icon={ShoppingCart} label="Bookings" value={reportData.summary?.totalBookings || 0} subtext={`Avg order ${formatCurrency(reportData.orders?.avgOrderValue)}`} accent="bg-emerald-500" />
                            <MetricCard icon={Users} label="Active Customers" value={reportData.summary?.activeCustomers || 0} subtext={`${reportData.customers?.newCount || 0} new customers`} accent="bg-sky-500" />
                            <MetricCard icon={ShieldCheck} label="Health Rating" value={reportData.healthSummary?.rating || 'N/A'} subtext={`Collection ${formatPercent(reportData.healthSummary?.collectionRate)}`} accent="bg-amber-500" />
                        </div>
                    ) : null}

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        {shouldShow('revenue') ? (
                            <Card themeColors={themeColors} className="bg-white border-slate-200 h-[340px] flex flex-col shadow-sm">
                                <h4 className="text-sm font-bold text-slate-800 mb-4">Revenue Snapshot</h4>
                                <div className="flex-1">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={revenueChartData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                                            <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} axisLine={false} tickLine={false} />
                                            <YAxis stroke="#9ca3af" fontSize={11} axisLine={false} tickLine={false} />
                                            <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }} />
                                            <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={42} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        ) : null}

                        {shouldShow('orders') ? (
                            <Card themeColors={themeColors} className="bg-white border-slate-200 h-[340px] flex flex-col shadow-sm">
                                <h4 className="text-sm font-bold text-slate-800 mb-4">Booking Status Mix</h4>
                                <div className="flex-1">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={orderChartData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                                            <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} axisLine={false} tickLine={false} />
                                            <YAxis stroke="#9ca3af" fontSize={11} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }} />
                                            <Bar dataKey="value" fill="#10b981" radius={[8, 8, 0, 0]} barSize={42} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        ) : shouldShow('locations') ? (
                            <Card themeColors={themeColors} className="bg-white border-slate-200 h-[340px] flex flex-col shadow-sm">
                                <h4 className="text-sm font-bold text-slate-800 mb-4">City Performance</h4>
                                <div className="flex-1">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={cityChartData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.06)" />
                                            <XAxis dataKey="city" stroke="#9ca3af" fontSize={11} axisLine={false} tickLine={false} />
                                            <YAxis stroke="#9ca3af" fontSize={11} axisLine={false} tickLine={false} />
                                            <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }} />
                                            <Line type="monotone" dataKey="revenue" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4, fill: '#38bdf8' }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        ) : null}
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        {shouldShow('customers') ? (
                            <TableCard
                                title="Top Customers"
                                rows={reportData.customers?.topCustomers || []}
                                emptyMessage="No customer spend activity found for this range."
                                themeColors={themeColors}
                                columns={[
                                    { key: 'name', label: 'Customer' },
                                    { key: 'bookings', label: 'Bookings' },
                                    { key: 'spend', label: 'Spend', render: (row) => formatCurrency(row.spend) }
                                ]}
                            />
                        ) : null}

                        {shouldShow('locations') ? (
                            <TableCard
                                title="Top Cities"
                                rows={reportData.locations?.topCities || []}
                                emptyMessage="No city/location performance data found."
                                themeColors={themeColors}
                                columns={[
                                    { key: 'city', label: 'City' },
                                    { key: 'bookings', label: 'Placements' },
                                    { key: 'revenue', label: 'Revenue', render: (row) => formatCurrency(row.revenue) }
                                ]}
                            />
                        ) : null}

                        {shouldShow('products') ? (
                            <TableCard
                                title="Top Hoardings"
                                rows={reportData.products?.topHoardings || []}
                                emptyMessage="No hoarding performance data found."
                                themeColors={themeColors}
                                columns={[
                                    { key: 'name', label: 'Hoarding' },
                                    { key: 'bookings', label: 'Bookings' },
                                    { key: 'revenue', label: 'Revenue', render: (row) => formatCurrency(row.revenue) }
                                ]}
                            />
                        ) : null}

                        {shouldShow('creatives') ? (
                            <Card themeColors={themeColors} className="bg-white border-slate-200 shadow-sm">
                                <h4 className="text-sm font-bold text-slate-900 mb-4">Creative Review Health</h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4">
                                        <p className="text-xs uppercase tracking-wider text-emerald-300">Approved</p>
                                        <p className="text-2xl font-black text-slate-900 mt-2">{reportData.creatives?.approved || 0}</p>
                                    </div>
                                    <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-4">
                                        <p className="text-xs uppercase tracking-wider text-amber-300">Pending</p>
                                        <p className="text-2xl font-black text-slate-900 mt-2">{reportData.creatives?.pending || 0}</p>
                                    </div>
                                    <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-4">
                                        <p className="text-xs uppercase tracking-wider text-rose-300">Rejected</p>
                                        <p className="text-2xl font-black text-slate-900 mt-2">{reportData.creatives?.rejected || 0}</p>
                                    </div>
                                    <div className="rounded-xl bg-slate-500/10 border border-slate-500/20 p-4">
                                        <p className="text-xs uppercase tracking-wider text-slate-300">Missing</p>
                                        <p className="text-2xl font-black text-slate-900 mt-2">{reportData.creatives?.missing || 0}</p>
                                    </div>
                                </div>
                                <p className="text-xs text-slate-600 mt-4">Approval rate: {formatPercent(reportData.creatives?.approvalRate)}</p>
                            </Card>
                        ) : null}
                    </div>

                    {shouldShow('health') ? (
                        <Card themeColors={themeColors} className="bg-white border-slate-200 shadow-sm">
                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                                <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-slate-900">Operational Health</h4>
                                    <p className="text-slate-700 text-sm">Growth: {formatPercent(reportData.healthSummary?.growthRate)} | Collection: {formatPercent(reportData.healthSummary?.collectionRate)} | Cancellation: {formatPercent(reportData.healthSummary?.cancellationRate)}</p>
                                    <p className="text-slate-600 text-sm">Overall rating: <span className="text-slate-900 font-semibold">{reportData.healthSummary?.rating || 'N/A'}</span></p>
                                </div>
                                <div className="space-y-2 min-w-[280px]">
                                    <p className="text-xs uppercase tracking-wider text-slate-500">Attention Points</p>
                                    {reportData.healthSummary?.attentionPoints?.length ? (
                                        reportData.healthSummary.attentionPoints.map((point, index) => (
                                            <div key={`${point}-${index}`} className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-200">
                                                {point}
                                            </div>
                                        ))
                                    ) : (
                                        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-200">
                                            No immediate operational risks detected in this report.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
};

export default ReportPage;
