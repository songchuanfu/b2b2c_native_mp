const app = getApp();
let util = require('../../../../utils/util.js')
import * as API_Message from '../../../../api/message'
import { Foundation } from '../../../../ui-utils/index.js'
import regeneratorRuntime from '../../../../lib/wxPromise.min.js'

Page({
  data: {
    showType: 0,
    messageList: [],
    params: {
      page_no: 1,
      page_size: 20,
      is_read: 'NO'
    },
    showGoTop: false,
    finished: false,
    scrollTop: 0,//滚动高度
    scrollHeight: '',
  },
  onLoad: function (options) {
    this.getMessageList();
    this.setData({
      scrollHeight: wx.getSystemInfoSync().windowHeight - 42,
      'params.is_read': options.read,
      showType: this.getActive(options.read),
      slideButtons: [{ text: '删除' }]
    })
  },
  getActive(read){
    if(read === 'YES'){
      return 1
    }else{
      return 0
    }
  },
  switchTab(event) {
    let index = parseInt(event.currentTarget.dataset.index)
    if (index !== this.data.showType) {
      this.setData({
        showType: index,
        'params.page_no': 1,
        'params.is_read': index === 0 ? 'NO' :'YES',
        messageList: []
      })
      this.getMessageList(true);
    }
  },
  getMessageList: function (reset = false) {
    if (reset) {
      this.setData({
        "params.page_no": 1,
        finished: false,
        messageList: []
      })
    }
    const params = JSON.parse(JSON.stringify(this.data.params))
    API_Message.getAskMessages(params).then(async response => {
      const data = response.data
      if (data && data.length) {
        data.forEach(key => {
          key.receive_time = Foundation.unixToDate(key.receive_time)
        })
        if (params.is_read === 'NO') {
          const ids = data.map(item => item.id).join(',')
          await API_Message.setAskMessageRead(ids)
        }
        this.data.messageList.push(...data)
        this.setData({ messageList: this.data.messageList })
      } else {
        this.setData({ finished: true })
      }
    })
  },
  //删除消息
  handleDeleteMessage(e) {
    var that = this
    const message_id = e.currentTarget.dataset.message_id
    this.data.messageList.forEach(key => { key.txtStyle = '' })
    this.setData({ messageList: this.data.messageList })
    wx.showModal({
      title: '提示',
      content: '确定要删除这条消息吗?',
      confirmColor: '#f42424',
      success: function (res) {
        if (res.confirm) {
          API_Message.deleteAskMessage(message_id).then(() => {
            that.getMessageList(true)
            wx.showToast({ title: '删除成功' })
          })
        }
      }
    })
  },
  handleToReply(){
    wx.navigateTo({url: '/pages/ucenter/my-ask/my-ask?active=2'})
  },
  handleAskDetail(e){
    wx.navigateTo({url: '/pages/goods/goods-ask-list/ask-detail/ask-detail?ask_id=' + e.currentTarget.dataset.ask_id})
  },
  loadMore() {
    this.setData({ "params.page_no": this.data.params.page_no + 1 })
    if (!this.data.finished) {
      this.getMessageList()
    }
  },
  scroll(e) {
    let that = this
    if (e.detail.scrollTop > 200) {
      that.setData({ showGoTop: true })
    } else {
      that.setData({ showGoTop: false })
    }
  },
  //返回顶部
  goTop() { this.setData({ scrollTop: 0 }) }
})