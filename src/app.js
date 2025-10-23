// src/app.js
require("dotenv").config();
const Koa = require("koa");
const bodyParser = require("koa-bodyparser");
const errorHandler = require("./middleware/errorHandler");

const db = require("./db");

const userRouter = require("./api/user/user.router");

const app = new Koa();

// 注册中间件
app.use(errorHandler);
app.use(bodyParser());

// 注册路由
app.use(userRouter.routes()).use(userRouter.allowedMethods());

const PORT = process.env.APP_PORT || 3000;

// app.listen(PORT, () => {
//   console.log(`Server is running on http://localhost:${PORT}`);
// });
// 使用 async/await 启动，并在启动前测试数据库连接
const start = async () => {
  try {
    // 测试数据库连接
    await db.sequelize.authenticate();
    console.log("数据库连接成功");

    app.listen(PORT, () => {
      console.log(`服务器已启动，正在监听 http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("无法连接到数据库", error);
  }
};

start();
