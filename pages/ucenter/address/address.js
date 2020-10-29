import * as API_Address from '../../../api/address'
import * as API_Trade from '../../../api/trade'
import { Foundation, RegExp } from '../../../ui-utils/index'
let util = require('../../../utils/util.js')
const App = getApp()

Page({
  data: {
    addr_id:0,
    finished:false,
    from: '', // 页面涞源
    addressList:[],//地址列表
    isdelAddress:true ,//是否显示删除框
  },
  //删除地址
  deteleAddress(e){
    let that = this
    wx.showModal({
      title: '提示',
      confirmColor: '#f42424',
      content: '确定要删除这个地址吗？',
      success(res) {
        if (res.confirm) {
          API_Address.deleteAddress(e.currentTarget.dataset.addr_id).then(() => {
            wx.showToast({ title: '删除成功' })
            that.getAddressList()
          })
        }
      }
    })
  },
  //编辑地址
  selectAddress: util.throttle(function(e) {
    let addr_id = e.currentTarget.dataset.addr_id
    wx.navigateTo({
      url: '/pages/ucenter/addressAdd/addressAdd?addr_id='+ addr_id
    })
  }),
  //添加新地址
  addAddress: util.throttle(function(e){
    wx.navigateTo({
      url: '/pages/ucenter/addressAdd/addressAdd'
    })
  }),
  //选择地址
  handleSelectAddress(e){
    if(this.data.from === 'checkout'){
      API_Trade.setAddressId(e.currentTarget.dataset.addr_id).then(()=>{
        wx.navigateBack()
      })
    }
  },  
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) { // 设置页面来源
    this.setData({ from: options.from || '', slideButtons:[{text:'删除'}] })
  },
  onShow() { // 获取地址列表
    this.getAddressList()
  },
  getAddressList(){
    API_Address.getAddressList().then((response)=>{
      response.forEach(key => {
        key.mobile = Foundation.secrecyMobile(key.mobile)
      })
      this.setData({
        addressList:response,
        finished:true
      })
    })
  }
})