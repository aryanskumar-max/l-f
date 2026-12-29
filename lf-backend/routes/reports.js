const express = require("express");
const router = express.Router();
const {
  createReport,
  getReports,
  getMyReports,
  resolveReport,
} = require("../controllers/reportController");

// Keep /mine before /:id routes.
router.get("/mine", getMyReports);
router.get("/", getReports);
router.post("/", createReport);
router.patch("/:id/resolve", resolveReport);

module.exports = router;
