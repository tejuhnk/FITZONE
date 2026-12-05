/**
 * Wraps async Express route handlers to forward rejections to errorMiddleware.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
