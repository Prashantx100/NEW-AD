const express = require('express');
const dataController = require('../controllers/data.controller');

const router = express.Router();

router.get('/cities', dataController.getCities);
router.post('/cities', dataController.createCity);
router.put('/cities/:id', dataController.updateCity);
router.delete('/cities/:id', dataController.deleteCity);

router.get('/locations', dataController.getLocations);
router.post('/locations', dataController.createLocation);
router.put('/locations/:id', dataController.updateLocation);
router.delete('/locations/:id', dataController.deleteLocation);

router.get('/crossroads', dataController.getCrossroads); // Included to avoid breaking existing frontend logic if it depends on it
router.post('/crossroads', dataController.createCrossroad);
router.put('/crossroads/:id', dataController.updateCrossroad);
router.delete('/crossroads/:id', dataController.deleteCrossroad);

router.get('/sizes', dataController.getSizes);
router.post('/sizes', dataController.createSize);
router.put('/sizes/:id', dataController.updateSize);
router.delete('/sizes/:id', dataController.deleteSize);

router.get('/hoardings', dataController.getHoardings);
router.post('/hoardings', dataController.createHoarding);
router.delete('/hoardings/:hoardingId', dataController.deleteHoarding);

router.get('/reviews', dataController.getReviews);

module.exports = router;
