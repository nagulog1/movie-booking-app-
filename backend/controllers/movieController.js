const Movie = require('../models/Movie');

// Get all movies
exports.getAllMovies = async (req, res) => {
  try {
    const result = await Movie.findActive(req.query);

    res.status(200).json({
      success: true,
      count: result.length,
      movies: result
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single movie
exports.getMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.status(200).json({
      success: true,
      movie
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create movie (Admin only)
exports.createMovie = async (req, res) => {
  try {
    const movie = await Movie.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Movie created successfully',
      movie
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update movie (Admin only)
exports.updateMovie = async (req, res) => {
  try {
    const movie = await Movie.update(req.params.id, req.body);

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Movie updated successfully',
      movie
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete movie (Admin only)
exports.deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.remove(req.params.id);

    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Movie deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
