import regeneratorRuntime from '../../lib/wxPromise.min.js'
let WxParse = require('../../lib/wxParse/wxParse.js')
let util = require('../../utils/util.js')
import * as API_Goods from '../../api/goods'
import * as API_Members from '../../api/members'
import * as API_Trade from '../../api/trade'
import * as API_Promotions from '../../api/promotions'
import * as API_Common from '../../api/common.js'
import * as API_Distribution from '../../api/distribution.js'
import { Foundation } from '../../ui-utils/index.js'

Page({
  data: {
    /** 商品信息相关 */
    goods_id: 0,//商品id
    goods: {},//商品详情信息
    param_list: [],//商品参数
    gallery_list: [],//商品轮播图片
    /** 促销相关 */
    promotions: '', // 促销信息
    showPromotion: true,
    prom: '',//积分信息
    groupbuy: '',//团购信息
    seckill: '',//限时信息
    assemble: '',//拼团信息
    assembleOrderList: '',//待成团订单
    is_assemble: false,//是否是拼团
    tabIndex: 0,//tab切换
    grade: 0,//好评率
    in_store: true, // 配送地区是否有货状态 默认有货
    cartGoodsCount: 0,//购物车商品数量
    /** 规格相关 */
    showSpecsPopup: false, // 是否显示规格选择弹窗 默认不显示 为false
    selectedSku: '',// 已选sku
    skuId: '', // 路由加载参数中携带的skuId
    pintuanId: '',// 路由加载参数中携带的pintuanId
    from_nav: '', //路由加载参数中携带的from_nav
    buyNum: 1, // 所选商品数量
    hiddenPrice: false,//是否隐藏价格
    canView: false,// 当前商品是否可预览
    /* 收藏相关 */
    collected: false, // 商品是否已被收藏
    scrollTop: 0, // 滚动距离
    scrollHeight:0,
    showGoTop: false, // 显示返回顶部按钮
    finished: false, // 是否加载完毕
    showShare:false,//分享
    disParams:'',//分销参数
    showDisPopup: false //是否显示海报图
  },
  // tab切换
  tabs(e) {
    let index = parseInt(e.currentTarget.dataset.index)
    this.setData({ tabIndex: index })
  },
  onLoad(options) {
    console.log(options)
    // 页面初始化 options为页面跳转所带来的参数
    this.setData({
      goods_id: parseInt(options.goods_id) || '',
      skuId: options.sku_id || '',
      pintuanId: options.pintuan_id || '',
      from_nav: options.from_nav || '',
      su:options.su || ''
    })
    //获取设备宽高
    wx.getSystemInfo({
      success: (res) => {
        this.setData({scrollHeight: res.windowHeight})
      },
    })
  },
  async onShow() {
    let goods = {}
    try {
      goods = await API_Goods.getGoods(this.data.goods_id)
    } catch (e) {
      wx.showToast({ title: '商品已不存在', icon: 'none' })
    }
    goods.price = Foundation.formatPrice(goods.price)
    this.setData({
      goods: goods,
      grade: goods.grade,
      param_list: goods.param_list,
      gallery_list: goods.gallery_list || [],
      canView: goods.is_auth !== 0 && goods.goods_off === 1,
      selectedSku:''
    })
    this.getGoodsInfo()
    WxParse.wxParse('goodsDetail', 'html', this.data.goods.intro, this)
  },

  // 获取商品活动信息
  getGoodsInfo() {
    //如果商品可以查看
    if (this.data.canView) {     
      let pages = getCurrentPages();//获取加载页面
      let currentPage = pages[pages.length-1];//获取当前页面的对象
      let route = currentPage.route;//获取当前页面路径
      let goods_id = currentPage.options.goods_id;//获取当前路由参数
      let url = route + '/' +goods_id //完整路径
      API_Common.recordView(url) //记录浏览量统计

      // 如果页面是被分享的 则调用分销参数回传API
      this.data.su && API_Distribution.accessShortLink({su:this.data.su})

      //如果存在sku_id 并且带有拼团标识
      if (this.data.skuId && this.data.from_nav === 'assemble') {
        this.setData({ is_assemble: true })
        API_Promotions.getAssembleDetail(this.data.skuId).then(response => {
          response.reduce_moeny = Foundation.formatPrice(response.origin_price - response.sales_price)
          response.sales_price = Foundation.formatPrice(response.sales_price)
          response.origin_price = Foundation.formatPrice(response.origin_price)
          this.setData({assemble:response})
        })
      } else {
        //获取商品活动内容
        API_Promotions.getGoodsPromotions(this.data.goods_id).then(response => {
          const promotions = response
          let nowtime = parseInt(new Date() / 1000)
          if (!promotions || !promotions.length) {
            this.setData({ hiddenPrice: false })
          }else{
            if (promotions.filter(item => item.exchange)[0]) {
              // 如果有积分兑换，隐藏价格
              this.setData({ hiddenPrice: true })
              var prom = promotions.filter(item => item.exchange)[0].exchange || ''
              prom.exchange_money = Foundation.formatPrice(prom.exchange_money)
              prom.goods_price = Foundation.formatPrice(prom.goods_price)
              this.setData({prom:prom})
            }
            if (promotions.filter(item => item.groupbuy_goods_vo)[0]) {
              // 如果有团购，隐藏价格
              this.setData({ hiddenPrice: true })
              var groupbuy = promotions.filter(item => item.groupbuy_goods_vo)[0].groupbuy_goods_vo || ''
              groupbuy.price = Foundation.formatPrice(groupbuy.price)
              groupbuy.original_price = Foundation.formatPrice(groupbuy.original_price)
              groupbuy.end_time = promotions[0].end_time - nowtime
              this.setData({ groupbuy: groupbuy})
            }
            if (promotions.filter(item => item.seckill_goods_vo)[0]) {
              // 如果有限时抢购，隐藏价格
              this.setData({ hiddenPrice: true })
              var seckill = promotions.filter(item => item.seckill_goods_vo)[0].seckill_goods_vo || ''
              seckill.seckill_price = Foundation.formatPrice(seckill.seckill_price)
              seckill.original_price = Foundation.formatPrice(seckill.original_price)
              this.setData({ seckill: seckill})
            }
            this.setData({promotions: promotions})
          }
        })
      }
    }
    if (wx.getStorageSync('refresh_token')) {
      //获取收藏状态
      API_Members.getGoodsIsCollect(this.data.goods_id).then(response => {
        this.setData({
          collected: response.message
        })
      })
      //获取购物车数量
      this.getAllCount()
    }
  },
  //获取购物车数量
  async getAllCount(){
    let _allCount = 0
    // const _shopList = wx.getStorageSync('shoplist')
    const { cart_list } = await API_Trade.getCarts()
    cart_list.forEach(shop => {
      shop.sku_list.forEach(item => {
        if (item.invalid !== 1) {
          _allCount += item.num
        }
      })
    })
    this.setData({ cartGoodsCount: _allCount })
  },
  //配送地区是否有货发生改变
  handleInStockChange(e) {
    const in_store = e.detail
    this.setData({ in_store: in_store })
  },
  // 所选规格发生变化 sku变化
  onSkuChanged(sku) {
    if (this.data.sku_id && this.data.from_nav === 'assemble') {
      this.setData({is_assemble:true})
      /** 查询获取某个拼团的sku详情 */
      const { sku_id } = sku.detail
      API_Promotions.getAssembleDetail(sku_id).then(res => { 
        this.setData({assemble: res})
       })
    }
    if(sku.detail){
      sku.detail.price = Foundation.formatPrice(sku.detail.price)
      this.setData({ selectedSku: sku.detail })
    }
  },

  // 所选规格数量发生变化
  onNumChanged(num) {
    this.setData({ buyNum: num.detail })
  },
  // 去首页
  goHome(){wx.switchTab({url: '/pages/home/home'})},
  // 返回上页
  goReturn(){wx.navigateBack()},
  scroll(e) {
    if (e.detail.scrollTop > 200) {
      this.setData({ showGoTop: true })
    } else {
      this.setData({ showGoTop: false })
    }
  },
  goTop() { this.setData({ scrollTop: 0 }) },
  // 跳转到购物车
  openCartPage() {
    wx.switchTab({ url: '/pages/cart/cart' })
  },
  // 跳转到店铺
  openSeller(e){
    let seller_id = e.currentTarget.dataset.seller_id
    wx.navigateTo({
      url: '/pages/shop/shop_id/shop_id?id=' + seller_id
    })
  },
  // 收藏商品
  addCannelCollect() {
    if (!wx.getStorageSync('refresh_token')) {
      wx.showToast({ title: '您还未登录!', image: '../../static/images/icon_error.png' })
      return false
    }
    const { goods_id } = this.data.goods
    if (this.data.collected) {
      API_Members.deleteGoodsCollection(goods_id).then(() => {
        wx.showToast({ title: '取消收藏成功!' })
        this.setData({ collected: false })
      })
    } else {
      API_Members.collectionGoods(goods_id).then(() => {
        wx.showToast({ title: '收藏成功!' })
        this.setData({ collected: true })
      })
    }
  },
  //分享
  handShare(){
    this.setData({ showShare:true})
  },
  cloneDialog(){
    this.setData({showShare:false})
  },
  /** 加入购物车 */
  handleAddToCart: util.throttle(function() {
    if (!this.data.in_store || !this.isLogin()) return
    const { buyNum } = this.data
    const { sku_id } = this.data.selectedSku
    API_Trade.addToCart(sku_id, buyNum, this.getActivityId()).then(response => {
      //更新购物车数量
      this.getAllCount()
      wx.showModal({
        title: '提示',
        content: '加入购物车成功，要去看看么？',
        confirmColor:'#f42424',
        success: function (res) {
          if (res.confirm) {
            wx.switchTab({ url: '/pages/cart/cart' })
          }
        }
      })
    })
  }),
  // 登录校验
  isLogin() {
    if (!this.data.selectedSku) {
      wx.showToast({
        title: '请选择商品规格！',
        icon: 'none',
        duration: 1500
      })
      this.setData({ showSpecsPopup: true })
      return false
    }
    if (!wx.getStorageSync('refresh_token')) { // 如果没有登录
      wx.showModal({
        title: '提示',
        content: '您还未登录，要现在去登录吗？',
        confirmColor: '#f42424',
        success(res) {
          if (res.confirm) {
            wx.navigateTo({ url: '/pages/auth/login/login' })
          }
        }
      })
      return false
    } else {
      return true
    }
  },
  // 立即购买
  BuyNow: util.throttle(function() {
    if (!this.data.in_store || !this.isLogin()) return
    const { buyNum } = this.data
    const { sku_id } = this.data.selectedSku
    API_Trade.buyNow(sku_id, buyNum, this.getActivityId()).then((response) => {
      this.setData({ showSpecsPopup: false })
      wx.navigateTo({ url: '/pages/shopping/checkout/checkout?way=BUY_NOW' })
    })
  }),
  //拼团买 创建拼团订单
  handleAssembleBuyNow:util.throttle(function () {
    if (!this.data.in_store || !this.isLogin()) return
    const { buyNum } = this.data
    const { sku_id } = this.data.selectedSku
    API_Trade.addToAssembleCart(sku_id, buyNum).then((response) => {
      wx.navigateTo({ url: '/pages/shopping/checkout/checkout?from_nav=assemble' })
    })
  }),
  //参与拼团
  toAssembleBuyNow(e){
    const order = e.detail
    if (!this.data.in_store || !this.isLogin()) return
    const { buyNum } = this.data
    const { sku_id } = this.data.selectedSku
    API_Trade.addToAssembleCart(sku_id,buyNum).then(response=>{
      wx.navigateTo({ url: `/pages/shopping/checkout/checkout?order_id=${order.order_id}&from_nav=assemble` })
    })
  },
  // 获取活动id
  getActivityId() {
    const { promotions } = this.data
    if (!promotions || !promotions.length) return ''
    let pro
    for (let i = 0; i < promotions.length; i++) {
      let item = promotions[i]
      if (item.exchange || item.groupbuy_goods_do || item.seckill_goods_vo) {
        pro = item
        break
      }
    }
    if (!pro) return ''
    return pro.activity_id
  },
  /** 分享 */
  onShareAppMessage() {
    return {
      title: this.data.goods.goods_name,
      desc: this.data.goods.goods_name,
      path: '/pages/goods/goods?goods_id=' + this.data.goods_id,
      imageUrl: this.data.goods.thumbnail
    }
  },
  //显示海报图
  handleCreatePoster(){
    if (!wx.getStorageSync('refresh_token')) {
      wx.showToast({ title: '您还未登录!', image: '../../static/images/icon_error.png' })
      return
    }
    //分销参数
    API_Distribution.generateShortLink({ goods_id: this.data.goods_id }).then(response => {
      const _query = response.message.substring(response.message.indexOf('?'), response.message.length)
      this.setData({ disParams: `${_query}&goods_id=${this.data.goods_id}` })
    })
    this.setData({ showDisPopup: true })
  },
  handleHaowu(){
    if (wx.openBusinessView) {
      wx.openBusinessView({
        businessType: 'friendGoodsRecommend',
        extraData: {
          product: {
            item_code: String(this.data.goods.goods_id),
            title: this.data.goods.goods_name,
            image_list: [this.data.goods.thumbnail]
          }
        },
        success: function (res) {
          if (res.errCode === 0) {
            wx.showToast({
              title: '推荐成功'
            });
          }
        },
        fail: function (res) {
          wx.showToast({
            title: '推荐失败',
            icon: 'none'
          });
        }
      })
    }
  }
})