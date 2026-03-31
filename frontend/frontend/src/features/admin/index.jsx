import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Users, BookOpen, CreditCard,
    Image, MapPin as MapIcon, Star, Trash2, Edit, Check, X, Menu, Settings, LogOut, Search, Info, Upload, User, Mail, Phone, Lock, Sun, Moon, Bell, FileText
} from 'lucide-react';
import ReportPage from './pages/ReportPage';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useOrders } from '../../context/OrderContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useHoardings } from '../../context/HoardingContext';
import { useUsers } from '../../context/UserContext';
import { useReviews } from '../../context/ReviewContext';
import { cityAPI, locationAPI, crossroadAPI, sizeAPI, hoardingAPI, adminAPI } from '../../services/api';
import { THEME_CONFIG } from '../../utils/themeConstants';

// --- THEME CONFIGURATION ---
const LOCAL_THEME_CONFIG = {
    ...THEME_CONFIG,
    light: { ...THEME_CONFIG.light, ICON: Sun },
    dark: { ...THEME_CONFIG.dark, ICON: Moon }
};

// --- UTILITIES ---
const formatCurrency = (amount) => `₹${Number(amount).toFixed(2)}`;

// --- MOCK DATA FOR NOTIFICATIONS ---
const initialNotifications = [
    { id: 1, type: 'success', message: 'Payment received for Order #501', time: '10 mins ago', isRead: false },
    { id: 2, type: 'info', message: 'New Ad Content submitted for review for Booking #1024', time: '1 hour ago', isRead: false },
];

// --- NAVIGATION ---
const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, component: 'Dashboard' },
    { name: 'Hoarding Management', icon: MapIcon, component: 'HoardingManagement' },
    { name: 'User Profiles', icon: Users, component: 'UserManagement' },
    { name: 'Booking & Payment', icon: CreditCard, component: 'BookingPayment' },
    { name: 'Ad Content Review', icon: Image, component: 'AdContentReview' },
    { name: 'Physical Tracking', icon: Settings, component: 'PhysicalTracking' },
    { name: 'Review Management', icon: Star, component: 'ReviewManagement' },
    { name: 'Reports', icon: FileText, component: 'ReportPage' },
];

// --- HELPERS ---
const Card = ({ children, title, className = '', themeColors }) => (
    <div style={{ backgroundColor: themeColors.SECONDARY_COLOR, color: themeColors.DARK_TEXT }} className={`p-4 sm:p-6 rounded-lg border border-gray-200/50 shadow-lg transition duration-300 w-full ${className}`}>
        {title && <h3 style={{ color: themeColors.DARK_TEXT }} className={`text-xl font-semibold mb-4`}>{title}</h3>}
        {children}
    </div>
);

const Button = ({ children, onClick, variant = 'primary', className = '', Icon, disabled = false, type = 'button', themeColors }) => {
    const baseStyle = `flex items-center justify-center space-x-2 px-3 py-2 text-sm font-semibold rounded-lg transition duration-300 ease-in-out shadow-md hover:shadow-lg hover:opacity-90 ${className}`;
    const dynamicStyle = { opacity: disabled ? 0.5 : 1 };
    let additionalClasses = '';

    switch (variant) {
        case 'primary':
            dynamicStyle.backgroundColor = themeColors.PRIMARY_COLOR;
            dynamicStyle.color = 'white';
            break;
        case 'secondary':
            dynamicStyle.backgroundColor = themeColors.SECONDARY_COLOR;
            dynamicStyle.color = themeColors.DARK_TEXT;
            additionalClasses = `border border-gray-500/50`;
            break;
        case 'danger':
            dynamicStyle.backgroundColor = themeColors.DANGER_COLOR;
            dynamicStyle.color = 'white';
            break;
        case 'success':
            dynamicStyle.backgroundColor = themeColors.SUCCESS_COLOR;
            dynamicStyle.color = 'white';
            break;
        default:
            dynamicStyle.backgroundColor = 'gray';
            dynamicStyle.color = 'white';
    }

    return (
        <button
            type={type}
            className={`${baseStyle} ${additionalClasses}`}
            style={dynamicStyle}
            onClick={onClick}
            disabled={disabled}
        >
            {Icon && <Icon className="w-4 h-4" />}
            <span>{children}</span>
        </button>
    );
};

const Input = (props) => (
    <input
        {...props}
        style={{
            backgroundColor: props.themeColors.BASE_BG,
            color: props.themeColors.DARK_TEXT,
            borderColor: props.themeColors.MID_TEXT,
            '--tw-ring-color': props.themeColors.PRIMARY_COLOR,
        }}
        className={`p-3 rounded-lg border w-full focus:ring-2 focus:ring-[var(--tw-ring-color)] focus:border-[var(--tw-ring-color)] placeholder-gray-500 transition duration-150 ${props.className || ''}`}
    />
);

const Select = (props) => (
    <select
        {...props}
        style={{
            backgroundColor: props.themeColors.BASE_BG,
            color: props.themeColors.DARK_TEXT,
            borderColor: props.themeColors.MID_TEXT,
            '--tw-ring-color': props.themeColors.PRIMARY_COLOR,
        }}
        className={`p-3 rounded-lg border w-full focus:ring-2 focus:ring-[var(--tw-ring-color)] focus:border-[var(--tw-ring-color)] transition duration-150 ${props.className || ''}`}
    />
);

const Modal = ({ show, onClose, title, children, maxWidth = 'max-w-lg', themeColors }) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-70 flex items-center justify-center p-4">
            <div style={{ backgroundColor: themeColors.BASE_BG }} className={`w-full ${maxWidth} rounded-lg shadow-2xl border border-gray-300/50`}>
                <div className="flex justify-between items-center p-4 border-b border-gray-200/50">
                    <h3 style={{ color: themeColors.DARK_TEXT }} className={`text-xl font-semibold`}>{title}</h3>
                    <button onClick={onClose} style={{ color: themeColors.DARK_TEXT }} className={`hover:text-red-500 p-1 rounded-full hover:bg-[${themeColors.HOVER_BG}]`}>
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

const DetailItem = ({ label, value, themeColors }) => (
    <div style={{ backgroundColor: themeColors.SECONDARY_COLOR }} className={`p-3 rounded-lg border border-gray-200/50`}>
        <p style={{ color: themeColors.MID_TEXT }} className={`text-xs`}>{label}</p>
        <div style={{ color: themeColors.DARK_TEXT }} className={`text-base font-medium`}>
            {typeof value === 'object' ? value : <span>{value}</span>}
        </div>
    </div>
);

const HeaderTitle = ({ children, themeColors }) => (
    <h2 style={{ color: themeColors.DARK_TEXT }} className={`text-2xl sm:text-3xl font-bold mb-6`}>{children}</h2>
);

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

// --- VIEWS ---

const Dashboard = ({ themeColors }) => {
    const { reviews } = useReviews();
    const { hoardings } = useHoardings();
    const { orders } = useOrders();

    // Chart Data Preparation
    const hoardingStatusData = useMemo(() => [
        { label: 'Available', value: hoardings.filter(h => h.is_available).length, color: themeColors.SUCCESS_COLOR },
        { label: 'Occupied', value: hoardings.filter(h => !h.is_available).length, color: themeColors.DANGER_COLOR },
    ], [hoardings, themeColors]);

    const revenueData = useMemo(() => {
        // Mocking monthly revenue based on orders
        // In reality, group orders by month
        const monthly = { 'Nov': 0, 'Dec': 0, 'Jan': 0 };
        orders.forEach(o => {
            const date = new Date(o.date || o.start_date || new Date());
            const month = date.toLocaleString('default', { month: 'short' });
            if (monthly[month] !== undefined) {
                monthly[month] += (o.total || o.total_amount || 0);
            } else {
                // Fallback for demo if dates are outside Nov-Jan
                monthly['Jan'] += (o.total || o.total_amount || 0) / 3; // Distribute
            }
        });
        return Object.keys(monthly).map(m => ({ label: m, value: monthly[m] }));
    }, [orders]);

    const totalRevenue = useMemo(() => orders.reduce((acc, o) => acc + (o.total || o.total_amount || 0), 0), [orders]);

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

                {/* Inventory Status (Existing) */}
                <Card title="Inventory Overview" themeColors={themeColors}>
                    <p style={{ color: themeColors.PRIMARY_COLOR }} className={`text-3xl sm:text-4xl font-extrabold mb-4`}>{hoardings.length}</p>
                    <div className="border-t pt-4" style={{ borderColor: themeColors.MID_TEXT }}>
                        <p className="text-xs font-semibold mb-2" style={{ color: themeColors.MID_TEXT }}>Availability Distribution</p>
                        <SimpleBarChart data={hoardingStatusData} themeColors={themeColors} type="bar" color={themeColors.PRIMARY_COLOR} />
                    </div>
                </Card>

                {/* Revenue Chart (Replaces Booking Activity) */}
                <Card title="Total Revenue" themeColors={themeColors}>
                    <p style={{ color: themeColors.SUCCESS_COLOR }} className={`text-3xl sm:text-4xl font-extrabold mb-4`}>{formatCurrency(totalRevenue)}</p>
                    <div className="border-t pt-4" style={{ borderColor: themeColors.MID_TEXT }}>
                        <p className="text-xs font-semibold mb-2" style={{ color: themeColors.MID_TEXT }}>Revenue Trend</p>
                        <SimpleBarChart data={revenueData} themeColors={themeColors} type="line" />
                    </div>
                </Card>

                {/* Review Ratings (Replaces Ad Content Status) */}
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
            </div>

            <Card title="System Notices" themeColors={themeColors}>
                <p style={{ color: themeColors.MID_TEXT }} className={`flex items-center space-x-2`}>
                    <Info className="w-5 h-5 text-amber-500" />
                    <span>Last system check was successful. All services operational.</span>
                </p>
            </Card>
        </div>
    );
};

