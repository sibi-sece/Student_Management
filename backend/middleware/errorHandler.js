const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    if (err.code === 11000) {
        statusCode = 409;
    } else if (
        err.name === "ValidationError"
        || err.name === "CastError"
        || err.type === "entity.parse.failed"
    ) {
        statusCode = 400;
    }

    const message = statusCode >= 500
        ? "Internal server error"
        : (err.message || "Bad request");

    if (statusCode >= 500) {
        console.error(err);
    }

    return res.status(statusCode).json({
        message,
        success: false
    });
};

export default errorHandler;