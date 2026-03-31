import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../services/api';
import { jsPDF } from 'jspdf';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const REPORT_TYPES = [
    { value: 'sales', label: 'Sales Report' },
    { value: 'profit', label: 'Profit Report' },
    { value: 'customer', label: 'Customer Growth Report' },
    { value: 'product', label: 'Product Performance Report' },
    { value: 'consolidated', label: 'Consolidated Report' }
];

const PRESET_RANGES = [
    {
        label: 'Last 7 Days',
        getDates: () => {
            const end = new Date();
            const start = new Date();
            start.setDate(start.getDate() - 6);
            return { start, end };
        }
    },
    {
        label: 'Last 30 Days',
        getDates: () => {
            const end = new Date();
            const start = new Date();
            start.setDate(start.getDate() - 29);
            return { start, end };
        }
    },
    {
        label: 'This Month',
        getDates: () => {
            const now = new Date();
            const start = new Date(now.getFullYear(), now.getMonth(), 1);
            const end = new Date();
            return { start, end };
        }
    },
    {
        label: 'Last Month',
        getDates: () => {
            const now = new Date();
            const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            const end = new Date(now.getFullYear(), now.getMonth(), 0);
            return { start, end };
        }
    },
];

const toDateString = (date) => date.toISOString().split('T')[0];

/**
 * Determines which report sections to show based on selected report type.
 * 'consolidated' shows everything; each specific type shows relevant sections only.
 */
const SECTION_MAP = {
    sales:        ['revenue', 'orders'],
    profit:       ['revenue', 'health'],
    customer:     ['customers', 'orders'],
    product:      ['products', 'health'],
    consolidated: ['revenue', 'customers', 'orders', 'products', 'health'],
};

const shouldShow = (reportType, section) => {
    const sections = SECTION_MAP[reportType] || SECTION_MAP['consolidated'];
    return sections.includes(section);
};

