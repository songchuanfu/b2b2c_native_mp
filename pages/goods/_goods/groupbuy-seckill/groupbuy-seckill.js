import * as API_Promotions from '../../../../api/promotions'
import { Foundation } from '../../../../ui-utils/index'
const beh = require('../../../../utils/behavior.js')

Component({
  properties: {
    promotions:{
      type:Object,
      value:{}
    },
    groupbuy:{
      type:Object,
      value:{}
    },
    seckill: {
      type: Object,
      value: {}
    }
  },
  data: {
    showPromotion: true
  },
  behaviors: [beh],
  lifetimes: {
    attached() {

    }
  },
  computed:{
    promotion(){
      const { promotions } = this.data
      if (!promotions || !promotions.length) return null
      let prom = promotions.filter(item => item.groupbuy_goods_vo)
      if (prom && prom[0]) {
        prom[0].prom_type = 'gb'
      } else {
        // 否则再试试有没有限时抢购活动
        prom = promotions.filter(item => item.seckill_goods_vo)
        if (prom && prom[0] && prom[0].seckill_goods_vo.distance_start_time < 0) {
          return false
        }
      }
      // 如果都没有，返回false
      if (!prom || !prom[0]) return false
      return prom[0]
    }
  },
  methods: {
    handleCountEnd() {
      this.setData({showPromotion : false})
      wx.showToast({title: '活动已结束，商品已恢复原价。',icon:"none"})
    }
  }
})