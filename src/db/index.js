"use strict";

const fs = require("fs");
const path = require("path");
const Sequelize = require("sequelize");
const process = require("process");

// basename 是当前文件的文件名
const basename = path.basename(__filename);
// 根据当前环境（development, test, production）加载不同的配置
const env = process.env.NODE_ENV || "development";
// 引入数据库配置文件
const config = require(__dirname + "/config.js")[env];
const db = {};

let sequelize;
// 根据配置信息，创建一个 Sequelize 实例
if (config.use_env_variable) {
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    config,
  );
}

// ---- 核心部分：动态加载所有模型文件 ----
fs.readdirSync(path.join(__dirname, "models")) // 读取 'models' 文件夹下的所有文件
  .filter((file) => {
    // 过滤文件，只保留 .js 文件，且不是隐藏文件，也不是 index.js 本身
    return (
      file.indexOf(".") !== 0 &&
      file !== basename &&
      file.slice(-3) === ".js" &&
      file.indexOf(".test.js") === -1
    );
  })
  .forEach((file) => {
    // 关键步骤：
    // 1. require(path.join(__dirname, 'models', file)) 会返回我们定义的那个函数
    // 2. (sequelize, Sequelize.DataTypes) 调用这个函数，并注入 sequelize 实例和 DataTypes
    const model = require(path.join(__dirname, "models", file))(
      sequelize,
      Sequelize.DataTypes,
    );
    // 将初始化后的模型挂载到 db 对象上，键名为模型名（如 'User'）
    db[model.name] = model;
  });

// ---- 核心部分：执行模型间的关联 ----
Object.keys(db).forEach((modelName) => {
  // 如果模型中定义了 associate 方法，就执行它
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

// 将 sequelize 实例（包含连接信息）也挂载到 db 对象上
db.sequelize = sequelize;
// 将 Sequelize 类本身也挂载到 db 对象上
db.Sequelize = Sequelize;

// 导出 db 对象，它现在包含了所有模型和数据库连接实例
module.exports = db;
