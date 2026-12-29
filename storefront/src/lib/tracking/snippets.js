// Vendor loader snippets. Each one queues calls until its script arrives.
/* eslint-disable */

export function loadGoogleAnalytics(id) {
  window.dataLayer = window.dataLayer || []
  window.gtag = function () {
    window.dataLayer.push(arguments)
  }
  window.gtag("js", new Date())
  window.gtag("config", id)
  var s = document.createElement("script")
  s.async = true
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + id
  document.head.appendChild(s)
}

export function loadMetaPixel(id) {
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments)
    }
    if (!f._fbq) f._fbq = n
    n.push = n
    n.loaded = !0
    n.version = "2.0"
    n.queue = []
    t = b.createElement(e)
    t.async = !0
    t.src = v
    s = b.getElementsByTagName(e)[0]
    s.parentNode.insertBefore(t, s)
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js")
  // No automatic scraping of button text or page metadata.
  window.fbq("set", "autoConfig", false, id)
  window.fbq("init", id)
  window.fbq("track", "PageView")
}

export function loadTikTokPixel(id) {
  !(function (w, d, t) {
    w.TiktokAnalyticsObject = t
    var ttq = (w[t] = w[t] || [])
    ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"]
    ttq.setAndDefer = function (t, e) {
      t[e] = function () {
        t.push([e].concat(Array.prototype.slice.call(arguments, 0)))
      }
    }
    for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i])
    ttq.instance = function (t) {
      for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n])
      return e
    }
    ttq.load = function (e, n) {
      var r = "https://analytics.tiktok.com/i18n/pixel/events.js"
      ttq._i = ttq._i || {}
      ttq._i[e] = []
      ttq._i[e]._u = r
      ttq._t = ttq._t || {}
      ttq._t[e] = +new Date()
      ttq._o = ttq._o || {}
      ttq._o[e] = n || {}
      var s = d.createElement("script")
      s.type = "text/javascript"
      s.async = !0
      s.src = r + "?sdkid=" + e + "&lib=" + t
      var a = d.getElementsByTagName("script")[0]
      a.parentNode.insertBefore(s, a)
    }
    ttq.load(id)
    ttq.page()
  })(window, document, "ttq")
}
