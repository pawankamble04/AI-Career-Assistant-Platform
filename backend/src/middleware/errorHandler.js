export const errorHandler = (error, _req, res, _next) => {
  const status =
    error.status ||
    (error.code === "LIMIT_FILE_SIZE" ? 400 : 500);
  res.status(status).json({
    message: error.message || "Something went wrong."
  });
};
