import React, { useState, useMemo } from 'react';
import { X, Search, Edit, Trash2, Check } from 'lucide-react';

export const Card = ({ children, title, className = '', themeColors }) => (
    <div 
        style={{ backgroundColor: themeColors.SECONDARY_COLOR, color: themeColors.DARK_TEXT }} 
        className={`p-4 sm:p-6 rounded-lg border border-gray-200/50 shadow-lg transition duration-300 w-full ${className}`}
    >
        {title && <h3 style={{ color: themeColors.DARK_TEXT }} className={`text-xl font-semibold mb-4`}>{title}</h3>}
        {children}
    </div>
);

export const Button = ({ children, onClick, variant = 'primary', className = '', Icon, disabled = false, type = 'button', themeColors }) => {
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

export const Input = (props) => {
    const { themeColors, className, ...rest } = props;
    return (
        <input
            {...rest}
            style={{
                backgroundColor: themeColors.BASE_BG,
                color: themeColors.DARK_TEXT,
                borderColor: themeColors.MID_TEXT,
                '--tw-ring-color': themeColors.PRIMARY_COLOR,
            }}
            className={`p-3 rounded-lg border w-full focus:ring-2 focus:ring-[var(--tw-ring-color)] focus:border-[var(--tw-ring-color)] placeholder-gray-500 transition duration-150 ${className || ''}`}
        />
    );
};

export const Select = (props) => {
    const { themeColors, className, children, ...rest } = props;
    return (
        <select
            {...rest}
            style={{
                backgroundColor: themeColors.BASE_BG,
                color: themeColors.DARK_TEXT,
                borderColor: themeColors.MID_TEXT,
                '--tw-ring-color': themeColors.PRIMARY_COLOR,
            }}
            className={`p-3 rounded-lg border w-full focus:ring-2 focus:ring-[var(--tw-ring-color)] focus:border-[var(--tw-ring-color)] transition duration-150 ${className || ''}`}
        >
            {children}
        </select>
    );
};

export const Modal = ({ show, onClose, title, children, maxWidth = 'max-w-lg', themeColors }) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-70 flex items-center justify-center p-4">
            <div style={{ backgroundColor: themeColors.BASE_BG }} className={`w-full ${maxWidth} rounded-lg shadow-2xl border border-gray-300/50`}>
                <div className="flex justify-between items-center p-4 border-b border-gray-200/50">
                    <h3 style={{ color: themeColors.DARK_TEXT }} className={`text-xl font-semibold`}>{title}</h3>
                    <button onClick={onClose} style={{ color: themeColors.DARK_TEXT }} className={`hover:text-red-500 p-1 rounded-full`}>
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

export const DetailItem = ({ label, value, themeColors }) => (
    <div style={{ backgroundColor: themeColors.SECONDARY_COLOR }} className={`p-3 rounded-lg border border-gray-200/50`}>
        <p style={{ color: themeColors.MID_TEXT }} className={`text-xs`}>{label}</p>
        <div style={{ color: themeColors.DARK_TEXT }} className={`text-base font-medium`}>
            {typeof value === 'object' ? value : <span>{value}</span>}
        </div>
    </div>
);

export const HeaderTitle = ({ children, themeColors }) => (
    <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-white">{children}</h2>
);

export const CRUDManager = ({ title, data, fields, onAdd, onUpdate, onDelete, primaryKey, uniqueField, themeColors }) => {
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
                const { [primaryKey]: __, ...createData } = formState;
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
        try {
            if (onDelete) {
                await onDelete(id);
            }
        } catch (error) {
            console.error("Delete failed", error);
            alert("Failed to delete record.");
        }
    };

    const renderFieldValue = (item, field) => {
        if (field.key === 'pricing_premium') {
            return `${(item[field.key] * 100).toFixed(0)}%`;
        }

        if (field.key === 'is_available' || field.type === 'BOOLEAN') {
            const isAvailable = item[field.key] === true || item[field.key] === 'true' || item[field.key] === 1;
            return (
                <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isAvailable ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                    }`}
                >
                    {isAvailable ? 'Yes' : 'No'}
                </span>
            );
        }

        if (field.type === 'select') {
            return field.options.find(opt => opt.id === item[field.key])?.name || item[field.key];
        }

        return item[field.key];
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
                            ) : field.key === 'is_available' ? (
                                <div className="flex items-center space-x-3 mt-2">
                                    <input
                                        type="checkbox"
                                        id={`check-${field.key}`}
                                        checked={formState[field.key] === true || formState[field.key] === 'true'}
                                        onChange={(e) => setFormState({ ...formState, [field.key]: e.target.checked })}
                                        className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <label htmlFor={`check-${field.key}`} style={{ color: themeColors.DARK_TEXT }} className="text-sm font-medium">
                                        Mark as Available
                                    </label>
                                </div>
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
                                                {renderFieldValue(item, field)}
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
