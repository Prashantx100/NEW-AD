import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, MapIcon, Edit, Trash2, Check } from 'lucide-react';
import { Card, Button, Input, Select, HeaderTitle, CRUDManager } from '../../../components/shared/CommonUI';
import { useHoardings } from '../../../context/HoardingContext';
import { cityAPI, locationAPI, crossroadAPI, sizeAPI } from '../../../services/api';
import { formatCurrency as formatCurrencyValue } from '../../../utils/formatters/currency';

const HoardingsList = ({
    hoardings,
    onAdd,
    onUpdate,
    onDelete,
    refreshHoardings,
    getHoardingDetails,
    sizes,
    crossroads,
    mainHoardingFields,
    themeColors
}) => {
    const [isEditing, setIsEditing] = useState(null);
    const [formState, setFormState] = useState({});
    const [searchQuery, setSearchQuery] = useState('');
    const [availabilityFilter, setAvailabilityFilter] = useState('all');
    const [imageFile, setImageFile] = useState(null);

    const hoardingsWithDetails = useMemo(() => {
        return hoardings.map((h) => ({ ...h, ...getHoardingDetails(h) }));
    }, [hoardings, getHoardingDetails]);

    const filteredHoardings = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return hoardingsWithDetails.filter((h) => {
            const rawRate = Math.round(Number(h.base_price ?? h.rate) || 0);
            const searchableText = [
                h.id,
                h.city_name,
                h.location_name,
                h.crossroad_name,
                h.size_name,
                h.side,
                rawRate,
                h.is_available ? 'yes available true' : 'no unavailable false',
            ].join(' ').toLowerCase();

            const matchesQuery = !query || searchableText.includes(query);
            const matchesAvailability =
                availabilityFilter === 'all' ||
                (availabilityFilter === 'available' ? h.is_available : !h.is_available);

            return matchesQuery && matchesAvailability;
        });
    }, [hoardingsWithDetails, searchQuery, availabilityFilter]);

    const handleEdit = (hoarding) => {
        setIsEditing(hoarding.id);
        setFormState({
            ...hoarding,
            rate: Math.round(Number(hoarding.base_price ?? hoarding.rate) || 0),
        });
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
            alert('All required fields must be filled.');
            return;
        }

        if (isEditing === 'new' && !imageFile) {
            alert('Image upload is mandatory when adding a new hoarding.');
            return;
        }

        const newRate = parseInt(formState.rate, 10);
        if (Number.isNaN(newRate)) {
            alert('Rate must be a valid integer.');
            return;
        }

        const newHoardingData = { ...formState, rate: newRate };

        try {
            const payload = new FormData();
            Object.keys(newHoardingData).forEach((key) => payload.append(key, newHoardingData[key]));
            if (imageFile) payload.append('image', imageFile);

            if (isEditing === 'new') {
                await onAdd(payload);
            } else {
                await onUpdate(isEditing, payload);
            }

            if (refreshHoardings) await refreshHoardings(true);
            setIsEditing(null);
            setImageFile(null);
        } catch (err) {
            console.error('Save Hoarding Error:', err);
            alert('Failed to save changes.');
        }
    };

    const handleDelete = async (id) => {
        try {
            await onDelete(id);
            if (refreshHoardings) await refreshHoardings(true);
        } catch (err) {
            console.error('Delete Error:', err);
            alert('Failed to delete.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex flex-1 gap-4 w-full max-w-2xl">
                    <div className="relative flex-1">
                        <Input
                            type="text"
                            placeholder="Search by id, city, location, crossroad, size, side, rate..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                            themeColors={themeColors}
                        />
                        <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: themeColors.MID_TEXT }} />
                    </div>
                    <Select
                        value={availabilityFilter}
                        onChange={(e) => setAvailabilityFilter(e.target.value)}
                        themeColors={themeColors}
                        className="w-40"
                    >
                        <option value="all">All Status</option>
                        <option value="available">Available</option>
                        <option value="unavailable">Not Available</option>
                    </Select>
                </div>
                <Button onClick={handleNew} Icon={MapIcon} variant="primary" themeColors={themeColors}>Add New</Button>
            </div>

            {isEditing && (
                <Card title={isEditing === 'new' ? 'Add New' : `Edit #${isEditing}`} themeColors={themeColors}>
                    <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Select
                            label="Size"
                            required
                            value={formState.size_id}
                            onChange={(e) => setFormState({ ...formState, size_id: parseInt(e.target.value, 10) })}
                            themeColors={themeColors}
                        >
                            <option value="">Select Size</option>
                            {sizes.map((s) => <option key={s.size_id} value={s.size_id}>{s.name}</option>)}
                        </Select>
                        <Select
                            label="Crossroad"
                            required
                            value={formState.crossroad_id}
                            onChange={(e) => setFormState({ ...formState, crossroad_id: parseInt(e.target.value, 10) })}
                            themeColors={themeColors}
                        >
                            <option value="">Select Crossroad</option>
                            {crossroads.map((c) => <option key={c.crossroad_id} value={c.crossroad_id}>{c.crossroad_name}</option>)}
                        </Select>
                        <Select
                            label="Side"
                            required
                            value={formState.side}
                            onChange={(e) => setFormState({ ...formState, side: e.target.value })}
                            themeColors={themeColors}
                        >
                            <option value="">Select Side</option>
                            <option value="west">West</option>
                            <option value="east">East</option>
                            <option value="north">North</option>
                            <option value="south">South</option>
                        </Select>
                        <Input
                            label="Rate"
                            type="number"
                            min="0"
                            step="1"
                            required
                            value={formState.rate}
                            onChange={(e) => setFormState({ ...formState, rate: e.target.value })}
                            themeColors={themeColors}
                        />
                        <div className="flex items-center space-x-2 mt-4">
                            <input
                                type="checkbox"
                                checked={Boolean(formState.is_available)}
                                onChange={(e) => setFormState({ ...formState, is_available: e.target.checked })}
                            />
                            <label>Available</label>
                        </div>
                        <div className="col-span-full">
                            <input type="file" onChange={(e) => setImageFile(e.target.files[0])} />
                        </div>
                        <div className="flex justify-end space-x-4 mt-6 col-span-full">
                            <Button onClick={() => setIsEditing(null)} variant="secondary" themeColors={themeColors}>Cancel</Button>
                            <Button type="submit" Icon={Check} variant="primary" themeColors={themeColors}>Save</Button>
                        </div>
                    </form>
                </Card>
            )}

            <Card title="Current Inventory" themeColors={themeColors}>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px] divide-y divide-gray-200/50">
                        <thead>
                            <tr style={{ backgroundColor: themeColors.HOVER_BG }}>
                                {mainHoardingFields.map((f) => <th key={f.key} className="px-4 py-3 text-left text-xs uppercase">{f.label}</th>)}
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredHoardings.map((h) => (
                                <tr key={h.id}>
                                    <td className="px-4 py-3">{h.id}</td>
                                    <td className="px-4 py-3">{h.city_name}</td>
                                    <td className="px-4 py-3">{h.location_name}</td>
                                    <td className="px-4 py-3">{h.crossroad_name}</td>
                                    <td className="px-4 py-3">{h.size_name}</td>
                                    <td className="px-4 py-3">{h.side}</td>
                                    <td className="px-4 py-3">{formatCurrencyValue(h.base_price ?? h.rate, { maximumFractionDigits: 0, minimumFractionDigits: 0 })}</td>
                                    <td className="px-4 py-3">{h.is_available ? 'YES' : 'NO'}</td>
                                    <td className="px-4 py-3 space-x-2">
                                        <Button onClick={() => handleEdit(h)} Icon={Edit} variant="secondary" themeColors={themeColors} />
                                        <Button onClick={() => handleDelete(h.id)} Icon={Trash2} variant="danger" themeColors={themeColors} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

const HoardingManagement = ({ themeColors }) => {
    const { hoardings, addHoarding, updateHoarding, refreshHoardings } = useHoardings();
    const [sizes, setSizes] = useState([]);
    const [cities, setCities] = useState([]);
    const [locations, setLocations] = useState([]);
    const [crossroads, setCrossroads] = useState([]);
    const [activeTab, setActiveTab] = useState('Hoardings');

    const fetchMasterData = useCallback(async () => {
        try {
            const [c, l, cr, s] = await Promise.all([
                cityAPI.getAll(),
                locationAPI.getAll(),
                crossroadAPI.getAll(),
                sizeAPI.getAll()
            ]);
            setCities(c || []);
            setLocations(l || []);
            setCrossroads(cr || []);
            setSizes(s || []);
        } catch (error) {
            console.error(error);
        }
    }, []);

    useEffect(() => {
        fetchMasterData();
    }, [fetchMasterData]);

    const getPrimaryKey = (record) => Object.keys(record).find((key) => key.endsWith('_id'));

    const handlers = useCallback((api, records) => ({
        onAdd: async (data) => {
            await api.create(data);
            await fetchMasterData();
        },
        onUpdate: async (id, data) => {
            await api.update(id, data);
            await fetchMasterData();
        },
        onDelete: async (id) => {
            const existingRecord = records.find((item) => item[getPrimaryKey(item)] === id);
            if (!existingRecord) {
                throw new Error('Record not found');
            }

            await api.update(id, { ...existingRecord, is_available: false });
            await fetchMasterData();
        }
    }), [fetchMasterData]);

    const getHoardingDetails = useCallback((h) => {
        const cr = crossroads.find((c) => c.crossroad_id === h.crossroad_id);
        const l = locations.find((loc) => loc.location_id === cr?.location_id);
        const c = cities.find((ct) => ct.city_id === l?.city_id);
        const s = sizes.find((sz) => sz.size_id === h.size_id);

        return {
            size_name: h.size_name || s?.name || 'N/A',
            crossroad_name: h.crossroad_name || cr?.crossroad_name || 'N/A',
            location_name: h.location_name || l?.location_name || 'N/A',
            city_name: h.city_name || c?.city_name || 'N/A'
        };
    }, [cities, locations, crossroads, sizes]);

    const tabs = ['Hoardings', 'Manage City', 'Manage Location', 'Manage Crossroads', 'Manage Sizes'];

    return (
        <div className="space-y-6">
            <HeaderTitle themeColors={themeColors}>Hoarding Management</HeaderTitle>
            <div style={{ backgroundColor: themeColors.SECONDARY_COLOR }} className="flex flex-wrap p-1 rounded-lg border border-gray-500/50 shadow-inner">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={activeTab === tab ? { backgroundColor: themeColors.PRIMARY_COLOR, color: 'white' } : { color: themeColors.DARK_TEXT }}
                        className="px-4 py-2 text-sm font-medium rounded-md m-0.5"
                    >
                        {tab}
                    </button>
                ))}
            </div>
            {activeTab === 'Hoardings' ? (
                <HoardingsList
                    hoardings={hoardings}
                    onAdd={addHoarding}
                    onUpdate={updateHoarding}
                    onDelete={async (id) => { await updateHoarding(id, { is_available: false }); }}
                    refreshHoardings={refreshHoardings}
                    getHoardingDetails={getHoardingDetails}
                    sizes={sizes}
                    crossroads={crossroads}
                    mainHoardingFields={[
                        { key: 'id', label: 'ID' },
                        { key: 'city_name', label: 'City' },
                        { key: 'location_name', label: 'Location' },
                        { key: 'crossroad_name', label: 'Crossroad' },
                        { key: 'size_name', label: 'Size' },
                        { key: 'side', label: 'Side' },
                        { key: 'rate', label: 'Rate' },
                        { key: 'is_available', label: 'Available' }
                    ]}
                    themeColors={themeColors}
                />
            ) : activeTab === 'Manage City' ? (
                <CRUDManager
                    title="Manage City"
                    data={cities}
                    fields={[
                        { key: 'city_id', label: 'ID', type: 'INT' },
                        { key: 'city_name', label: 'Name', type: 'TEXT', required: true },
                        { key: 'is_available', label: 'Available', type: 'BOOLEAN', defaultValue: true }
                    ]}
                    primaryKey="city_id"
                    uniqueField={{ key: 'city_name', label: 'Name' }}
                    {...handlers(cityAPI, cities)}
                    themeColors={themeColors}
                />
            ) : activeTab === 'Manage Location' ? (
                <CRUDManager
                    title="Manage Location"
                    data={locations}
                    fields={[
                        { key: 'location_id', label: 'ID', type: 'INT' },
                        { key: 'location_name', label: 'Name', type: 'TEXT', required: true },
                        { key: 'city_id', label: 'City', type: 'select', required: true, options: cities.map((c) => ({ id: c.city_id, name: c.city_name })), dataType: 'INT' },
                        { key: 'pricing_premium', label: 'Premium', type: 'NUMERIC' },
                        { key: 'is_available', label: 'Available', type: 'BOOLEAN', defaultValue: true }
                    ]}
                    primaryKey="location_id"
                    {...handlers(locationAPI, locations)}
                    themeColors={themeColors}
                />
            ) : activeTab === 'Manage Crossroads' ? (
                <CRUDManager
                    title="Manage Crossroads"
                    data={crossroads}
                    fields={[
                        { key: 'crossroad_id', label: 'ID', type: 'INT' },
                        { key: 'crossroad_name', label: 'Name', type: 'TEXT', required: true },
                        { key: 'address', label: 'Address', type: 'TEXT', required: true },
                        { key: 'location_id', label: 'Location', type: 'select', required: true, options: locations.map((l) => ({ id: l.location_id, name: l.location_name })), dataType: 'INT' },
                        { key: 'is_available', label: 'Available', type: 'BOOLEAN', defaultValue: true }
                    ]}
                    primaryKey="crossroad_id"
                    {...handlers(crossroadAPI, crossroads)}
                    themeColors={themeColors}
                />
            ) : (
                <CRUDManager
                    title="Manage Sizes"
                    data={sizes}
                    fields={[
                        { key: 'size_id', label: 'ID', type: 'INT' },
                        { key: 'name', label: 'Name', type: 'TEXT', required: true },
                        { key: 'is_available', label: 'Available', type: 'BOOLEAN', defaultValue: true }
                    ]}
                    primaryKey="size_id"
                    uniqueField={{ key: 'name', label: 'Name' }}
                    {...handlers(sizeAPI, sizes)}
                    themeColors={themeColors}
                />
            )}
        </div>
    );
};

export default HoardingManagement;

