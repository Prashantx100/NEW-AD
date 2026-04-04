const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { dataService } = require('../services');

const getPaginationParams = (req) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    return { page, limit };
};

const getCities = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req);
    const result = await dataService.getCities(page, limit);
    res.send({ success: true, message: 'Cities fetched successfully', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const getLocations = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req);
    const city_id = req.query.city_id;
    const result = await dataService.getLocations(city_id, page, limit);
    res.send({ success: true, message: 'Locations fetched successfully', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const getCrossroads = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req);
    const result = await dataService.getCrossroads(page, limit);
    res.send({ success: true, message: 'Crossroads fetched successfully', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const getSizes = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req);
    const result = await dataService.getSizes(page, limit);
    res.send({ success: true, message: 'Sizes fetched successfully', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const getHoardings = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req);
    const location_id = req.query.location_id;
    const result = await dataService.getHoardings(location_id, page, limit);
    res.send({ success: true, message: 'Hoardings fetched successfully', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const getReviews = catchAsync(async (req, res) => {
    const { page, limit } = getPaginationParams(req);
    const result = await dataService.getReviews(page, limit);
    res.send({ success: true, message: 'Reviews fetched successfully', data: result.data, pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } });
});

const createHoarding = catchAsync(async (req, res) => {
    const hoarding = await dataService.createHoarding(req.body);
    res.status(httpStatus.CREATED).send({ success: true, message: 'Hoarding created', data: hoarding });
});

const deleteHoarding = catchAsync(async (req, res) => {
    await dataService.deleteHoarding(req.params.hoardingId);
    res.send({ success: true, message: 'Hoarding deleted', data: {} });
});

const createCity = catchAsync(async (req, res) => {
    const createData = {};
    if (req.body.city_name !== undefined) createData.city_name = req.body.city_name;
    if (req.body.is_available !== undefined) createData.is_available = req.body.is_available === 'true' || req.body.is_available === true;
    const city = await dataService.createCity(createData);
    res.status(httpStatus.CREATED).send({ success: true, message: 'City created', data: city });
});
const updateCity = catchAsync(async (req, res) => {
    let updateData = {};
    if (req.body.city_name !== undefined) updateData.city_name = req.body.city_name;
    if (req.body.is_available !== undefined) updateData.is_available = req.body.is_available === 'true' || req.body.is_available === true;

    const city = await dataService.updateCity(req.params.id, updateData);
    res.send({ success: true, message: 'City updated', data: city });
});
const deleteCity = catchAsync(async (req, res) => {
    await dataService.deleteCity(req.params.id);
    res.send({ success: true, message: 'City deleted', data: {} });
});

const createLocation = catchAsync(async (req, res) => {
    const createData = {};
    if (req.body.location_name !== undefined) createData.location_name = req.body.location_name;
    if (req.body.city_id !== undefined) createData.city_id = parseInt(req.body.city_id);
    if (req.body.pricing_premium !== undefined) createData.pricing_premium = parseFloat(req.body.pricing_premium);
    if (req.body.is_available !== undefined) createData.is_available = req.body.is_available === 'true' || req.body.is_available === true;
    const location = await dataService.createLocation(createData);
    res.status(httpStatus.CREATED).send({ success: true, message: 'Location created', data: location });
});
const updateLocation = catchAsync(async (req, res) => {
    let updateData = {};
    if (req.body.location_name !== undefined) updateData.location_name = req.body.location_name;
    if (req.body.city_id !== undefined) updateData.city_id = parseInt(req.body.city_id);
    if (req.body.pricing_premium !== undefined) updateData.pricing_premium = parseFloat(req.body.pricing_premium);
    if (req.body.is_available !== undefined) updateData.is_available = req.body.is_available === 'true' || req.body.is_available === true;

    const location = await dataService.updateLocation(req.params.id, updateData);
    res.send({ success: true, message: 'Location updated', data: location });
});
const deleteLocation = catchAsync(async (req, res) => {
    await dataService.deleteLocation(req.params.id);
    res.send({ success: true, message: 'Location deleted', data: {} });
});

const createCrossroad = catchAsync(async (req, res) => {
    const createData = {};
    if (req.body.crossroad_name !== undefined) createData.crossroad_name = req.body.crossroad_name;
    if (req.body.address !== undefined) createData.address = req.body.address;
    if (req.body.location_id !== undefined) createData.location_id = parseInt(req.body.location_id);
    if (req.body.is_available !== undefined) createData.is_available = req.body.is_available === 'true' || req.body.is_available === true;
    const crossroad = await dataService.createCrossroad(createData);
    res.status(httpStatus.CREATED).send({ success: true, message: 'Crossroad created', data: crossroad });
});
const updateCrossroad = catchAsync(async (req, res) => {
    let updateData = {};
    if (req.body.crossroad_name !== undefined) updateData.crossroad_name = req.body.crossroad_name;
    if (req.body.address !== undefined) updateData.address = req.body.address;
    if (req.body.location_id !== undefined) updateData.location_id = parseInt(req.body.location_id);
    if (req.body.is_available !== undefined) updateData.is_available = req.body.is_available === 'true' || req.body.is_available === true;

    const crossroad = await dataService.updateCrossroad(req.params.id, updateData);
    res.send({ success: true, message: 'Crossroad updated', data: crossroad });
});
const deleteCrossroad = catchAsync(async (req, res) => {
    await dataService.deleteCrossroad(req.params.id);
    res.send({ success: true, message: 'Crossroad deleted', data: {} });
});

const createSize = catchAsync(async (req, res) => {
    const createData = {};
    if (req.body.name !== undefined) createData.name = req.body.name;
    if (req.body.is_available !== undefined) createData.is_available = req.body.is_available === 'true' || req.body.is_available === true;
    const size = await dataService.createSize(createData);
    res.status(httpStatus.CREATED).send({ success: true, message: 'Size created', data: size });
});
const updateSize = catchAsync(async (req, res) => {
    const updateData = {};
    if (req.body.name !== undefined) updateData.name = req.body.name;
    if (req.body.is_available !== undefined) updateData.is_available = req.body.is_available === 'true' || req.body.is_available === true;
    const size = await dataService.updateSize(req.params.id, updateData);
    res.send({ success: true, message: 'Size updated', data: size });
});
const deleteSize = catchAsync(async (req, res) => {
    await dataService.deleteSize(req.params.id);
    res.send({ success: true, message: 'Size deleted', data: {} });
});

module.exports = {
    getCities, createCity, updateCity, deleteCity,
    getLocations, createLocation, updateLocation, deleteLocation,
    getCrossroads, createCrossroad, updateCrossroad, deleteCrossroad,
    getSizes, createSize, updateSize, deleteSize,
    getHoardings, createHoarding, deleteHoarding,
    getReviews
};
