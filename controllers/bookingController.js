const redisClient = require("../config/redis");
const { v4: uuidv4 } = require("uuid");

// ✅ Create Event
exports.createEvent = async (req, res) => {
  console.log("Create Event Hit");

  const { eventId, totalSeats } = req.body;

  console.log("Before Redis SET");

  await redisClient.set(`event:${eventId}:seats`, totalSeats);

  console.log("After Redis SET");

  res.json({
    success: true,
    message: "Event created"
  });
};

// ✅ Book Seat
exports.bookSeat = async (req, res) => {
  try {
    console.log("Book Seat Hit");
    console.log("Body:", req.body);

    const { eventId, userId } = req.body;

    if (!eventId || !userId) {
      return res.status(400).json({
        success: false,
        message: "eventId and userId are required"
      });
    }

    const lockKey = `lock:event:${eventId}`;

    const lock = await redisClient.set(lockKey, userId, {
      NX: true,
      EX: 5
    });

    if (!lock) {
      return res.status(400).json({
        success: false,
        message: "Seat currently being booked"
      });
    }

    let remainingSeats = await redisClient.get(
      `event:${eventId}:seats`
    );

    remainingSeats = parseInt(remainingSeats);

    if (!remainingSeats || remainingSeats <= 0) {
      await redisClient.del(lockKey);
      return res.status(400).json({
        success: false,
        message: "Sold Out"
      });
    }

    remainingSeats--;

    await redisClient.set(
      `event:${eventId}:seats`,
      remainingSeats
    );

    await redisClient.del(lockKey); // 🔥 release lock

    const bookingId = uuidv4();

    return res.json({
      success: true,
      bookingId,
      remaining: remainingSeats
    });

  } catch (error) {
    console.error("Book Seat Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};