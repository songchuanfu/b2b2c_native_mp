const env = 'deveploment' // 开发环境deveploment  生产环境production
/**
 * base    : 基础业务API
 * buyer   : 买家API
 * seller  : 商家中心API
 * admin   ：后台管理API
 */
const api = {
  // 开发环境
  dev: {
    base: 'https://javashop.natapp4.cc/base-api',
    buyer: 'https://javashop.natapp4.cc/buyer-api',
    seller: 'https://javashop.natapp4.cc/seller-api',
    admin: 'https://javashop.natapp4.cc/admin-api'
  },
  // 生产环境
  pro: {
    base: 'https://api.javamall.com.cn/base',
    buyer: 'https://api.javamall.com.cn/buyer',
    seller: 'https://api.javamall.com.cn/seller',
    admin: 'https://api.javamall.com.cn/admin'
  }
}

module.exports = {
  api: env === 'deveploment' ? api.dev : api.pro,
  env
}


