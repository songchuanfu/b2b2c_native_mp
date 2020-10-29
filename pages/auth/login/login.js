import * as API_Trade from "../../../api/trade";
const util = require('../../../utils/util.js');
import regeneratorRuntime from '../../../lib/wxPromise.min.js'
import { Foundation, RegExp } from '../../../ui-utils/index.js'
const app = getApp();
import * as API_Connect from '../../../api/connect'
import * as API_Common from '../../../api/common'
import * as API_Member from '../../../api/members'
import * as API_Passport from '../../../api/passport'

Page({
  data: {
    uuid: '',
    captcha_url: '',
    // 默认不显示
    showWxAuth: true,
    login_type:'account',
    accountForm:{
      username: '',
      password: '',
      captcha: '',
    },
    quickForm:{
      mobile:'',
      captcha:'',
      sms_code:''
    },
    initTip: '发送验证码',
    endTip: '重新获取',
    sufTip: '秒后重新获取',
    count_time: 60,
    disabled: false,
    message: '',
    interval: null
  },
  onLoad(options) {
    // 如果未授权 进行授权
    if (!wx.getStorageSync('wxauth')) {
      this.setData({ showWxAuth: false })
    }
    const uuid = wx.getStorageSync('uuid')
    this.setData({uuid: uuid})
    this.handleChangeCaptchalUrl()
  },
  onShow() {
    // this.setData({username: '',password: '',code: ''})
    if (wx.getStorageSync('refresh_token')) { wx.navigateBack()}  
  },
  handleTabs(e){
    let index = parseInt(e.currentTarget.dataset.index)
    if(index === 0){
      this.setData({ login_type: 'account'})
    }else{
      this.setData({ login_type: 'quick' })
    }
  },
  //检测授权登录
  wxLoginAuth() {
    var that = this
    wx.getSetting({
      success(res) {
        if (res.authSetting['scope.userInfo']) {
          wx.setStorageSync('wxauth', true)
          //自动登录
          app.toAutoLogin()
          setTimeout(()=>{
            if (wx.getStorageSync('refresh_token')) {
              wx.navigateBack()
            } else {
              that.setData({ showWxAuth:true})
            }
          },2000)
        }
      }
    })
  },
  //图片验证码
  handleChangeCaptchalUrl() {
    this.setData({
      captcha_url: API_Common.getValidateCodeUrl(this.data.uuid, 'LOGIN'),
      'accountForm.captcha':'',
      'quickForm.captcha':''
    })
  },
  //发送短信验证码
  sendValidMobileSms(){
    return new Promise((resolve, reject) => {
      const { mobile, captcha } = this.data.quickForm
      if (!RegExp.mobile.test(mobile)) {
        wx.showToast({ title: '手机号码格式有误！', icon: 'none' })
        return false
      }
      if (!captcha) {
        wx.showToast({ title: '请输入图片验证码！', icon: 'none' })
        return false
      }
      API_Connect.sendMobileLoginSms(mobile, captcha,this.data.uuid).then(() => {
        wx.showToast({ title: '验证码发送成功' })
        this.startCountDown()
        resolve()
      }).catch(reject)
    })
  },
  startCountDown() {
    this.setData({ disabled: true })
    this.data.interval = setInterval(() => {
      if (this.data.count_time > 1) {
        this.data.count_time--
        this.data.message = this.data.count_time + this.data.sufTip
        this.setData({
          count_time: this.data.count_time,
          message: this.data.message
        })
      } else {
        clearInterval(this.data.interval)
        this.setData({
          message: '重新发送',
          count_time: 60,
          disabled: false
        })
      }
    }, 1000)
  },
  //登录
  accountLogin() {
    const login_type = this.data.login_type
    const form = login_type === 'quick' ? this.data.quickForm : this.data.accountForm
    if(login_type === 'quick'){
      if (!form.mobile || !RegExp.mobile.test(form.mobile) || !form.sms_code){
        wx.showToast({title: '表单填写有误，请检查！',icon:'none'})
        return false
      }
    } else {
      if (!form.username || !form.password || !form.captcha) {
        wx.showToast({ title: '表单填写有误，请检查！', icon: 'none' })
        return false
      }
    }
    const params = JSON.parse(JSON.stringify(form))
    if(login_type === 'quick'){
      API_Connect.loginByMobileConnect(this.data.uuid, params).then(loginCallback).catch(this.handleChangeCaptchalUrl)
    }else{
      API_Connect.loginBindConnectByAccount(this.data.uuid, params).then(loginCallback).catch(this.handleChangeCaptchalUrl)
    }
    async function loginCallback(response) {
     console.log(response)
     if(response.result === 'bind_success'){
        const { access_token, refresh_token, uid } = response
        wx.setStorageSync('access_token', access_token)
        wx.setStorageSync('refresh_token', refresh_token)
        wx.setStorageSync('uid', uid)
        // 获取用户信息
        const user = await API_Member.getUserInfo()
        wx.setStorageSync('user', user)
        // 获取购物车信息
        const cart_list = await API_Trade.getCarts()
        wx.setStorageSync('shoplist', cart_list)
        wx.navigateBack({ delta: 1 })
     }else{
       wx.showToast({
         title: '当前用户已绑定其他账号，请先解绑',
         icon:"none"
       })
     }
    }
  },
  bindUsernameInput(e) { this.setData({ 'accountForm.username': e.detail.value }) },
  bindPasswordInput(e) { this.setData({ 'accountForm.password': e.detail.value }) },
  bindCodeInput(e) { this.setData({ 'accountForm.captcha': e.detail.value }) },
  syncMobile(e) { this.setData({ "quickForm.mobile": e.detail.value })},
  syncMobilImgCode(e) { this.setData({ "quickForm.captcha": e.detail.value })},
  syncMobilSmsCode(e) { this.setData({ "quickForm.sms_code": e.detail.value })},
})