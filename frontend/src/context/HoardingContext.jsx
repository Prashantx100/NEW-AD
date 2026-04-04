import React, { createContext, useContext, useState, useEffect } from 'react';
import { hoardingAPI } from '../services/api';
import { useAuth } from './AuthContext';

const HoardingContext = createContext();
const sideMap = { front: 'north', back: 'south', left: 'west', right: 'east' };

let hoardingsCache = [];
let hoardingsCacheKey = null;
let hoardingsRequestPromise = null;

const mapHoardings = (response) => {
    const hoardingsArray = Array.isArray(response) ? response : (response.data || []);

    return hoardingsArray.map((h) => {
        const base_price = parseFloat(h.rate) || 0;
        let premium_percentage = 0;
        const ratio = parseFloat(h.crossroad?.location?.pricing_premium);
        if (!Number.isNaN(ratio)) {
            premium_percentage = ratio;
        }

        const final_price = base_price + (base_price * premium_percentage / 100);

        return {
            id: h.hoarding_id,
            size_id: h.size_id,
            crossroad_id: h.crossroad_id,
            name: h.crossroad?.crossroad_name || 'Unknown Hoarding',
            city: h.crossroad?.location?.city?.city_name || 'Unknown City',
            location: h.crossroad?.location?.location_name || 'Unknown Location',
            size: h.size?.name || 'Unknown Size',
            side: sideMap[h.side] || h.side,
            rate: final_price,
            base_price,
            address: h.crossroad?.address || 'Unknown Address',
            is_available: h.is_available,
            image_url: h.image_url,
            crossroad_name: h.crossroad?.crossroad_name,
            size_name: h.size?.name,
            city_name: h.crossroad?.location?.city?.city_name,
            location_name: h.crossroad?.location?.location_name
        };
    });
};

const loadHoardings = async (cacheKey, force = false) => {
    if (!force && hoardingsCacheKey === cacheKey && hoardingsCache.length > 0) {
        return hoardingsCache;
    }

    if (!force && hoardingsRequestPromise && hoardingsCacheKey === cacheKey) {
        return hoardingsRequestPromise;
    }

    hoardingsCacheKey = cacheKey;
    hoardingsRequestPromise = hoardingAPI.getAll()
        .then(mapHoardings)
        .then((mappedHoardings) => {
            hoardingsCache = mappedHoardings;
            return mappedHoardings;
        })
        .finally(() => {
            hoardingsRequestPromise = null;
        });

    return hoardingsRequestPromise;
};

export const HoardingProvider = ({ children }) => {
    const { isAuthenticated } = useAuth();
    const [hoardings, setHoardings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchHoardings = async (force = false) => {
        try {
            setLoading(true);
            const cacheKey = isAuthenticated ? 'authenticated' : 'guest';
            const mappedHoardings = await loadHoardings(cacheKey, force);
            setHoardings(mappedHoardings);
            setError(null);
        } catch (err) {
            console.error("Failed to fetch hoardings:", err);
            setError("Failed to load hoardings");
            // Fallback to empty or keep previous if any
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHoardings();
    }, [isAuthenticated]);

    const updateHoarding = async (id, updates) => {
        try {
            setLoading(true);
            const res = await hoardingAPI.update(id, updates);
            await fetchHoardings(true);
            // hoardingAPI.update returns the updated hoarding object directly
            return { success: true, data: res };
        } catch (err) {
            console.error("Failed to update hoarding:", err);
            return { success: false, error: err.message };
        } finally {
            setLoading(false);
        }
    };

    // Add and Delete are likely admin features, handled via AdminContext or direct API calls usually.
    // But keeping signatures compatible if used elsewhere.
    const addHoarding = async (newHoarding) => {
        try {
            setLoading(true);
            const res = await hoardingAPI.create(newHoarding);
            await fetchHoardings(true);
            // API returns hoarding object directly (unwrap from fetchAPI), so res is the hoarding
            return { success: true, data: res };
        } catch (err) {
            console.error("Failed to add hoarding:", err);
            return { success: false, error: err.message };
        } finally {
            setLoading(false);
        }
    };

    const deleteHoarding = async (id) => {
        try {
            setLoading(true);
            // Note: If you don't have a delete endpoint, you may want to implement it in the backend
            // or use a soft delete/availability toggle: await hoardingAPI.toggleAvailability(id, false);
            // Assuming your backend has a standard DELETE /hoardings/:id 
            await hoardingAPI.delete(id);
            await fetchHoardings(true);
            return { success: true };
        } catch (err) {
            console.error("Failed to delete hoarding:", err);
            return { success: false, error: err.message };
        } finally {
            setLoading(false);
        }
    };

    return (
        <HoardingContext.Provider value={{ hoardings, loading, error, updateHoarding, addHoarding, deleteHoarding, refreshHoardings: fetchHoardings }}>
            {children}
        </HoardingContext.Provider>
    );
};

export const useHoardings = () => {
    const context = useContext(HoardingContext);
    if (!context) throw new Error('useHoardings must be used within HoardingProvider');
    return context;
};
