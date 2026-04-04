import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { reviewAPI } from '../services/api';

const ReviewContext = createContext();
let reviewsCache = [];
let reviewsRequestPromise = null;

const mapReviews = (data) => {
    const list = Array.isArray(data) ? data : (data?.data ?? []);
    return list.map((r) => ({
        review_id: r.review_id,
        user_id: r.user_id,
        booking_id: r.booking_id,
        rating: r.rating ?? 5,
        comment: r.comment ?? '',
        is_enabled: r.is_enabled !== false,
        review_date: r.review_date,
    }));
};

const loadReviews = async (force = false) => {
    if (!force && reviewsCache.length > 0) {
        return reviewsCache;
    }

    if (!force && reviewsRequestPromise) {
        return reviewsRequestPromise;
    }

    reviewsRequestPromise = reviewAPI.getAll(1, 200)
        .then(mapReviews)
        .then((mappedReviews) => {
            reviewsCache = mappedReviews;
            return mappedReviews;
        })
        .finally(() => {
            reviewsRequestPromise = null;
        });

    return reviewsRequestPromise;
};

export const ReviewProvider = ({ children }) => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchReviews = useCallback(async (force = false) => {
        try {
            setLoading(true);
            const mapped = await loadReviews(force);
            setReviews(mapped);
        } catch (error) {
            console.error('ReviewContext: Failed to fetch reviews', error);
            setReviews([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);

    const addReview = async (newReview) => {
        if (newReview.review_id && typeof newReview.review_id === 'number') {
            setReviews((prev) => [newReview, ...prev]);
            return;
        }
        try {
            const created = await reviewAPI.create({
                booking_id: newReview.booking_id,
                rating: newReview.rating,
                comment: newReview.comment,
            });
            const mapped = {
                review_id: created.review_id,
                user_id: created.user_id,
                booking_id: created.booking_id,
                rating: created.rating ?? newReview.rating,
                comment: created.comment ?? newReview.comment,
                is_enabled: true,
            };
            setReviews((prev) => [mapped, ...prev]);
        } catch (error) {
            console.error('ReviewContext: Failed to add review', error);
            throw error;
        }
    };

    const updateReview = (reviewId, updates) => {
        setReviews((prev) =>
            prev.map((r) => (r.review_id === reviewId ? { ...r, ...updates } : r))
        );
    };

    const deleteReview = (reviewId) => {
        setReviews((prev) => prev.filter((r) => r.review_id !== reviewId));
    };

    const getReviewByBookingId = (bookingId) => {
        const id = Number(bookingId);
        if (isNaN(id)) return null;
        return reviews.find((r) => Number(r.booking_id) === id);
    };

    return (
        <ReviewContext.Provider
            value={{
                reviews,
                loading,
                fetchReviews,
                addReview,
                updateReview,
                deleteReview,
                getReviewByBookingId,
            }}
        >
            {children}
        </ReviewContext.Provider>
    );
};

export const useReviews = () => {
    const context = useContext(ReviewContext);
    if (!context) {
        throw new Error('useReviews must be used within a ReviewProvider');
    }
    return context;
};
