const prisma = require('../config/prisma');

const paginate = async (model, query, page, limit) => {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
        model.findMany({ ...query, skip, take: limit }),
        model.count({ where: query.where })
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const getCities = async (page = 1, limit = 10) => {
    return paginate(prisma.city, { orderBy: { city_name: 'asc' } }, page, limit);
};

const getLocations = async (city_id, page = 1, limit = 10) => {
    const query = {
        where: city_id ? { city_id: parseInt(city_id) } : {},
        include: { city: true },
        orderBy: { location_name: 'asc' }
    };
    return paginate(prisma.location, query, page, limit);
};

const getCrossroads = async (page = 1, limit = 10) => {
    return paginate(prisma.crossroadDetails, {
        include: { location: true },
        orderBy: { crossroad_name: 'asc' }
    }, page, limit);
};

const getSizes = async (page = 1, limit = 10) => {
    return paginate(prisma.size, { orderBy: { name: 'asc' } }, page, limit);
};

const getHoardings = async (location_id, page = 1, limit = 10) => {
    const where = location_id ? {
        crossroad: { location_id: parseInt(location_id) }
    } : {};

    const query = {
        where,
        include: {
            size: true,
            crossroad: {
                include: {
                    location: {
                        include: {
                            city: true
                        }
                    }
                }
            }
        },
        orderBy: { hoarding_id: 'desc' }
    };
    return paginate(prisma.hoarding, query, page, limit);
};

const getReviews = async (page = 1, limit = 10) => {
    const query = {
        include: {
            user: { select: { username: true, email: true } },
            booking: true
        },
        orderBy: { review_date: 'desc' }
    };
    return paginate(prisma.review, query, page, limit);
};

const createHoarding = async (hoardingBody) => {
    return prisma.hoarding.create({ data: hoardingBody });
};

const deleteHoarding = async (hoardingId) => {
    return prisma.hoarding.delete({ where: { hoarding_id: parseInt(hoardingId) } });
};

const createCity = async (data) => prisma.city.create({ data });
const updateCity = async (id, data) => prisma.city.update({ where: { city_id: parseInt(id) }, data });
const deleteCity = async (id) => prisma.city.delete({ where: { city_id: parseInt(id) } });

const createLocation = async (data) => prisma.location.create({ data });
const updateLocation = async (id, data) => prisma.location.update({ where: { location_id: parseInt(id) }, data });
const deleteLocation = async (id) => prisma.location.delete({ where: { location_id: parseInt(id) } });

const createCrossroad = async (data) => prisma.crossroadDetails.create({ data });
const updateCrossroad = async (id, data) => prisma.crossroadDetails.update({ where: { crossroad_id: parseInt(id) }, data });
const deleteCrossroad = async (id) => prisma.crossroadDetails.delete({ where: { crossroad_id: parseInt(id) } });

const createSize = async (data) => prisma.size.create({ data });
const updateSize = async (id, data) => prisma.size.update({ where: { size_id: parseInt(id) }, data });
const deleteSize = async (id) => prisma.size.delete({ where: { size_id: parseInt(id) } });

module.exports = {
    getCities, createCity, updateCity, deleteCity,
    getLocations, createLocation, updateLocation, deleteLocation,
    getCrossroads, createCrossroad, updateCrossroad, deleteCrossroad,
    getSizes, createSize, updateSize, deleteSize,
    getHoardings, createHoarding, deleteHoarding,
    getReviews
};
