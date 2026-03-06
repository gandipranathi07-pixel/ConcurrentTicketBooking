const express = require("express");
const router = express.Router();
const {
  createEvent,
  bookSeat
} = require("../controllers/bookingController");

router.post("/create-event", createEvent);
router.post("/book", bookSeat);

module.exports = router;