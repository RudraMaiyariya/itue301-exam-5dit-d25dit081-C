const Hub = require('../models/Hub');
const { hubCache, HUBS_CACHE_KEY } = require('../utils/hubCache');

const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);

    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedHubs.length,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      count: hubs.length,
      hubs,
    });
  } catch (err) {
    next(err);
  }
};

const toggleHubOperational = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: `Hub "${hub.name}" is now ${hub.isOperational ? 'operational' : 'non-operational'}.`,
      hub,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getHubs,
  toggleHubOperational,
};