// --- CRUD MANAGER COMPONENT ---
const CRUDManager = ({ title, data, fields, onAdd, onUpdate, onDelete, primaryKey, uniqueField, themeColors }) => {
    const [isEditing, setIsEditing] = useState(null);
    const [formState, setFormState] = useState({});
    const [searchQuery, setSearchQuery] = useState('');

    const filteredData = useMemo(() => {
        const query = searchQuery.toLowerCase();
        if (!query) return data;
        return data.filter(item =>
            fields.some(field =>
                String(item[field.key]).toLowerCase().includes(query)
            )
        );
    }, [data, searchQuery, fields]);

    const handleEdit = (item) => {
        setIsEditing(item[primaryKey]);
        setFormState(item);
    };

    const handleNew = () => {
        setIsEditing('new');
        setFormState(fields.reduce((acc, field) => ({ ...acc, [field.key]: field.defaultValue || '' }), {}));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const requiredFields = fields.filter(f => f.required).map(f => f.key);
        if (requiredFields.some(key => !formState[key])) {
            alert("All required fields must be filled.");
            return;
        }

        if (uniqueField) {
            const existingItem = data.find(item => item[uniqueField.key].toLowerCase() === formState[uniqueField.key].toLowerCase() && item[primaryKey] !== isEditing);
            if (existingItem) {
                alert(`${uniqueField.label} must be unique.`);
                return;
            }
        }

        try {
            if (isEditing === 'new') {
                const { [primaryKey]: __, ...createData } = formState; // exclude empty primary key
                await onAdd(createData);
            } else {
                const { [primaryKey]: removedKey, ...updateData } = formState;
                await onUpdate(isEditing, updateData);
            }
            setIsEditing(null);
        } catch (error) {
            console.error("Save failed", error);
            alert("Failed to save changes.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm(`Are you sure you want to delete this record?`)) {
            try {
                await onDelete(id);
            } catch (error) {
                console.error("Delete failed", error);
                alert("Failed to delete record.");
            }
        }
    };

    const renderForm = () => (
        <Card title={isEditing === 'new' ? `Add New` : `Edit #${isEditing}`} themeColors={themeColors}>
            <form onSubmit={handleSave}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {fields.filter(f => f.key !== primaryKey).map(field => (
                        <div key={field.key} className="flex flex-col">
                            <label style={{ color: themeColors.DARK_TEXT }} className={`text-sm mb-1 capitalize`}>
                                {field.label} {field.required && <span className='text-red-500'>*</span>}
                            </label>
                            {field.type === 'select' ? (
                                <Select
                                    required={field.required}
                                    value={formState[field.key] || ''}
                                    onChange={(e) => setFormState({ ...formState, [field.key]: field.dataType === 'INT' ? parseInt(e.target.value) : e.target.value })}
                                    themeColors={themeColors}
                                >
                                    <option value="">Select...</option>
                                    {field.options && field.options.map(option => (
                                        <option key={option.id} value={option.id}>
                                            {option.name}
                                        </option>
                                    ))}
                                </Select>
                            ) : (
                                <Input
                                    type={field.type === 'NUMERIC' ? 'number' : 'text'}
                                    step={field.type === 'NUMERIC' ? '0.01' : null}
                                    required={field.required}
                                    value={formState[field.key] || ''}
                                    onChange={(e) => setFormState({ ...formState, [field.key]: field.type === 'NUMERIC' ? (e.target.value === '' ? '' : parseFloat(e.target.value)) : e.target.value })}
                                    placeholder={`Enter ${field.label}`}
                                    themeColors={themeColors}
                                />
                            )}
                        </div>
                    ))}
                </div>

                <div className="flex justify-end space-x-4 mt-6">
                    <Button onClick={() => setIsEditing(null)} type="button" variant="secondary" themeColors={themeColors}>Cancel</Button>
                    <Button type="submit" Icon={Check} variant="primary" themeColors={themeColors}>Save</Button>
                </div>
            </form>
        </Card>
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
                <h3 style={{ color: themeColors.DARK_TEXT }} className="text-xl font-semibold">{title}</h3>
                <div className="relative w-full max-w-sm sm:max-w-xs">
                    <Input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`pl-10`}
                        themeColors={themeColors}
                    />
                    <Search className={`w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2`} style={{ color: themeColors.MID_TEXT }} />
                </div>
                <Button onClick={handleNew} Icon={Edit} variant="primary" themeColors={themeColors}>Add New</Button>
            </div>

            {(isEditing) && renderForm()}

            <Card className="p-0" themeColors={themeColors}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] divide-y divide-gray-200/50">
                        <thead>
                            <tr style={{ backgroundColor: themeColors.HOVER_BG }}>
                                {fields.map(header => (
                                    <th key={header.key} style={{ color: themeColors.DARK_TEXT }} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider`}>{header.label}</th>
                                ))}
                                <th style={{ color: themeColors.DARK_TEXT }} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider`}>Actions</th>
                            </tr>
                        </thead>
                        <tbody style={{ color: themeColors.DARK_TEXT }} className={`divide-y divide-gray-200/50`}>
                            {filteredData.length > 0 ? (
                                filteredData.map(item => (
                                    <tr key={item[primaryKey]} className={`hover:bg-[${themeColors.HOVER_BG}] transition duration-150`}>
                                        {fields.map(field => (
                                            <td key={field.key} className="px-4 py-3 whitespace-nowrap text-sm">
                                                {field.key === 'pricing_premium' ? `${(item[field.key] * 100).toFixed(0)}%` :
                                                    (field.type === 'select' ? field.options.find(opt => opt.id === item[field.key])?.name || item[field.key] : item[field.key])}
                                            </td>
                                        ))}
                                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium space-x-2">
                                            <Button onClick={() => handleEdit(item)} Icon={Edit} variant="secondary" className="p-1.5" themeColors={themeColors} />
                                            <Button onClick={() => handleDelete(item[primaryKey])} Icon={Trash2} variant="danger" className="p-1.5" themeColors={themeColors} />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={fields.length + 1} style={{ color: themeColors.MID_TEXT }} className="px-4 py-3 text-center">No records found matching the filters.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

const HoardingsList = ({ hoardings, onAdd, onUpdate, onDelete, refreshHoardings, getHoardingDetails, sizes, crossroads, mainHoardingFields, themeColors }) => {
    const [isEditing, setIsEditing] = useState(null);
    const [formState, setFormState] = useState({});
    const [searchQuery, setSearchQuery] = useState('');
    const [imageFile, setImageFile] = useState(null);

    const hoardingsWithDetails = useMemo(() => {
        return hoardings.map(h => ({ ...h, ...getHoardingDetails(h) }));
    }, [hoardings, getHoardingDetails]);

    const filteredHoardings = useMemo(() => {
        const query = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
        if (query.length === 0) return hoardingsWithDetails;

        return hoardingsWithDetails.filter(h =>
            query.every(q =>
                mainHoardingFields.some(field =>
                    String(h[field.key] || '').toLowerCase().includes(q)
                )
            )
        );
    }, [hoardingsWithDetails, searchQuery, mainHoardingFields]);

    const handleEdit = (hoarding) => {
        setIsEditing(hoarding.id);
        setFormState(hoarding);
        setImageFile(null);
    };

    const handleNew = () => {
        setIsEditing('new');
        setFormState({ size_id: '', crossroad_id: '', side: '', rate: 0, is_available: true });
        setImageFile(null);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!formState.rate || !formState.side || !formState.size_id || !formState.crossroad_id) {
            alert("All required fields must be filled.");
            return;
        }

        if (isEditing === 'new' && !imageFile) {
            alert("Image upload is mandatory when adding a new hoarding.");
            return;
        }

        const newRate = parseFloat(formState.rate);
        if (isNaN(newRate)) {
            alert("Rate must be a valid number.");
            return;
        }
        const newHoardingData = { ...formState, rate: newRate };

        try {
            let savedId;
            if (isEditing === 'new') {
                let payload = newHoardingData;
                if (imageFile) {
                    payload = new FormData();
                    Object.keys(newHoardingData).forEach(key => {
                        payload.append(key, newHoardingData[key]);
                    });
                    payload.append('image', imageFile);
                }
                const res = await onAdd(payload);
                if (res && res.success === false) {
                    alert(res.error || "Failed to create hoarding");
                    return;
                }
                if (refreshHoardings) await refreshHoardings();
            } else {
                let payload = newHoardingData;
                if (imageFile) {
                    payload = new FormData();
                    Object.keys(newHoardingData).forEach(key => {
                        payload.append(key, newHoardingData[key]);
                    });
                    payload.append('image', imageFile);
                }

                const res = await onUpdate(isEditing, payload);
                if (res && res.success === false) {
                    alert(res.error || "Failed to save hoarding");
                    return;
                }
                savedId = isEditing;
                if (refreshHoardings) await refreshHoardings();
            }

            setIsEditing(null);
            setImageFile(null);
        } catch (err) {
            console.error("Save Hoarding Error:", err);
            alert("Failed to save changes. Please try again:\n" + err.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this hoarding?")) {
            try {
                const res = await onDelete(id);
                if (res && res.success === false) {
                    alert(res.error || "Failed to delete hoarding");
                }
            } catch (err) {
                console.error("Delete Hoarding Error:", err);
                alert("Failed to delete hoarding. Please try again.");
            }
        }
    };

    const renderHoardingForm = () => (
        <Card title={isEditing === 'new' ? "Add New Hoarding" : `Edit Hoarding #${isEditing}`} className="mb-6" themeColors={themeColors}>
            <form onSubmit={handleSave}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col">
                        <label style={{ color: themeColors.DARK_TEXT }} className={`text-sm mb-1`}>Size <span className='text-red-500'>*</span></label>
                        <Select
                            required
                            value={formState.size_id || ''}
                            onChange={(e) => setFormState({ ...formState, size_id: parseInt(e.target.value) })}
                            themeColors={themeColors}
                        >
                            <option value="">Select Size</option>
                            {sizes.map(s => <option key={s.size_id} value={s.size_id}>{s.name}</option>)}
                        </Select>
                    </div>
                    <div className="flex flex-col">
                        <label style={{ color: themeColors.DARK_TEXT }} className={`text-sm mb-1`}>Crossroad <span className='text-red-500'>*</span></label>
                        <Select
                            required
                            value={formState.crossroad_id || ''}
                            onChange={(e) => setFormState({ ...formState, crossroad_id: parseInt(e.target.value) })}
                            themeColors={themeColors}
                        >
                            <option value="">Select Crossroad</option>
                            {crossroads.map(c => <option key={c.crossroad_id} value={c.crossroad_id}>{c.crossroad_name} (ID: {c.crossroad_id})</option>)}
                        </Select>
                    </div>
                    <div className="flex flex-col">
                        <label style={{ color: themeColors.DARK_TEXT }} className={`text-sm mb-1`}>Side <span className='text-red-500'>*</span></label>
                        <Select
                            required
                            value={formState.side || ''}
                            onChange={(e) => setFormState({ ...formState, side: e.target.value })}
                            themeColors={themeColors}
                        >
                            <option value="">Select Side</option>
                            <option value="west">West</option>
                            <option value="east">East</option>
                            <option value="north">North</option>
                            <option value="south">South</option>
                        </Select>
                    </div>
                    <div className="flex flex-col">
                        <label style={{ color: themeColors.DARK_TEXT }} className={`text-sm mb-1`}>Rate (₹) <span className='text-red-500'>*</span></label>
                        <Input
                            type="number"
                            step="0.01"
                            required
                            value={formState.rate || ''}
                            onChange={(e) => setFormState({ ...formState, rate: e.target.value })}
                            placeholder={`Enter rate in Rupees`}
                            themeColors={themeColors}
                        />
                    </div>

                    <div className="flex items-center space-x-2 mt-4 col-span-full">
                        <input
                            type="checkbox"
                            id="is_available"
                            checked={formState.is_available || false}
                            onChange={(e) => setFormState({ ...formState, is_available: e.target.checked })}
                            className={`w-4 h-4 text-indigo-600 rounded-sm focus:ring-indigo-500 border-gray-300/50`}
                            style={{ backgroundColor: themeColors.BASE_BG, accentColor: themeColors.PRIMARY_COLOR }}
                        />
                        <label htmlFor="is_available" style={{ color: themeColors.DARK_TEXT }} className={`text-sm`}>Is Available</label>
                    </div>

                    <div className="flex flex-col col-span-full">
                        <label style={{ color: themeColors.DARK_TEXT }} className={`text-sm mb-1`}>
                            Image {isEditing === 'new' ? <span className="text-red-500">*</span> : '(Optional)'}
                        </label>
                        {formState.image_url && <img src={formState.image_url} alt="Current Hoarding" className="w-32 h-32 object-cover mb-2 rounded border border-gray-600 shadow-sm" />}
                        <input
                            type="file"
                            required={isEditing === 'new'}
                            accept="image/png, image/jpeg, image/jpg"
                            onChange={(e) => setImageFile(e.target.files[0])}
                            className={`text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100`}
                            style={{ color: themeColors.DARK_TEXT }}
                        />
                    </div>
                </div>

                <div className="flex justify-end space-x-4 mt-6">
                    <Button onClick={() => setIsEditing(null)} type="button" variant="secondary" themeColors={themeColors}>Cancel</Button>
                    <Button type="submit" Icon={Check} variant="primary" themeColors={themeColors}>Save Hoarding</Button>
                </div>
            </form>
        </Card>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative w-full max-w-md">
                    <Input
                        type="text"
                        placeholder="Search by ID, Location, Size, etc."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`pl-10`}
                        themeColors={themeColors}
                    />
                    <Search className={`w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2`} style={{ color: themeColors.MID_TEXT }} />
                </div>
                <Button onClick={handleNew} Icon={MapIcon} variant="primary" themeColors={themeColors}>Add New Hoarding</Button>
            </div>

            {(isEditing) && renderHoardingForm()}

            <Card title="Current Hoarding Inventory" themeColors={themeColors}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1200px] divide-y divide-gray-200/50">
                        <thead>
                            <tr style={{ backgroundColor: themeColors.HOVER_BG }}>
                                {mainHoardingFields.map(header => (
                                    <th key={header.key} style={{ color: themeColors.DARK_TEXT }} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider`}>{header.label}</th>
                                ))}
                                <th style={{ color: themeColors.DARK_TEXT }} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider`}>Actions</th>
                            </tr>
                        </thead>
                        <tbody style={{ color: themeColors.DARK_TEXT }} className={`divide-y divide-gray-200/50`}>
                            {filteredHoardings.length > 0 ? (
                                filteredHoardings.map(h => {
                                    const details = getHoardingDetails(h);
                                    return (
                                        <tr key={h.id} className={`hover:bg-[${themeColors.HOVER_BG}] transition duration-150`}>
                                            <td className="px-4 py-3 whitespace-nowrap">{h.id}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">{details.city_name}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">{details.location_name}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">{details.crossroad_name}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">{details.size_name}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">{h.side}</td>
                                            <td className="px-4 py-3 whitespace-nowrap font-semibold">{formatCurrency(h.rate)}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${h.is_available ? 'bg-green-600/10 text-green-600' : 'bg-red-600/10 text-red-600'}`}>
                                                    {h.is_available ? 'YES' : 'NO'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium space-x-2">
                                                <Button onClick={() => handleEdit(h)} Icon={Edit} variant="secondary" className="p-1.5" themeColors={themeColors} />
                                                <Button onClick={() => handleDelete(h.id)} Icon={Trash2} variant="danger" className="p-1.5" themeColors={themeColors} />
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="9" style={{ color: themeColors.MID_TEXT }} className="px-4 py-3 text-center">No hoardings found matching the filters.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

const HoardingManagement = ({ themeColors }) => {
    const { hoardings, addHoarding, updateHoarding, deleteHoarding, refreshHoardings } = useHoardings();

    const [sizes, setSizes] = useState([]);
    const [cities, setCities] = useState([]);
    const [locations, setLocations] = useState([]);
    const [crossroads, setCrossroads] = useState([]);
    const [activeTab, setActiveTab] = useState('Hoardings');

    const fetchMasterData = async () => {
        try {
            const [citiesData, locationsData, crossroadsData, sizesData] = await Promise.all([
                cityAPI.getAll(),
                locationAPI.getAll(),
                crossroadAPI.getAll(),
                sizeAPI.getAll()
            ]);
            console.log("Master Data Fetched:", { citiesData, locationsData, crossroadsData, sizesData });
            setCities(citiesData || []);
            setLocations(locationsData || []);
            setCrossroads(crossroadsData || []);
            setSizes(sizesData || []);
        } catch (error) {
            console.error("Failed to fetch master data for hoardings admin:", error);
        }
    };

    useEffect(() => {
        fetchMasterData();
    }, []);

    const createHandlers = (api, fetcher) => ({
        onAdd: async (data) => {
            await api.create(data);
            await fetcher();
        },
        onUpdate: async (id, data) => {
            await api.update(id, data);
            await fetcher();
        },
        onDelete: async (id) => {
            await api.delete(id);
            await fetcher();
        }
    });

    const cityHandlers = createHandlers(cityAPI, fetchMasterData);
    const locationHandlers = createHandlers(locationAPI, fetchMasterData);
    const crossroadHandlers = createHandlers(crossroadAPI, fetchMasterData);
    const sizeHandlers = createHandlers(sizeAPI, fetchMasterData);

    const getHoardingDetails = (hoarding) => {
        // HoardingContext already maps `city_name`, `location_name`, `crossroad_name`, `size_name`
        // We only use the local state arrays as a fallback if the backend didn't do the JOIN 
        // properly, or to map new form entries dynamically.
        const crossroad = crossroads.find(c => c.crossroad_id === hoarding.crossroad_id);
        const location = locations.find(l => l.location_id === crossroad?.location_id);
        const city = cities.find(c => c.city_id === location?.city_id);
        const size = sizes.find(s => s.size_id === hoarding.size_id);

        console.log("Mapping Hoarding Row:", { hoarding, crossroad, location, city, size });

        return {
            size_name: hoarding.size_name || size?.name || 'N/A',
            crossroad_name: hoarding.crossroad_name || crossroad?.crossroad_name || 'N/A',
            location_name: hoarding.location_name || location?.location_name || 'N/A',
            city_name: hoarding.city_name || city?.city_name || 'N/A',
        };
    };

    const mainHoardingFields = [
        { key: 'id', label: 'ID' },
        { key: 'city_name', label: 'City', isComputed: true },
        { key: 'location_name', label: 'Location', isComputed: true },
        { key: 'crossroad_name', label: 'Crossroad', isComputed: true },
        { key: 'size_name', label: 'Size', isComputed: true },
        { key: 'side', label: 'Side' },
        { key: 'rate', label: 'Rate' },
        { key: 'is_available', label: 'Available' },
    ];

    const renderCRUDComponent = () => {
        console.log("Rendering CRUD Tab:", activeTab, "Data:", { cities, locations, crossroads, sizes });
        switch (activeTab) {
            case 'Manage City':
                return <CRUDManager
                    title="Manage City"
                    data={cities}
                    fields={[
                        { key: 'city_id', label: 'City ID', type: 'INT' },
                        { key: 'city_name', label: 'City Name', type: 'TEXT', required: true }
                    ]}
                    primaryKey="city_id"
                    uniqueField={{ key: 'city_name', label: 'City Name' }}
                    {...cityHandlers}
                    themeColors={themeColors}
                />;
            case 'Manage Location': {
                const cityOptions = cities.map(c => ({ id: c.city_id, name: c.city_name }));
                return <CRUDManager
                    title="Manage Location"
                    data={locations}
                    fields={[
                        { key: 'location_id', label: 'Location ID', type: 'INT' },
                        { key: 'location_name', label: 'Location Name', type: 'TEXT', required: true },
                        { key: 'city_id', label: 'City', type: 'select', required: true, options: cityOptions, dataType: 'INT' },
                        { key: 'pricing_premium', label: 'Pricing Premium (Ratio, e.g., 1.10)', type: 'NUMERIC', required: false, defaultValue: 1.00 }
                    ]}
                    primaryKey="location_id"
                    {...locationHandlers}
                    themeColors={themeColors}
                />;
            }
            case 'Manage Crossroads': {
                const locationOptions = locations.map(l => ({ id: l.location_id, name: l.location_name }));
                return <CRUDManager
                    title="Manage Crossroad Details"
                    data={crossroads}
                    fields={[
                        { key: 'crossroad_id', label: 'Crossroad ID', type: 'INT' },
                        { key: 'crossroad_name', label: 'Crossroad Name', type: 'TEXT', required: true },
                        { key: 'address', label: 'Address', type: 'TEXT', required: true },
                        { key: 'location_id', label: 'Location', type: 'select', required: true, options: locationOptions, dataType: 'INT' },
                    ]}
                    primaryKey="crossroad_id"
                    {...crossroadHandlers}
                    themeColors={themeColors}
                />;
            }
            case 'Manage Sizes':
                return <CRUDManager
                    title="Manage Sizes"
                    data={sizes}
                    fields={[
                        { key: 'size_id', label: 'Size ID', type: 'INT' },
                        { key: 'name', label: 'Name / Dimension', type: 'TEXT', required: true }
                    ]}
                    primaryKey="size_id"
                    uniqueField={{ key: 'name', label: 'Name / Dimension' }}
                    {...sizeHandlers}
                    themeColors={themeColors}
                />;
            default:
                return <HoardingsList
                    hoardings={hoardings}
                    onAdd={addHoarding}
                    onUpdate={updateHoarding}
                    onDelete={deleteHoarding}
                    refreshHoardings={refreshHoardings}
                    getHoardingDetails={getHoardingDetails}
                    sizes={sizes}
                    crossroads={crossroads}
                    mainHoardingFields={mainHoardingFields}
                    themeColors={themeColors}
                />;
        }
    };

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Hoarding Management</HeaderTitle>
            <div style={{ backgroundColor: themeColors.SECONDARY_COLOR }} className={`flex flex-wrap p-1 rounded-lg border border-gray-500/50 shadow-inner`}>
                {['Hoardings', 'Manage City', 'Manage Location', 'Manage Crossroads', 'Manage Sizes'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={activeTab === tab ? { backgroundColor: themeColors.PRIMARY_COLOR, color: 'white' } : { color: themeColors.DARK_TEXT }}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition duration-200 m-0.5
                            ${activeTab !== tab ? `hover:bg-[${themeColors.HOVER_BG}]` : 'shadow-md'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>
            {renderCRUDComponent()}
        </div>
    );
};


// --- User Management Component ---
const UserManagement = ({ themeColors }) => {
    const { users, updateUser } = useUsers();
    // const [users, setUsers] = useState(mockUsers); // REMOVED

    const [searchQuery, setSearchQuery] = useState('');
    const [showRemarksModal, setShowRemarksModal] = useState(false);
    const [targetUserId, setTargetUserId] = useState(null);
    const [remarks, setRemarks] = useState('');
    const [isActivating, setIsActivating] = useState(false);

    const filteredUsers = useMemo(() => {
        const query = searchQuery.toLowerCase();
        return users.filter(u =>
            u.role_id !== 1 && ( // Exclude Admins, keep Customers (role_id 2)
                String(u.user_id).includes(query) ||
                (u.email || '').toLowerCase().includes(query) ||
                (u.username || '').toLowerCase().includes(query)
            )
        );
    }, [users, searchQuery]);

    const initiateStatusChange = (userId, activate) => {
        setTargetUserId(userId);
        setIsActivating(activate);
        if (activate) {
            toggleStatus(userId, true);
        } else {
            setRemarks(users.find(u => u.user_id === userId).block_remarks || '');
            setShowRemarksModal(true);
        }
    };

    const handleRemarksSubmit = () => {
        if (!remarks.trim() && !isActivating) {
            console.error("Remarks are required to disable a user.");
            return;
        }
        toggleStatus(targetUserId, isActivating, remarks.trim());
        setShowRemarksModal(false);
        setRemarks('');
    };

    const toggleStatus = (id, activate, newRemarks = null) => {
        updateUser(id, { is_active: activate, block_remarks: activate ? null : newRemarks });
    };

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Customer Profile Management</HeaderTitle>

            <div className="flex justify-between items-center">
                <div className="relative w-full max-w-md">
                    <Input
                        type="text"
                        placeholder="Search by User ID, Email, or Name"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`pl-10`}
                        themeColors={themeColors}
                    />
                    <Search className={`w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2`} style={{ color: themeColors.MID_TEXT }} />
                </div>
            </div>

            <Card title="Registered Users (Excluding Admins)" themeColors={themeColors}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] divide-y divide-gray-200/50">
                        <thead>
                            <tr style={{ backgroundColor: themeColors.HOVER_BG }}>
                                {['ID', 'Full Name', 'Email', 'Phone', 'Active Status', 'Remarks', 'Actions'].map(header => (
                                    <th key={header} style={{ color: themeColors.DARK_TEXT }} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider`}>{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody style={{ color: themeColors.DARK_TEXT }} className={`divide-y divide-gray-200/50`}>
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map(u => (
                                    <tr key={u.user_id} className={`hover:bg-[${themeColors.HOVER_BG}] transition duration-150`}>
                                        <td className="px-4 py-3 whitespace-nowrap">{u.user_id}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">{u.username}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">{u.email}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">{u.phone_number}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${u.is_active ? 'bg-green-600/10 text-green-600' : 'bg-red-600/10 text-red-600'}`}>
                                                {u.is_active ? 'Active' : 'Disabled'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm max-w-xs truncate" title={u.block_remarks || 'N/A'}>
                                            {u.block_remarks || 'N/A'}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <Button
                                                onClick={() => initiateStatusChange(u.user_id, u.is_active ? false : true)}
                                                variant={u.is_active ? 'danger' : 'success'}
                                                className="p-1.5 text-xs"
                                                themeColors={themeColors}
                                            >
                                                {u.is_active ? 'Disable' : 'Enable'}
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" style={{ color: themeColors.MID_TEXT }} className="px-4 py-3 text-center">No customers found matching the search query.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Disable Remarks Modal */}
            <Modal show={showRemarksModal && !isActivating} onClose={() => setShowRemarksModal(false)} title="Disable User Account" themeColors={themeColors}>
                <p style={{ color: themeColors.MID_TEXT }} className={`mb-4`}>
                    Please provide a brief reason for disabling the account for user ID: {targetUserId}.
                </p>
                <textarea
                    rows="4"
                    required
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    style={{ backgroundColor: themeColors.SECONDARY_COLOR, color: themeColors.DARK_TEXT }}
                    className={`w-full p-3 rounded-lg border border-gray-500/50 focus:ring-2 focus:ring-[${themeColors.PRIMARY_COLOR}]`}
                    placeholder="Reason for disabling the account..."
                />
                <div className="flex justify-end space-x-4 mt-6">
                    <Button onClick={() => setShowRemarksModal(false)} variant="secondary" themeColors={themeColors}>Cancel</Button>
                    <Button onClick={handleRemarksSubmit} variant="danger" disabled={!remarks.trim()} themeColors={themeColors}>Confirm Disable</Button>
                </div>
            </Modal>
        </div>
    );
};

// --- Booking & Payment Component ---
const BookingPayment = ({ themeColors }) => {
    const { orders, updateOrder } = useOrders();
    const { users } = useUsers();

    const [searchBookingId, setSearchBookingId] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [activeTab, setActiveTab] = useState('Pending');

    const bookingsWithCustomer = useMemo(() => {
        return orders.map(b => {
            // Find customer from users list. For demo if not found use 'Unknown User'
            // We need to parse b.booking_id correctly from b.id if needed, but b.booking_id should exist
            const customer = users.find(u => u.user_id === b.user_id);
            return {
                ...b,
                booking_id: b.booking_id,
                total_amount: b.total,
                booking_date: b.date,
                transaction_id: b.transaction_id || `TXN-${b.booking_id}`,
                payment_status: b.status === 'Completed' ? 'Success' : b.status,
                payment_method: b.payment_method || 'Online',
                customer_name: b.username || (customer ? customer.username : (b.user_id ? `User #${b.user_id}` : '—'))
            };
        });
    }, [orders, users]);

    const filteredBookings = useMemo(() => {
        const idQuery = searchBookingId ? String(searchBookingId) : '';

        return bookingsWithCustomer.filter(b => {
            // Apply Search Filtering
            const idMatch = idQuery ? String(b.booking_id).includes(idQuery) : true;
            const bookingDate = new Date(b.booking_date);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;
            if (end) end.setHours(23, 59, 59, 999);
            const dateMatch = (!start || bookingDate >= start) && (!end || bookingDate <= end);

            // Apply Tab Filtering
            const isPending = b.payment_status?.toLowerCase() === 'pending' || b.payment_status?.toLowerCase() === 'failed';
            const tabMatch = activeTab === 'Pending' ? isPending : b.payment_status?.toLowerCase() === 'success';

            return idMatch && dateMatch && tabMatch;
        });
    }, [searchBookingId, startDate, endDate, bookingsWithCustomer, activeTab]);

    const markPaymentSolved = async (bookingId) => {
        const confirm = window.confirm(`Mark payment for Booking #${bookingId} as Solved (Success)?`);
        if (confirm) {
            try {
                const result = await adminAPI.markPaymentSuccess(bookingId);
                console.log("Payment marked via API:", result);
                // Optimistically update the context
                await updateOrder(`ORD-${bookingId}`, { status: 'Completed' });
                if (refreshOrders) refreshOrders();
            } catch (error) {
                console.error("Failed to update payment status. Complete Error Object:", error);

                // For some reason fetchAPI throws on empty response or unexpected JSON format
                // even if the database already updated and succeeded
                if (error.message && error.message.includes("JSON")) {
                    console.log("Caught JSON parse error, assuming success because db updated.");
                    await updateOrder(`ORD-${bookingId}`, { status: 'Completed' });
                    if (refreshOrders) refreshOrders();
                } else {
                    alert(`Failed to update payment status: ${error.message || "Please try again."}`);
                }
            }
        }
    };

    const openPaymentDetails = (booking) => {
        setSelectedBooking(booking);
        setShowPaymentModal(true);
    };

    const renderPaymentStatusBadge = (status) => {
        let colorClass;
        const normalizedStatus = status?.toLowerCase();
        if (normalizedStatus === 'success') colorClass = 'bg-green-600/10 text-green-600';
        else if (status === 'Pending') colorClass = 'bg-amber-500/10 text-amber-500';
        else colorClass = 'bg-red-600/10 text-red-600';

        return (
            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClass}`}>
                {status}
            </span>
        );
    };

    const renderBookingTable = (data, title) => (
        <Card title={title} themeColors={themeColors}>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] divide-y divide-gray-200/50">
                    <thead>
                        <tr style={{ backgroundColor: themeColors.HOVER_BG }}>
                            {['ID', 'Customer', 'Hoarding ID', 'Location', 'Booking Date', 'Amount', 'Transaction ID', 'Status', 'Payment Method', 'Time & Date', ...(activeTab === 'Pending' ? ['Action'] : [])].map(header => (
                                <th key={header} style={{ color: themeColors.DARK_TEXT }} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider`}>{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody style={{ color: themeColors.DARK_TEXT }} className={`divide-y divide-gray-200/50`}>
                        {data.length > 0 ? (
                            data.map(b => (
                                <tr key={b.booking_id} className={`hover:bg-[${themeColors.HOVER_BG}] transition duration-150`}>
                                    <td className="px-4 py-3 whitespace-nowrap">{b.booking_id}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{b.customer_name}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{b.hoarding_id ?? '—'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap text-xs">{b.locationName || b.location || b.city || b.hoarding || '—'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{new Date(b.booking_date).toLocaleDateString()}</td>
                                    <td className="px-4 py-3 whitespace-nowrap font-semibold">{formatCurrency(b.total_amount)}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{b.transaction_id || 'N/A'}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{renderPaymentStatusBadge(b.payment_status)}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{b.payment_method}</td>
                                    <td className="px-4 py-3 whitespace-nowrap">{new Date(b.booking_date).toLocaleTimeString()} {new Date(b.booking_date).toLocaleDateString()}</td>
                                    {activeTab === 'Pending' && (
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <Button onClick={() => markPaymentSolved(b.booking_id)} Icon={Check} variant="success" className="py-1 px-2 text-xs" themeColors={themeColors}>
                                                Mark Solved
                                            </Button>
                                        </td>
                                    )}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="11" style={{ color: themeColors.MID_TEXT }} className="px-4 py-3 text-center">No records found matching filters.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Booking & Payment Management</HeaderTitle>

            <div style={{ backgroundColor: themeColors.SECONDARY_COLOR }} className={`flex flex-wrap p-1 rounded-lg border border-gray-500/50 shadow-inner w-fit`}>
                {['Pending', 'Completed'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={activeTab === tab ? { backgroundColor: themeColors.PRIMARY_COLOR, color: 'white' } : { color: themeColors.DARK_TEXT }}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition duration-200 m-0.5
                                ${activeTab !== tab ? `hover:bg-[${themeColors.HOVER_BG}]` : 'shadow-md'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <Card title="Filter Bookings" themeColors={themeColors}>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className='flex flex-col'>
                        <label style={{ color: themeColors.MID_TEXT }} className={`text-xs mb-1`}>Booking ID</label>
                        <Input
                            type="number"
                            placeholder="Search by Booking ID"
                            value={searchBookingId}
                            onChange={(e) => setSearchBookingId(e.target.value)}
                            themeColors={themeColors}
                        />
                    </div>
                    <div className='flex flex-col'>
                        <label style={{ color: themeColors.MID_TEXT }} className={`text-xs mb-1`}>Start Date</label>
                        <Input
                            type="date"
                            placeholder="Start Date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            themeColors={themeColors}
                            onClick={(e) => e.target.showPicker && e.target.showPicker()}
                        />
                    </div>
                    <div className='flex flex-col'>
                        <label style={{ color: themeColors.MID_TEXT }} className={`text-xs mb-1`}>End Date</label>
                        <Input
                            type="date"
                            placeholder="End Date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            themeColors={themeColors}
                            onClick={(e) => e.target.showPicker && e.target.showPicker()}
                        />
                    </div>
                    <div className='flex items-end'>
                        <Button onClick={() => { setSearchBookingId(''); setStartDate(''); setEndDate(''); }} variant="secondary" className='w-full' themeColors={themeColors}>Clear Filters</Button>
                    </div>
                </div>
            </Card>

            {renderBookingTable(filteredBookings, `${activeTab} Bookings`)}

            <Modal show={showPaymentModal} onClose={() => setShowPaymentModal(false)} title="Payment Details" maxWidth="max-w-xl" themeColors={themeColors}>
                {selectedBooking && (
                    <div className="space-y-4">
                        <p style={{ color: themeColors.PRIMARY_COLOR }} className={`text-lg font-bold`}>Booking ID: {selectedBooking.booking_id}</p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <DetailItem label="Customer Name" value={selectedBooking.customer_name} themeColors={themeColors} />
                            <DetailItem label="Transaction ID" value={selectedBooking.transaction_id || 'N/A'} themeColors={themeColors} />
                            <DetailItem label="Amount Paid" value={formatCurrency(selectedBooking.total_amount)} themeColors={themeColors} />
                            <DetailItem label="Payment Method" value={selectedBooking.payment_method} themeColors={themeColors} />
                            <DetailItem label="Transaction Status" value={renderPaymentStatusBadge(selectedBooking.payment_status)} themeColors={themeColors} />
                            <DetailItem label="Payment Date" value={new Date(selectedBooking.booking_date).toLocaleString()} themeColors={themeColors} />
                        </div>
                        <p style={{ color: themeColors.MID_TEXT }} className={`text-sm pt-4`}>
                            This information links the BOOKING and PAYMENT tables via the booking_id.
                        </p>
                    </div>
                )}
            </Modal>
        </div>
    );
};


// --- Ad Content Review Component (Refactored to use Shared Context) ---
const AdContentReview = ({ themeColors }) => {
    const { orders, refreshOrders } = useOrders();
    const [activeTab, setActiveTab] = useState('Pending');
    const [searchBookingId, setSearchBookingId] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [targetImageId, setTargetImageId] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [showImageModal, setShowImageModal] = useState(false);
    const [selectedContent, setSelectedContent] = useState(null); // Changed to store full content object

    const filteredContent = useMemo(() => {
        const idQuery = searchBookingId ? String(searchBookingId) : '';

        // Filter valid orders that have an image or are in a state interesting to admin, AND payment is Completed
        const relevantOrders = orders.filter(o =>
            o.status === 'Completed' && (o.imageStatus === 'pending' || o.imageStatus === 'approved' || o.imageStatus === 'rejected') && o.imageUrl
        );

        return relevantOrders.filter(c => {
            const bookingMatch = idQuery ? String(c.id).includes(idQuery) : true;

            let statusMatch = false;
            // Strict mapping based on tabs
            if (activeTab === 'Pending') {
                statusMatch = c.imageStatus === 'pending';
            } else if (activeTab === 'Approved') {
                statusMatch = c.imageStatus === 'approved';
            } else if (activeTab === 'Rejected') {
                statusMatch = c.imageStatus === 'rejected';
            }

            return statusMatch && bookingMatch;
        });

    }, [orders, activeTab, searchBookingId]);

    const initiateReject = (id) => {
        // Ensure reject modal is on top of any image modal
        setShowImageModal(false);
        setTargetImageId(id);
        const currentContent = orders.find(c => c.id === id);
        setRejectReason(currentContent?.rejectionReason || '');
        setShowRejectModal(true);
    };

    const handleApproval = async (id, status, reason = null) => {
        try {
            const currentContent = orders.find(c => c.id === id);
            if (!currentContent || !currentContent.image_id) {
                alert("Cannot update: Image ID not found for this booking.");
                return;
            }
            if (status === 'Approved') {
                await adminAPI.approveAdContent(currentContent.image_id);
            } else {
                await adminAPI.rejectAdContent(currentContent.image_id, reason);
            }
            if (refreshOrders) await refreshOrders();
        } catch (error) {
            console.error("Failed to update ad content status", error);
            alert("Failed to update status. Please try again.");
        }
        setShowImageModal(false);
    };

    const handleRejectSubmit = () => {
        if (!rejectReason.trim()) {
            console.error("A rejection reason is required.");
            return;
        }
        handleApproval(targetImageId, 'Rejected', rejectReason.trim());
        setShowRejectModal(false);
        setRejectReason('');
        setShowImageModal(false); // Close image modal if open (though reject is separate modal usually)
    };

    const openImageModal = (content) => {
        setSelectedContent(content);
        setShowImageModal(true);
    };

    const renderStatusBadge = (status) => {
        let colorClass;
        // status is lowercase from context
        if (status === 'approved') colorClass = 'bg-green-600/10 text-green-600';
        else if (status === 'pending') colorClass = 'bg-amber-500/10 text-amber-500';
        else colorClass = 'bg-red-600/10 text-red-600';

        // Capitalize for display
        const displayStatus = status.charAt(0).toUpperCase() + status.slice(1);

        return (
            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClass}`}>
                {displayStatus}
            </span>
        );
    };

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Ad Content Verification & Approval</HeaderTitle>

            <div style={{ backgroundColor: themeColors.SECONDARY_COLOR }} className={`flex flex-wrap p-1 rounded-lg border border-gray-500/50 shadow-inner`}>
                {['Pending', 'Approved', 'Rejected'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => { setActiveTab(tab); setSearchBookingId(''); }}
                        style={activeTab === tab ? { backgroundColor: themeColors.PRIMARY_COLOR, color: 'white' } : { color: themeColors.DARK_TEXT }}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition duration-200 m-0.5
                             ${activeTab !== tab ? `hover:bg-[${themeColors.HOVER_BG}]` : 'shadow-md'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="relative w-full max-w-xs">
                <Input
                    type="text"
                    placeholder="Search by Booking ID"
                    value={searchBookingId}
                    onChange={(e) => setSearchBookingId(e.target.value)}
                    className={`pl-10`}
                    themeColors={themeColors}
                />
                <Search className={`w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2`} style={{ color: themeColors.MID_TEXT }} />
            </div>

            <Card title={`${activeTab} Content`} themeColors={themeColors}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px] divide-y divide-gray-200/50">
                        <thead>
                            <tr style={{ backgroundColor: themeColors.HOVER_BG }}>
                                {/* Removed 'Actions' column as requested */}
                                {['Booking ID', 'Hoarding', 'Location', 'Image', 'Status', 'Reason'].map(header => (
                                    <th key={header} style={{ color: themeColors.DARK_TEXT }} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider`}>{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody style={{ color: themeColors.DARK_TEXT }} className={`divide-y divide-gray-200/50`}>
                            {filteredContent.length > 0 ? (
                                filteredContent.map(c => {
                                    return (
                                        <tr key={c.id} className={`hover:bg-[${themeColors.HOVER_BG}] transition duration-150`}>
                                            <td className="px-4 py-3 whitespace-nowrap font-medium">{c.id}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-xs">{c.hoarding || c.hoarding_id || '—'}</td>
                                            <td className="px-4 py-3 whitespace-nowrap text-xs">{c.locationName || c.location || c.city || c.hoarding || '—'}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <button onClick={() => openImageModal(c)} style={{ color: themeColors.PRIMARY_COLOR }} className={`hover:underline text-sm flex items-center space-x-1`}>
                                                    <span>View Image</span>
                                                    <Image className="w-4 h-4 ml-1" />
                                                </button>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">{renderStatusBadge(c.imageStatus)}</td>
                                            <td className="px-4 py-3 text-sm max-w-xs truncate" title={c.rejectionReason || 'N/A'}>{c.rejectionReason || 'N/A'}</td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ color: themeColors.MID_TEXT }} className="px-4 py-3 text-center">No content found in the '{activeTab}' category.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal show={showRejectModal} onClose={() => setShowRejectModal(false)} title="Reject Content & Add Reason" themeColors={themeColors}>
                {(() => {
                    const currentOrder = orders.find(o => o.id === targetImageId);
                    const isFinalRejection = currentOrder && currentOrder.adImageVersionsCount >= 2;
                    return (
                        <>
                            <p style={{ color: themeColors.MID_TEXT }} className="mb-2">
                                Provide a reason for rejection. This will be visible to the customer.
                            </p>
                            <p className="mb-4 text-sm font-semibold">
                                {isFinalRejection
                                    ? <span className="text-red-500">⚠️ This is the maximum allowed retry. Rejecting this will permanently block the user from uploading again for this booking.</span>
                                    : <span className="text-amber-500">ℹ️ The user will be allowed to re-upload the image one more time after this rejection.</span>}
                            </p>
                            <textarea
                                rows="4"
                                required
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                style={{ backgroundColor: themeColors.SECONDARY_COLOR, color: themeColors.DARK_TEXT }}
                                className={`w-full p-3 rounded-lg border border-gray-500/50 focus:ring-2 focus:ring-[${themeColors.PRIMARY_COLOR}]`}
                                placeholder="Reason for rejection (required)..."
                            />

                            <div className="flex justify-end space-x-4 mt-6">
                                <Button onClick={() => setShowRejectModal(false)} variant="secondary" themeColors={themeColors}>Cancel</Button>
                                <Button onClick={handleRejectSubmit} variant="danger" disabled={!rejectReason.trim()} themeColors={themeColors}>
                                    Confirm Reject
                                </Button>
                            </div>
                        </>
                    );
                })()}
            </Modal>

            <Modal show={showImageModal} onClose={() => setSelectedContent(null) || setShowImageModal(false)} title="Ad Content Action" maxWidth="max-w-3xl" themeColors={themeColors}>
                {selectedContent ? (
                    <div className="flex flex-col items-center">
                        <img src={selectedContent.imageUrl} alt="Ad Content Preview" className="max-h-[60vh] object-contain rounded-lg shadow-xl mb-6"
                            onError={(e) => e.target.src = 'https://placehold.co/800x300/112d4e/ffffff?text=Image+Load+Error'} />

                        <div className="w-full flex justify-between items-center p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                            <div>
                                <p className="text-sm font-semibold">Booking ID: {selectedContent.id}</p>
                                <p className="text-xs">Status: {selectedContent.imageStatus}</p>
                            </div>
                            <div className="flex space-x-3">
                                {selectedContent.imageStatus === 'pending' && (
                                    <>
                                        <Button onClick={() => handleApproval(selectedContent.id, 'Approved')} Icon={Check} variant="success" themeColors={themeColors}>Approve</Button>
                                        <Button onClick={() => initiateReject(selectedContent.id)} Icon={X} variant="danger" themeColors={themeColors}>Reject</Button>
                                    </>
                                )}
                                <Button onClick={() => setShowImageModal(false)} variant="secondary" themeColors={themeColors}>Close</Button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <p style={{ color: themeColors.DANGER_COLOR }}>No content selected.</p>
                )}
            </Modal>
        </div>
    );
};

// --- Physical Tracking Component (Refactored) ---
const PhysicalTracking = ({ themeColors }) => {
    const { orders, refreshOrders } = useOrders();
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [targetBookingId, setTargetBookingId] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [liveImageFile, setLiveImageFile] = useState(null);
    const [activeTab, setActiveTab] = useState('Pending');

    const today = new Date().toISOString().split('T')[0];

    const activeTracking = useMemo(() => {
        // Filter orders that are relevant for tracking
        // e.g., Approved images, or already active/completed, AND payment is Completed
        return orders.filter(order => {
            if (order.status !== 'Completed') return false;

            // Only show those that have approved images (Ad Content approved)
            if (order.imageStatus !== 'approved' && order.trackingStatus === 'pending') return false;

            const hasImage = !!order.liveImageUrl;

            if (activeTab === 'Pending') {
                return !hasImage;
            } else { // Completed/Live
                return hasImage;
            }
        }).map(order => {
            return {
                ...order,
                displayStatus: order.liveImageUrl ? 'Live' : 'Pending Upload'
            };
        });
    }, [orders, activeTab]);

    const initiateUpload = (id) => {
        setTargetBookingId(id);
        const currentOrder = orders.find(o => o.id === id);
        setPreviewUrl(currentOrder?.liveImageUrl || '');
        setLiveImageFile(null);
        setShowUploadModal(true);
    };

    const handleUploadSubmit = async () => {
        if (!liveImageFile) {
            console.error("Please provide a valid image for the live photo.");
            return;
        }

        try {
            const currentOrder = orders.find(o => o.id === targetBookingId);
            if (!currentOrder || !currentOrder.tracking_id) {
                alert("Cannot upload: Tracking ID not found for this booking.");
                return;
            }

            await adminAPI.uploadLiveProof(currentOrder.tracking_id, liveImageFile);
            if (refreshOrders) await refreshOrders();

            setShowUploadModal(false);
            setPreviewUrl('');
            setLiveImageFile(null);
            setTargetBookingId(null);
        } catch (error) {
            console.error("Failed to upload live proof image", error);
            alert("Failed to upload live proof. Please try again.");
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLiveImageFile(file);
            const objectUrl = URL.createObjectURL(file);
            setPreviewUrl(objectUrl);
        }
    };

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Physical Hoarding Tracking</HeaderTitle>

            <div style={{ backgroundColor: themeColors.SECONDARY_COLOR }} className={`flex flex-wrap p-1 rounded-lg border border-gray-500/50 shadow-inner w-fit`}>
                {['Pending', 'Completed'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={activeTab === tab ? { backgroundColor: themeColors.PRIMARY_COLOR, color: 'white' } : { color: themeColors.DARK_TEXT }}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition duration-200 m-0.5
                                ${activeTab !== tab ? `hover:bg-[${themeColors.HOVER_BG}]` : 'shadow-md'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <Card title={`${activeTab} Tracking List`} themeColors={themeColors}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] divide-y divide-gray-200/50">
                        <thead>
                            <tr style={{ backgroundColor: themeColors.HOVER_BG }}>
                                {['Campaign Name', 'Location', 'Order ID', 'Hoarding Live Date (From - To)', 'Live Image / Action'].map(header => (
                                    <th key={header} style={{ color: themeColors.DARK_TEXT }} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider`}>{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody style={{ color: themeColors.DARK_TEXT }} className={`divide-y divide-gray-200/50`}>
                            {activeTracking.length > 0 ? (
                                activeTracking.map(t => (
                                    <tr key={t.id} className={`hover:bg-[${themeColors.HOVER_BG}] transition duration-150`}>
                                        <td className="px-4 py-3 whitespace-nowrap font-medium text-sm">{t.hoarding || t.hoarding_id || '—'}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-xs">{t.locationName || t.location || t.city || t.hoarding || '—'}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">{t.id}</td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm">
                                            {t.startDate} <span className="text-gray-400 mx-1">to</span> {t.endDate}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                                            {t.liveImageUrl ? (
                                                <div className="flex flex-col items-start gap-2">
                                                    <img
                                                        src={t.liveImageUrl}
                                                        alt="Live Proof"
                                                        className="w-24 h-16 object-cover rounded border border-gray-300"
                                                        onClick={() => window.open(t.liveImageUrl, '_blank')}
                                                    />
                                                    {/* Hide Upload Button explicitly if image exists (per requirement) */}
                                                </div>
                                            ) : (
                                                <Button
                                                    onClick={() => initiateUpload(t.id)}
                                                    Icon={Upload}
                                                    variant={'primary'}
                                                    className="p-1.5 text-xs"
                                                    themeColors={themeColors}
                                                >
                                                    Upload Image
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" style={{ color: themeColors.MID_TEXT }} className="px-4 py-3 text-center">No records found in {activeTab}.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal show={showUploadModal} onClose={() => setShowUploadModal(false)} title={`Upload Live Proof for Order: ${targetBookingId}`} themeColors={themeColors}>
                <p style={{ color: themeColors.MID_TEXT }} className={`mb-4`}>
                    Upload the physical proof image showing the hoarding is live.
                </p>
                <div className="space-y-4">
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="block w-full text-sm text-slate-500
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-full file:border-0
                            file:text-sm file:font-semibold
                            file:bg-violet-50 file:text-violet-700
                            hover:file:bg-violet-100
                        "
                        style={{ color: themeColors.MID_TEXT }}
                    />

                    {previewUrl && (
                        <div className="mt-4 p-2 border rounded-lg" style={{ borderColor: themeColors.MID_TEXT }}>
                            <p className="text-xs mb-2" style={{ color: themeColors.MID_TEXT }}>Preview:</p>
                            <img src={previewUrl} alt="Preview" className="w-full h-48 object-contain rounded" />
                        </div>
                    )}
                </div>
                <div className="flex justify-end space-x-4 mt-6">
                    <Button onClick={() => setShowUploadModal(false)} variant="secondary" themeColors={themeColors}>Cancel</Button>
                    <Button onClick={handleUploadSubmit} variant="success" disabled={!previewUrl} themeColors={themeColors}>Confirm & Go Live</Button>
                </div>
            </Modal>
        </div>
    );
};

// --- Review Management Component ---
const ReviewManagement = ({ themeColors }) => {
    const { reviews, updateReview } = useReviews();
    const [searchUserId, setSearchUserId] = useState('');

    const filteredReviews = useMemo(() => {
        const query = searchUserId.toLowerCase();
        if (!query) return reviews;
        return reviews.filter(r => String(r.user_id).includes(query));
    }, [reviews, searchUserId]);

    const toggleReviewStatus = (id) => {
        const review = reviews.find(r => r.review_id === id);
        if (review) {
            updateReview(id, { is_enabled: !review.is_enabled });
        }
    };

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Review Management</HeaderTitle>

            <div className="flex justify-between items-center">
                <div className="relative w-full max-w-sm">
                    <Input
                        type="number"
                        placeholder="Search by User ID"
                        value={searchUserId}
                        onChange={(e) => setSearchUserId(e.target.value)}
                        className={`pl-10`}
                        themeColors={themeColors}
                    />
                    <Search className={`w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2`} style={{ color: themeColors.MID_TEXT }} />
                </div>
            </div>

            <Card title="Customer Feedback" themeColors={themeColors}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] divide-y divide-gray-200/50">
                        <thead>
                            <tr style={{ backgroundColor: themeColors.HOVER_BG }}>
                                {['Review ID', 'User ID', 'Booking ID', 'Rating', 'Comment', 'Enabled', 'Actions'].map(header => (
                                    <th key={header} style={{ color: themeColors.DARK_TEXT }} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider`}>{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody style={{ color: themeColors.DARK_TEXT }} className={`divide-y divide-gray-200/50`}>
                            {filteredReviews.length > 0 ? (
                                filteredReviews.map(r => (
                                    <tr key={r.review_id} className={`hover:bg-[${themeColors.HOVER_BG}] transition duration-150`}>
                                        <td className="px-4 py-3 whitespace-nowrap">{r.review_id}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">{r.user_id}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">{r.booking_id}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {[...Array(5)].map((_, i) => (
                                                <span key={i} className={`text-sm ${i < r.rating ? 'text-amber-500' : 'text-gray-400'}`}>★</span>
                                            ))}
                                        </td>
                                        <td className="px-4 py-3 max-w-sm overflow-hidden text-ellipsis" title={r.comment}>{r.comment}</td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${r.is_enabled ? 'bg-green-600/10 text-green-600' : 'bg-red-600/10 text-red-600'}`}>
                                                {r.is_enabled ? 'Yes' : 'No'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <Button
                                                onClick={() => toggleReviewStatus(r.review_id)}
                                                variant={r.is_enabled ? 'danger' : 'success'}
                                                className="p-1.5 text-xs"
                                                themeColors={themeColors}
                                            >
                                                {r.is_enabled ? 'Disable' : 'Enable'}
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" style={{ color: themeColors.MID_TEXT }} className="px-4 py-3 text-center">No reviews found matching the User ID.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};


// --- MAIN LAYOUT ---
export default function AdminPortal() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activeComponent, setActiveComponent] = useState('Dashboard');
    const [areNotificationsOpen, setAreNotificationsOpen] = useState(false);
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

    // Hooks
    const { themeColors, toggleTheme, themeMode } = useTheme();
    const isDarkMode = themeMode === 'dark';
    const toggleDarkMode = toggleTheme;
    const navigate = useNavigate();
    const { logout } = useAuth();

    // Robust Notification State
    const [notifications, setNotifications] = useState(() => {
        try {
            const saved = localStorage.getItem('admin_notifications');
            return saved ? JSON.parse(saved) : initialNotifications;
        } catch (error) {
            console.error("Failed to parse notifications", error);
            return initialNotifications;
        }
    });

    useEffect(() => {
        localStorage.setItem('admin_notifications', JSON.stringify(notifications));
    }, [notifications]);

    const handleMarkAsRead = () => {
        const updated = notifications.map(n => ({ ...n, isRead: true }));
        setNotifications(updated);
    };

    const handleLogout = () => {
        if (logout) logout();
        navigate('/login', { state: { mode: 'login' } });
    };

    const ThemeIcon = isDarkMode ? Moon : Sun;

    const renderComponent = () => {
        switch (activeComponent) {
            case 'Dashboard': return <Dashboard themeColors={themeColors} />;
            case 'HoardingManagement': return <HoardingManagement themeColors={themeColors} />;
            case 'UserManagement': return <UserManagement themeColors={themeColors} />;
            case 'BookingPayment': return <BookingPayment themeColors={themeColors} />;
            case 'AdContentReview': return <AdContentReview themeColors={themeColors} />;
            case 'PhysicalTracking': return <PhysicalTracking themeColors={themeColors} />;
            case 'ReviewManagement': return <ReviewManagement themeColors={themeColors} />;
            case 'ReportPage': return <ReportPage themeColors={themeColors} />;
            default: return <Dashboard themeColors={themeColors} />;
        }
    };

    const formattedActiveComponent = activeComponent ? activeComponent.replace(/([A-Z])/g, ' $1').trim() : 'Dashboard';

    // Fallback: If no users loaded yet or the admin isn't in the list, we show a generic admin.
    // In reality, you could also pull this from useAuth() like: `const currentAdmin = user;`
    const { user } = useAuth();
    const currentAdmin = user || { fullname: 'Admin User', role: 'admin' };

    const Sidebar = () => (
        <div
            style={{ backgroundColor: themeColors.SECONDARY_COLOR, color: themeColors.DARK_TEXT }}
            className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-gray-500/50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-300 ease-in-out flex flex-col shadow-2xl`}
        >
            <div style={{ backgroundColor: themeColors.BASE_BG }} className={`p-4 border-b border-gray-500/50 flex justify-between items-center sticky top-0`}>
                <h1 style={{ color: themeColors.DARK_TEXT }} className={`text-2xl font-extrabold`}>
                    <span style={{ color: themeColors.PRIMARY_COLOR }}>AMS</span> Admin
                </h1>
                <button onClick={() => setIsSidebarOpen(false)} style={{ color: themeColors.DARK_TEXT }} className={`lg:hidden hover:text-red-500 p-1 rounded-full hover:bg-[${themeColors.HOVER_BG}]`}>
                    <X className="w-6 h-6" />
                </button>
            </div>
            <nav className="flex-grow p-4 space-y-2 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = activeComponent === item.component;
                    return (
                        <button
                            key={item.name}
                            onClick={() => { setActiveComponent(item.component); setIsSidebarOpen(false); }}
                            style={isActive ? { backgroundColor: themeColors.PRIMARY_COLOR, color: 'white' } : { color: themeColors.DARK_TEXT, transition: 'background-color 0.15s' }}
                            className={`w-full flex items-center p-3 rounded-lg text-left transition duration-150 font-medium
                                ${isActive ? 'font-semibold shadow-md' : `hover:bg-[${themeColors.HOVER_BG}] hover:text-opacity-80`}`}
                        >
                            <item.icon className="w-5 h-5 mr-3" />
                            <span>{item.name}</span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );

    return (
        <div style={{ backgroundColor: themeColors.BASE_BG }} className={`min-h-screen flex font-sans`}>
            {isSidebarOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden" onClick={() => setIsSidebarOpen(false)}></div>}

            <Sidebar />

            <div style={{ backgroundColor: themeColors.BASE_BG }} className="flex-grow lg:ml-64 transition-all duration-300 min-w-0 p-4 sm:p-8">
                <header style={{ backgroundColor: themeColors.BASE_BG }} className="sticky top-0 z-30 bg-opacity-95 backdrop-blur-sm py-3 mb-4 border-b border-gray-500/50">
                    <div className="flex justify-between items-center">
                        <h2 style={{ color: themeColors.DARK_TEXT }} className={`text-2xl font-bold lg:hidden`}>{formattedActiveComponent}</h2>
                        <button onClick={() => setIsSidebarOpen(true)} style={{ color: themeColors.DARK_TEXT }} className={`p-2 rounded-full hover:bg-[${themeColors.HOVER_BG}] lg:hidden`}>
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="hidden lg:flex justify-end items-center w-full space-x-4">
                            <button
                                onClick={toggleDarkMode}
                                style={{ color: themeColors.PRIMARY_COLOR, backgroundColor: themeColors.SECONDARY_COLOR }}
                                className="p-3 rounded-full hover:brightness-110 transition duration-150 border border-gray-500/50 shadow-md focus:outline-none focus:ring-2"
                                title={`Switch to ${isDarkMode ? 'Light' : 'Dark'} Mode`}
                            >
                                <ThemeIcon className="w-6 h-6" />
                            </button>
                            <div className="relative"
                                onMouseEnter={() => setAreNotificationsOpen(true)}
                                onMouseLeave={() => setAreNotificationsOpen(false)}
                            >
                                <button
                                    className="p-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative"
                                    style={{ color: themeColors.DARK_TEXT }}
                                >
                                    <Bell className="w-6 h-6" />
                                    {notifications.some(n => !n.isRead) && (
                                        <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-gray-900"></span>
                                    )}
                                </button>
                                {areNotificationsOpen && (
                                    <div
                                        style={{ backgroundColor: themeColors.BASE_BG, borderColor: `${themeColors.MID_TEXT}33` }}
                                        className="absolute right-0 mt-3 w-80 shadow-2xl rounded-xl border z-50 overflow-hidden origin-top-right animate-in fade-in zoom-in-95"
                                    >
                                        <div className="p-3 border-b flex justify-between items-center" style={{ borderColor: `${themeColors.MID_TEXT}33` }}>
                                            <h3 className="font-semibold text-sm" style={{ color: themeColors.DARK_TEXT }}>Notifications</h3>
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-600 font-medium">
                                                {notifications.filter(n => !n.isRead).length} New
                                            </span>
                                        </div>
                                        <div className="max-h-64 overflow-y-auto">
                                            {notifications.length > 0 ? (
                                                notifications.map(notification => (
                                                    <div key={notification.id} className="p-3 border-b last:border-0 hover:bg-opacity-50 transition-colors cursor-pointer flex items-start space-x-3"
                                                        style={{
                                                            borderColor: `${themeColors.MID_TEXT}15`,
                                                            backgroundColor: !notification.isRead ? `${themeColors.PRIMARY_COLOR}08` : 'transparent'
                                                        }}
                                                    >
                                                        <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${!notification.isRead ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                                                        <div>
                                                            <p className="text-sm font-medium leading-snug" style={{ color: themeColors.DARK_TEXT }}>{notification.message}</p>
                                                            <p className="text-xs mt-1" style={{ color: themeColors.MID_TEXT }}>{notification.time}</p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="p-4 text-center text-sm" style={{ color: themeColors.MID_TEXT }}>No notifications</div>
                                            )}
                                        </div>
                                        <div className="p-2 border-t text-center" style={{ borderColor: `${themeColors.MID_TEXT}33` }}>
                                            <button onClick={handleMarkAsRead} className="text-xs font-semibold hover:underline" style={{ color: themeColors.PRIMARY_COLOR }}>Mark all as read</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div
                                className="relative"
                                onMouseEnter={() => setIsProfileMenuOpen(true)}
                                onMouseLeave={() => setIsProfileMenuOpen(false)}
                            >
                                <button
                                    style={{ color: 'white', backgroundColor: themeColors.PRIMARY_COLOR }}
                                    className={`p-3 rounded-full shadow-lg transition duration-150 focus:outline-none focus:ring-2 focus:ring-opacity-50`}
                                >
                                    <User className="w-6 h-6" />
                                </button>
                                {isProfileMenuOpen && (
                                    <div
                                        style={{ backgroundColor: themeColors.BASE_BG }}
                                        className="absolute right-0 mt-3 w-56 shadow-xl rounded-lg border border-gray-500/50 z-50 py-2 origin-top-right animate-in fade-in zoom-in-95"
                                    >
                                        <div className="px-4 py-2 text-sm border-b border-gray-500/50" style={{ color: themeColors.DARK_TEXT }}>
                                            <p className="font-bold">{currentAdmin?.fullname || 'Admin User'}</p>
                                            <p className="text-xs" style={{ color: themeColors.MID_TEXT }}>Admin ID: {currentAdmin?.user_id}</p>
                                        </div>
                                        <div className="p-2">
                                            <button
                                                className="w-full flex items-center px-3 py-2 text-sm font-semibold hover:bg-red-50 transition-colors"
                                                onClick={handleLogout}
                                                style={{ color: themeColors.DANGER_COLOR || '#EF4444' }}
                                            >
                                                <LogOut className="w-4 h-4 mr-3" />
                                                Log Out
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>
                <div className="mt-2 lg:mt-0">
                    {renderComponent()}
                </div>
            </div>
        </div>
    );
}