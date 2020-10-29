import * as API_Members from '../../../api/members.js'
let util = require('../../../utils/util.js') 
import { RegExp } from '../../../ui-utils/index'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    ask_id:'',
    ask:'',
    reply_content:'',
    checked:true,
    anonymous:'YES'
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.setData({ask_id:options.ask_id})
    this.getAskDetail()
  },
  handleCheck() { this.setData({ checked: !this.data.checked }) },
  handleAskContent(e) { this.setData({ reply_content: e.detail.value }) },
  //取消
  handleCancelSubmitAsk(){
    wx.navigateTo({url: '/pages/ucenter/my-ask/my-ask?active=2'})
  },
  //发布
  handleSubmitQuestion: util.throttle(function(){
    this.setData({ anonymous: this.data.checked ? 'YES' : 'NO' })
    if (RegExp.isEmoji.test(this.data.reply_content)) {
      wx.showToast({ title: '不能输入表情符号', icon: 'none' })
      return
    }
    API_Members.replyAsk(this.data.ask_id, this.data.reply_content, this.data.anonymous).then(() => {
      wx.showToast({ title: '发布成功' })
      wx.navigateTo({ url: '/pages/ucenter/my-ask/my-ask?active=1' })
    })
  }),
  getAskDetail(){
    API_Members.getAskDetail(this.data.ask_id).then(response=>{
      this.setData({ask:response})
    })
  }
})