const ReportPage = () => {
    const [reportType, setReportType] = useState('consolidated');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [activePreset, setActivePreset] = useState(null);
    const [reportData, setReportData] = useState(null);
    const [appliedReportType, setAppliedReportType] = useState('consolidated');
    const [reportHistory, setReportHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const [error, setError] = useState('');

    // Default to current month on load
    useEffect(() => {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        setStartDate(firstDay.toISOString().split('T')[0]);
        setEndDate(today.toISOString().split('T')[0]);
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const response = await adminAPI.getReportHistory(1, 10);
            setReportHistory(response.data || response);
        } catch (err) {
            console.error('Failed to fetch report history', err);
        }
    };

    const applyPreset = (preset) => {
        const { start, end } = preset.getDates();
        setStartDate(toDateString(start));
        setEndDate(toDateString(end));
        setActivePreset(preset.label);
        setReportData(null);
        setError('');
    };

    const validateDates = () => {
        setError('');
        if (!startDate || !endDate) {
            setError('Both start and end dates are required.');
            return false;
        }
        const start = new Date(startDate);
        const end = new Date(endDate);
        const today = new Date();

        if (start > end) {
            setError('Start date cannot be after end date.');
            return false;
        }
        if (end > today) {
            setError('End date cannot be in the future.');
            return false;
        }
        return true;
    };

    const generateReport = async () => {
        if (!validateDates()) return;

        setLoading(true);
        setReportData(null);
        try {
            const response = await adminAPI.generateReport(startDate, endDate);
            if (response && response.success === false) {
                setError(response.message);
            } else {
                setReportData(response.data ? response.data.reportData : response.reportData);
                setAppliedReportType(reportType); // Capture which type was applied
                fetchHistory();
            }
        } catch (err) {
            setError(err.message || 'Failed to generate report. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const downloadPDF = async (dataToPrint, startStr, endStr, type = 'consolidated', reportId = null) => {
        if (!dataToPrint) {
            setError("No report data available to export.");
            return;
        }
        setError('');
        setIsGeneratingPDF(true);

        try {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pw = pdf.internal.pageSize.getWidth();   // 210
            const ph = pdf.internal.pageSize.getHeight();  // 297
            const margin = 14;
            let y = margin;

            const addPageIfNeeded = (requiredHeight = 20) => {
                if (y + requiredHeight > ph - 20) {
                    pdf.addPage();
                    y = margin;
                }
            };

            // ── Header Banner ──
            pdf.setFillColor(67, 56, 202); // indigo-700
            pdf.rect(0, 0, pw, 32, 'F');

            // Company logo / name
            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(20);
            pdf.setFont(undefined, 'bold');
            pdf.text('AdrenalineAds', pw / 2, 11, { align: 'center' });

            // Report type title
            const reportLabel = REPORT_TYPES.find(f => f.value === type)?.label || 'Consolidated Report';
            pdf.setFontSize(11);
            pdf.setFont(undefined, 'normal');
            pdf.text(`Report: ${reportLabel}`, pw / 2, 19, { align: 'center' });

            // Period + generated date
            pdf.setFontSize(8.5);
            pdf.text(`Filter: ${startStr}  to  ${endStr}   |   Generated: ${new Date().toLocaleString()}`, pw / 2, 26, { align: 'center' });

            y = 40;

            const sectionTitle = (title) => {
                addPageIfNeeded(14);
                pdf.setFillColor(238, 240, 255);
                pdf.rect(margin, y, pw - margin * 2, 9, 'F');
                pdf.setTextColor(67, 56, 202);
                pdf.setFontSize(11);
                pdf.setFont(undefined, 'bold');
                pdf.text(title, margin + 3, y + 6.5);
                y += 12;
                pdf.setTextColor(40, 40, 40);
                pdf.setFont(undefined, 'normal');
            };

            const row = (label, value) => {
                addPageIfNeeded(8);
                pdf.setFontSize(9.5);
                pdf.setFont(undefined, 'normal');
                pdf.setTextColor(80, 80, 80);
                pdf.text(label, margin + 4, y);
                pdf.setTextColor(20, 20, 20);
                pdf.setFont(undefined, 'bold');
                pdf.text(String(value), pw - margin - 4, y, { align: 'right' });
                pdf.setFont(undefined, 'normal');
                pdf.setTextColor(40, 40, 40);
                y += 7.5;
            };

            const divider = () => {
                pdf.setDrawColor(200, 200, 200);
                pdf.line(margin, y, pw - margin, y);
                y += 4;
            };

            const sections = SECTION_MAP[type] || SECTION_MAP['consolidated'];

            // ── 1. Revenue Overview ──
            if (sections.includes('revenue')) {
                sectionTitle('1. Revenue Overview');
                row('Total Revenue:', `Rs ${(dataToPrint.revenue?.total || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`);
                row('Avg Daily Revenue:', `Rs ${(dataToPrint.revenue?.avgDaily || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`);
                const growth = dataToPrint.revenue?.growthVsPrev || 0;
                row('Growth vs Prev Period:', `${growth >= 0 ? '+' : ''}${growth.toFixed(2)}%`);
                if (dataToPrint.revenue?.topProducts?.length > 0) {
                    addPageIfNeeded(8);
                    pdf.setFontSize(9);
                    pdf.setTextColor(100, 100, 100);
                    pdf.text('Top Products:', margin + 4, y);
                    y += 7;
                    dataToPrint.revenue.topProducts.slice(0, 5).forEach((p, i) => {
                        addPageIfNeeded(7);
                        pdf.setTextColor(60, 60, 60);
                        pdf.text(`  ${i + 1}. ${p.name}`, margin + 4, y);
                        pdf.text(`Rs ${(p.revenue || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`, pw - margin - 4, y, { align: 'right' });
                        y += 6.5;
                    });
                }
                divider();
            }

            // ── 2. Customer Analytics ──
            if (sections.includes('customers')) {
                sectionTitle('2. Customer Analytics');
                row('New Customers:', dataToPrint.customers?.newCount || 0);
                row('Active Booking Customers:', dataToPrint.customers?.orderingCount || 0);
                if (dataToPrint.customers?.topCustomers?.length > 0) {
                    addPageIfNeeded(8);
                    pdf.setFontSize(9);
                    pdf.setTextColor(100, 100, 100);
                    pdf.text('Top Spenders:', margin + 4, y);
                    y += 7;
                    dataToPrint.customers.topCustomers.slice(0, 3).forEach((c, i) => {
                        addPageIfNeeded(7);
                        pdf.setTextColor(60, 60, 60);
                        pdf.text(`  ${i + 1}. ${c.name}`, margin + 4, y);
                        pdf.text(`Rs ${(c.spend || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`, pw - margin - 4, y, { align: 'right' });
                        y += 6.5;
                    });
                }
                divider();
            }

            // ── 3. Orders & Transactions ──
            if (sections.includes('orders')) {
                sectionTitle('3. Orders & Transactions');
                row('Total Orders:', dataToPrint.orders?.total || 0);
                row('Avg Order Value:', `Rs ${(dataToPrint.orders?.avgOrderValue || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`);
                row('Completed:', dataToPrint.orders?.breakdown?.completed || 0);
                row('Pending:', dataToPrint.orders?.breakdown?.pending || 0);
                row('Cancelled:', dataToPrint.orders?.breakdown?.cancelled || 0);
                divider();
            }

            // ── 4. Product Performance ──
            if (sections.includes('products')) {
                sectionTitle('4. Product Performance');
                row('Most Ordered Hoarding:', dataToPrint.products?.mostOrdered || 'N/A');
                row('Least Ordered Hoarding:', dataToPrint.products?.leastOrdered || 'N/A');
                divider();
            }

            // ── 5. Business Health ──
            if (sections.includes('health')) {
                sectionTitle('5. Business Health Summary');
                row('Growth Rate vs Prev Period:', `${(dataToPrint.healthSummary?.growthRate || 0).toFixed(2)}%`);
                const cancelRate = dataToPrint.healthSummary?.cancellationRate || 0;
                row('Cancellation Rate:', `${cancelRate.toFixed(1)}%`);
                const rating = dataToPrint.healthSummary?.rating || 'N/A';
                const ratingText = rating.replace(/[\u{1F300}-\u{1FFFF}]|\u{1F7E2}|\u{1F534}|\u{1F7E1}|[^\x00-\x7E]/gu, '').trim();
                addPageIfNeeded(14);
                pdf.setFillColor(ratingText.includes('Good') ? 220 : ratingText.includes('Average') ? 254 : 254,
                    ratingText.includes('Good') ? 252 : ratingText.includes('Average') ? 243 : 226,
                    ratingText.includes('Good') ? 231 : ratingText.includes('Average') ? 199 : 226);
                pdf.rect(margin, y, pw - margin * 2, 12, 'F');
                pdf.setTextColor(ratingText.includes('Good') ? 22 : ratingText.includes('Average') ? 133 : 220, 30, 30);
                pdf.setFontSize(11);
                pdf.setFont(undefined, 'bold');
                pdf.text(`Overall Health: ${ratingText}`, pw / 2, y + 8, { align: 'center' });
                y += 16;
            }

            // ── Footer on all pages ──
            const exportDate = new Date().toLocaleDateString();
            const totalPages = pdf.internal.getNumberOfPages();
            for (let i = 1; i <= totalPages; i++) {
                pdf.setPage(i);
                pdf.setFillColor(248, 248, 248);
                pdf.rect(0, ph - 12, pw, 12, 'F');
                pdf.setFontSize(8);
                pdf.setTextColor(150, 150, 150);
                pdf.setFont(undefined, 'normal');
                pdf.text(`AdrenalineAds | Exported: ${exportDate}`, margin, ph - 5);
                pdf.text(`Page ${i} of ${totalPages}`, pw - margin, ph - 5, { align: 'right' });
            }

            pdf.save(`AdrenalineAds-${reportLabel.replace(/\s+/g, '-')}-${startStr}-to-${endStr}.pdf`);

            if (reportId) {
                await adminAPI.markReportDownloaded(reportId);
                fetchHistory();
            }

        } catch (err) {
            console.error("PDF generation failed:", err);
            setError(`Failed to generate PDF: ${err.message}`);
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    const handleDownloadCurrent = () => {
        downloadPDF(reportData, startDate, endDate, appliedReportType);
    };

    const handleDownloadHistorical = async (report) => {
        setStartDate(report.startDate.split('T')[0]);
        setEndDate(report.endDate.split('T')[0]);
        setReportData(report.reportData);
        downloadPDF(report.reportData, report.startDate.split('T')[0], report.endDate.split('T')[0], 'consolidated', report.id);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">

            {/* Control Panel */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Generate Business Strategy Report</h2>

                {/* Quick Preset Buttons */}
                <div className="mb-4">
                    <p className="text-sm font-medium text-gray-600 mb-2">Quick Select:</p>
                    <div className="flex flex-wrap gap-2">
                        {PRESET_RANGES.map((preset) => (
                            <button
                                key={preset.label}
                                onClick={() => applyPreset(preset)}
                                className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                                    activePreset === preset.label
                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                        : 'bg-white text-gray-600 border-gray-300 hover:bg-indigo-50 hover:border-indigo-400'
                                }`}
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Date Range + Report Type Row */}
                <div className="flex flex-wrap items-end gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => { setStartDate(e.target.value); setActivePreset(null); }}
                            max={endDate || undefined}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => { setEndDate(e.target.value); setActivePreset(null); }}
                            min={startDate || undefined}
                            max={new Date().toISOString().split('T')[0]}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                        />
                    </div>

                    {/* Report Type Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
                        <select
                            value={reportType}
                            onChange={(e) => setReportType(e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                        >
                            {REPORT_TYPES.map(f => (
                                <option key={f.value} value={f.value}>{f.label}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={generateReport}
                        disabled={loading}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-md shadow-sm transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Generating...' : 'Generate Report'}
                    </button>

                    <button
                        onClick={handleDownloadCurrent}
                        disabled={!reportData || loading || isGeneratingPDF}
                        className="bg-gray-800 hover:bg-gray-900 text-white font-medium py-2 px-6 rounded-md shadow-sm transition-colors disabled:opacity-50"
                    >
                        {isGeneratingPDF ? 'Generating PDF...' : '⬇ Download PDF'}
                    </button>
                </div>

                {error && <p className="mt-4 text-sm text-red-600 font-medium">{error}</p>}

                {/* Active filter badges */}
                <div className="mt-3 flex flex-wrap gap-2">
                    <p className="text-xs text-gray-500 mr-1 self-center">Active filters:</p>
                    {activePreset && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                            📅 {activePreset}
                        </span>
                    )}
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        📊 {REPORT_TYPES.find(f => f.value === reportType)?.label}
                    </span>
                </div>
            </div>

            {/* Render Current Report Data */}
            {reportData && (
                <div id="report-content" className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
                    <div className="text-center mb-8 border-b pb-4">
                        {/* AdrenalineAds branding */}
                        <p className="text-sm font-semibold text-indigo-600 tracking-widest uppercase mb-1">AdrenalineAds</p>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {REPORT_TYPES.find(f => f.value === appliedReportType)?.label}
                        </h1>
                        <p className="text-gray-500 mt-2">Period: {startDate} to {endDate}</p>
                    </div>

                    {/* Charts Section – only if revenue or orders are visible */}
                    {(shouldShow(appliedReportType, 'revenue') || shouldShow(appliedReportType, 'orders')) && (
                        <div className="mb-8 bg-gray-50 p-6 rounded-lg">
                            <h3 className="text-xl font-bold border-b pb-2 mb-4">
                                Visual Analytics ({REPORT_TYPES.find(f => f.value === appliedReportType)?.label})
                            </h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {shouldShow(appliedReportType, 'revenue') && (
                                    <div className="h-64 bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-col">
                                        <h4 className="text-sm font-semibold text-gray-600 mb-2">Revenue vs Orders Trend</h4>
                                        <div className="flex-1">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={reportData.chartData || [{ name: startDate, Revenue: reportData.revenue.total, Orders: reportData.orders.total }]}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                    <XAxis dataKey="name" fontSize={12} />
                                                    <YAxis yAxisId="left" orientation="left" stroke="#4f46e5" fontSize={12} />
                                                    <YAxis yAxisId="right" orientation="right" stroke="#10b981" fontSize={12} />
                                                    <Tooltip />
                                                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                                                    <Bar yAxisId="left" dataKey="Revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                                                    <Bar yAxisId="right" dataKey="Orders" fill="#10b981" radius={[4, 4, 0, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                )}
                                {shouldShow(appliedReportType, 'customers') && (
                                    <div className="h-64 bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex flex-col">
                                        <h4 className="text-sm font-semibold text-gray-600 mb-2">Customer Growth Overview</h4>
                                        <div className="flex-1">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={reportData.customerChartData || [{ name: 'Active Shoppers', count: reportData.customers.orderingCount }, { name: 'New Customers', count: reportData.customers.newCount }]}>
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                    <XAxis dataKey="name" fontSize={12} />
                                                    <YAxis fontSize={12} />
                                                    <Tooltip />
                                                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                                                    <Line type="monotone" dataKey="count" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* 1. Revenue Overview */}
                        {shouldShow(appliedReportType, 'revenue') && (
                            <div className="bg-gray-50 p-6 rounded-lg">
                                <h3 className="text-lg font-bold border-b pb-2 mb-4">📈 Revenue Overview</h3>
                                <div className="space-y-3">
                                    <p className="flex justify-between"><span className="text-gray-600">Total Revenue:</span> <span className="font-semibold px-2">₹{reportData.revenue.total.toLocaleString()}</span></p>
                                    <p className="flex justify-between"><span className="text-gray-600">Avg Daily Revenue:</span> <span className="font-semibold px-2">₹{reportData.revenue.avgDaily.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span></p>
                                    <p className="flex justify-between"><span className="text-gray-600">Growth vs Prev:</span>
                                        <span className={`font-semibold px-2 ${reportData.revenue.growthVsPrev >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {reportData.revenue.growthVsPrev >= 0 ? '+' : ''}{reportData.revenue.growthVsPrev.toFixed(2)}%
                                        </span>
                                    </p>
                                    {reportData.revenue.topProducts?.length > 0 && (
                                        <div className="mt-2">
                                            <p className="text-sm text-gray-500 font-medium mb-2">Top Products:</p>
                                            {reportData.revenue.topProducts.slice(0, 5).map((p, i) => (
                                                <p key={i} className="text-sm flex justify-between ml-2">
                                                    <span className="text-gray-700">{i + 1}. {p.name}</span>
                                                    <span className="font-medium">₹{p.revenue.toLocaleString()}</span>
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* 2. Customer Analytics */}
                        {shouldShow(appliedReportType, 'customers') && (
                            <div className="bg-gray-50 p-6 rounded-lg">
                                <h3 className="text-lg font-bold border-b pb-2 mb-4">👥 Customer Analytics</h3>
                                <div className="space-y-3">
                                    <p className="flex justify-between"><span className="text-gray-600">New Customers:</span> <span className="font-semibold px-2">{reportData.customers.newCount}</span></p>
                                    <p className="flex justify-between"><span className="text-gray-600">Active Shoppers:</span> <span className="font-semibold px-2">{reportData.customers.orderingCount}</span></p>
                                    <div className="mt-4">
                                        <p className="text-sm text-gray-500 font-medium mb-2">Top Spenders:</p>
                                        {reportData.customers.topCustomers.slice(0, 3).map((c, i) => (
                                            <p key={i} className="text-sm flex justify-between ml-2"><span className="text-gray-700">{i + 1}. {c.name}</span> <span className="font-medium">₹{c.spend.toLocaleString()}</span></p>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 3. Orders & Transactions */}
                        {shouldShow(appliedReportType, 'orders') && (
                            <div className="bg-gray-50 p-6 rounded-lg">
                                <h3 className="text-lg font-bold border-b pb-2 mb-4">🛒 Orders & Transactions</h3>
                                <div className="space-y-3">
                                    <p className="flex justify-between"><span className="text-gray-600">Total Orders:</span> <span className="font-semibold px-2">{reportData.orders.total}</span></p>
                                    <p className="flex justify-between"><span className="text-gray-600">Avg Order Value:</span> <span className="font-semibold px-2">₹{reportData.orders.avgOrderValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span></p>
                                    <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                                        <div className="bg-green-100 p-2 rounded"><p className="text-xs text-green-800 uppercase tracking-wide">Completed</p><p className="font-bold">{reportData.orders.breakdown.completed}</p></div>
                                        <div className="bg-yellow-100 p-2 rounded"><p className="text-xs text-yellow-800 uppercase tracking-wide">Pending</p><p className="font-bold">{reportData.orders.breakdown.pending}</p></div>
                                        <div className="bg-red-100 p-2 rounded"><p className="text-xs text-red-800 uppercase tracking-wide">Cancelled</p><p className="font-bold">{reportData.orders.breakdown.cancelled}</p></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 4. Product Performance & 5. Health */}
                        {(shouldShow(appliedReportType, 'products') || shouldShow(appliedReportType, 'health')) && (
                            <div className="bg-gray-50 p-6 rounded-lg">
                                <h3 className="text-lg font-bold border-b pb-2 mb-4">💡 Health & Products</h3>
                                <div className="space-y-4">
                                    {shouldShow(appliedReportType, 'products') && (
                                        <div>
                                            <p className="text-sm text-gray-500 font-medium mb-1">Most Ordered Product:</p>
                                            <p className="font-medium text-indigo-700">{reportData.products?.mostOrdered || 'N/A'}</p>
                                        </div>
                                    )}
                                    {shouldShow(appliedReportType, 'health') && (
                                        <>
                                            <div className="flex justify-between items-center bg-white p-3 rounded shadow-sm">
                                                <span className="text-gray-600 font-medium">Cancellation Rate:</span>
                                                <span className={`font-bold ${reportData.healthSummary.cancellationRate > 10 ? 'text-red-600' : 'text-green-600'}`}>
                                                    {reportData.healthSummary.cancellationRate.toFixed(1)}%
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center bg-white p-3 rounded shadow-sm border-l-4 border-indigo-500">
                                                <span className="text-gray-600 font-medium">Overall Health:</span>
                                                <span className="font-bold text-lg">{reportData.healthSummary.rating}</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* History Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-bold text-gray-800">Report History</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Period</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Generated By</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Generated At</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Downloaded</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {reportHistory.length > 0 ? (
                                reportHistory.map((report) => (
                                    <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 border-b">
                                            {new Date(report.startDate).toLocaleDateString()} to {new Date(report.endDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-b">
                                            {report.generator?.username || 'Admin'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-b">
                                            {new Date(report.generatedAt).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap border-b">
                                            {report.downloadedAt ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Yes</span>
                                            ) : (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">No</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium border-b">
                                            <button
                                                onClick={() => handleDownloadHistorical(report)}
                                                disabled={isGeneratingPDF}
                                                className="text-indigo-600 hover:text-indigo-900 disabled:opacity-50"
                                            >
                                                {isGeneratingPDF ? 'Generating...' : 'View & Download'}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-sm text-gray-500">
                                        No reports generated yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ReportPage;
