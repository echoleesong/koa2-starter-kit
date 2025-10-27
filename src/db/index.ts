import fs from 'fs';
import path from 'path';
import { Sequelize, DataTypes } from 'sequelize';
import config from './config';

const basename = path.basename(__filename);
const env = (process.env.NODE_ENV || 'development') as keyof typeof config;
const dbConfig = config[env];

interface DB {
  [key: string]: any;
  User: any;
  sequelize: Sequelize;
  Sequelize: typeof Sequelize;
}

const db: DB = {} as DB;

// 创建 Sequelize 实例
let sequelize: Sequelize;
if (dbConfig.use_env_variable) {
  sequelize = new Sequelize(process.env[dbConfig.use_env_variable]!, dbConfig);
} else {
  sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    dbConfig
  );
}

// 动态加载所有模型文件
fs.readdirSync(path.join(__dirname, 'models'))
  .filter((file) => {
    // 过滤文件，只保留 .ts 文件，且不是隐藏文件，也不是 index.ts 本身
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      (file.slice(-3) === '.ts' || file.slice(-3) === '.js') &&
      file.indexOf('.test.') === -1
    );
  })
  .forEach((file) => {
    // 动态引入模型文件
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const modelDefiner = require(path.join(__dirname, 'models', file)).default;
    const model = modelDefiner(sequelize, DataTypes);
    // 将初始化后的模型挂载到 db 对象上
    db[model.name] = model;
  });

// 执行模型间的关联
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

// 将 sequelize 实例和 Sequelize 类挂载到 db 对象上
db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
