/**
 * 环境检查脚本
 * 用于验证数据库连接和环境配置
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function checkEnv() {
  console.log('\n' + '='.repeat(60));
  log('🔍 环境配置检查', 'blue');
  console.log('='.repeat(60) + '\n');

  // 1. 检查环境变量
  log('📋 1. 检查环境变量...', 'blue');
  const requiredEnvs = ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_NAME', 'APP_PORT'];
  let envOk = true;

  for (const env of requiredEnvs) {
    if (process.env[env]) {
      log(`  ✅ ${env}: ${env === 'DB_PASSWORD' ? '***' : process.env[env]}`, 'green');
    } else {
      log(`  ❌ ${env}: 未设置`, 'red');
      envOk = false;
    }
  }

  if (process.env.DB_PASSWORD) {
    log(
      `  ✅ DB_PASSWORD: ${'*'.repeat(process.env.DB_PASSWORD.length)} (已设置)`,
      'green'
    );
  } else {
    log(`  ⚠️  DB_PASSWORD: 未设置（如果MySQL无密码则正常）`, 'yellow');
  }

  if (!envOk) {
    log('\n❌ 环境变量配置不完整，请检查 .env 文件\n', 'red');
    return;
  }

  // 2. 测试数据库连接
  log('\n📊 2. 测试数据库连接...', 'blue');
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
    });

    log('  ✅ MySQL 连接成功', 'green');

    // 3. 检查数据库是否存在
    log('\n🗄️  3. 检查数据库...', 'blue');
    const [databases] = await connection.query(
      `SHOW DATABASES LIKE '${process.env.DB_NAME}'`
    );

    if (databases.length > 0) {
      log(`  ✅ 数据库 '${process.env.DB_NAME}' 存在`, 'green');

      // 4. 检查表
      await connection.query(`USE \`${process.env.DB_NAME}\``);
      const [tables] = await connection.query('SHOW TABLES');

      log('\n📑 4. 检查数据表...', 'blue');
      if (tables.length > 0) {
        log(`  ✅ 找到 ${tables.length} 个表:`, 'green');
        tables.forEach((table) => {
          const tableName = Object.values(table)[0];
          log(`     - ${tableName}`, 'green');
        });

        // 检查 users 表
        const hasUsersTable = tables.some((table) => Object.values(table)[0] === 'users');
        if (hasUsersTable) {
          const [columns] = await connection.query('DESCRIBE users');
          log('\n  📋 users 表结构:', 'blue');
          columns.forEach((col) => {
            log(`     ${col.Field} (${col.Type})`, 'green');
          });
        } else {
          log('\n  ⚠️  未找到 users 表，请运行: npm run migrate', 'yellow');
        }
      } else {
        log('  ⚠️  数据库为空，请运行: npm run migrate', 'yellow');
      }
    } else {
      log(`  ❌ 数据库 '${process.env.DB_NAME}' 不存在`, 'red');
      log(`\n  💡 请创建数据库:`, 'yellow');
      log(
        `     CREATE DATABASE ${process.env.DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
        'yellow'
      );
    }

    await connection.end();
  } catch (error) {
    log(`  ❌ 数据库连接失败: ${error.message}`, 'red');
    log('\n  💡 常见问题:', 'yellow');
    log('     1. MySQL 服务未启动', 'yellow');
    log('     2. 用户名或密码错误', 'yellow');
    log('     3. 主机或端口配置错误', 'yellow');
    log('     4. 用户权限不足', 'yellow');
  }

  // 5. 总结
  console.log('\n' + '='.repeat(60));
  log('📝 检查完成', 'blue');
  console.log('='.repeat(60) + '\n');

  log('💡 下一步操作:', 'blue');
  log('  1. 如果数据库不存在，先创建数据库', 'yellow');
  log('  2. 如果表不存在，运行: npm run migrate', 'yellow');
  log('  3. 启动服务器: npm run dev', 'yellow');
  log(
    '  4. 测试接口: http://localhost:' + (process.env.APP_PORT || 3000) + '/users\n',
    'yellow'
  );
}

checkEnv().catch((error) => {
  log(`\n❌ 检查过程出错: ${error.message}\n`, 'red');
  process.exit(1);
});
