const express = require('express');
const { registerUser, loginUser } = require('../controllers/authController');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
const { protect, authorizeRoles } = require("../middleware/authMiddleware"); // adjust names/path to match your middleware file

// // Test route restricted only to REVIEWER or ADMIN
// router.get("/admin-test", protect, authorizeRoles("REVIEWER", "ADMIN"), (req, res) => {
//   res.status(200).json({
//     message: "Access granted to protected route!",
//     user: req.user,
//   });
// });


module.exports = router;
