/**
 * Address routes (mounted at /api/v1/addresses) - all require login
 *   GET    /       - my addresses
 *   POST   /       - add an address
 *   PUT    /:id    - update an address
 *   DELETE /:id    - delete an address
 */
const express = require('express');
const addressController = require('../controllers/addressController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);
router.get('/', addressController.getAllAddresses);
router.post('/', addressController.addAddress);
router.put('/:id', addressController.updateAddress);
router.delete('/:id', addressController.deleteAddress);

module.exports = router;
