// src/middleware/errorHandler.js
const errorHandler = async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    ctx.status = err.status || 500;
    ctx.body = {
      code: ctx.status,
      message: err.message || 'Internal Server Error',
    };
    // 在开发环境可以打印更详细的错误
    if (process.env.NODE_ENV === 'development') {
      console.error(err);
    }
  }
};

module.exports = errorHandler;
