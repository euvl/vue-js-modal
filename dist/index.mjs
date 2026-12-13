const m = (t, e, i) => i < t ? t : i > e ? e : i, G = ["INPUT", "TEXTAREA", "SELECT"], j = /* @__PURE__ */ ((t = 0) => () => (t++).toString())(), q = () => {
  const t = document.createElement("div");
  return document.body.appendChild(t), t;
}, K = () => {
  typeof document != "undefined" && document.activeElement && document.activeElement.tagName !== "BODY" && document.activeElement.blur && document.activeElement.blur();
}, k = () => {
  const { innerWidth: t } = window, { clientWidth: e } = document.documentElement;
  return t && e ? Math.min(t, e) : e || t;
}, U = (t) => t.split(";").map((i) => i.trim()).filter(Boolean).reduce((i, n) => {
  const s = n.indexOf(":");
  if (s === -1)
    return i;
  const o = n.slice(0, s).trim(), r = n.slice(s + 1).trim();
  return {
    ...i,
    [o]: r
  };
}, {}), V = (t) => t && G.indexOf(t.nodeName) !== -1, b = (t) => t.touches && t.touches.length > 0 ? t.touches[0] : t;
function g(t, e, i, n, s, o, r, l) {
  var a = typeof t == "function" ? t.options : t;
  return e && (a.render = e, a.staticRenderFns = i, a._compiled = !0), {
    exports: t,
    options: a
  };
}
const J = {
  name: "VueJsModalResizer",
  props: {
    minHeight: {
      type: Number,
      default: 0
    },
    minWidth: {
      type: Number,
      default: 0
    },
    maxWidth: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    maxHeight: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    viewportWidth: {
      type: Number,
      required: !0
    },
    viewportHeight: {
      type: Number,
      required: !0
    },
    resizeIndicator: {
      type: Boolean,
      default: !0
    },
    resizeEdges: {
      type: Array,
      required: !0
    }
  },
  data() {
    return {
      clicked: !1,
      targetClass: "",
      size: {},
      initialX: 0,
      initialY: 0
    };
  },
  mounted() {
    this.$el.addEventListener("mousedown", this.start, !1), this.$el.addEventListener("touchstart", this.start, !1);
  },
  beforeDestroy() {
    this.removeWindowListeners();
  },
  computed: {
    className() {
      const { clicked: t } = this;
      return ["vue-modal-bottomRight", { clicked: t }];
    },
    getID() {
      return this.resizeIndicator ? "vue-modal-triangle" : "";
    }
  },
  methods: {
    start(t) {
      const { clientX: e, clientY: i } = b(t);
      this.targetClass = t.target.classList[0] || "", this.clicked = !0, this.initialX = e, this.initialY = i, window.addEventListener("mousemove", this.mousemove, !1), window.addEventListener("mouseup", this.stop, !1), window.addEventListener("touchmove", this.mousemove, !1), window.addEventListener("touchend", this.stop, !1), t.stopPropagation(), t.preventDefault();
    },
    removeWindowListeners() {
      window.removeEventListener("mousemove", this.mousemove, !1), window.removeEventListener("mouseup", this.stop, !1), window.removeEventListener("touchmove", this.mousemove, !1), window.removeEventListener("touchend", this.stop, !1);
    },
    stop() {
      this.clicked = !1, this.targetClass = "", this.initialX = 0, this.initialY = 0, this.removeWindowListeners(), this.$emit("resize-stop", {
        element: this.$el.parentElement,
        size: this.size
      });
    },
    mousemove(t) {
      this.resize(t);
    },
    resize(t) {
      var e = this.$el.parentElement;
      if (!e) return;
      var i = b(t), n = i.clientX, s = i.clientY, o = parseInt(e.style.width.replace("px", "")), r = parseInt(e.style.height.replace("px", ""));
      if (i.clientX > this.viewportWidth || i.clientX < 0 || i.clientY > this.viewportHeight || i.clientY < 0) return;
      switch (this.targetClass) {
        case "vue-modal-right":
          n = n - e.offsetLeft, s = r;
          break;
        case "vue-modal-left":
          s = r, n = o + (this.initialX - i.clientX);
          break;
        case "vue-modal-top":
          n = o, s = r + (this.initialY - i.clientY);
          break;
        case "vue-modal-bottom":
          n = o, s = s - e.offsetTop;
          break;
        case "vue-modal-bottomRight":
          n = n - e.offsetLeft, s = s - e.offsetTop;
          break;
        case "vue-modal-topRight":
          n = n - e.offsetLeft, s = r + (this.initialY - i.clientY);
          break;
        case "vue-modal-bottomLeft":
          n = o + (this.initialX - i.clientX), s = s - e.offsetTop;
          break;
        case "vue-modal-topLeft":
          n = o + (this.initialX - i.clientX), s = r + (this.initialY - i.clientY);
          break;
        default:
          console.error("Incorrrect/no resize direction.");
      }
      const l = Math.min(k(), this.maxWidth), a = Math.min(window.innerHeight, this.maxHeight);
      n = m(this.minWidth, l, n), s = m(this.minHeight, a, s), this.initialX = i.clientX, this.initialY = i.clientY, this.size = { width: n, height: s };
      const h = {
        width: n - o,
        height: s - r
      };
      e.style.width = n + "px", e.style.height = s + "px", this.$emit("resize", {
        element: e,
        size: this.size,
        direction: this.targetClass,
        dimGrowth: h
      });
    }
  }
};
var Q = function() {
  var e = this, i = e._self._c;
  return i("div", [this.resizeEdges.includes("t") ? i("div", { staticClass: "vue-modal-top" }) : e._e(), this.resizeEdges.includes("b") ? i("div", { staticClass: "vue-modal-bottom" }) : e._e(), this.resizeEdges.includes("l") ? i("div", { staticClass: "vue-modal-left" }) : e._e(), this.resizeEdges.includes("r") ? i("div", { staticClass: "vue-modal-right" }) : e._e(), this.resizeEdges.includes("tr") ? i("div", { staticClass: "vue-modal-topRight" }) : e._e(), this.resizeEdges.includes("tl") ? i("div", { staticClass: "vue-modal-topLeft" }) : e._e(), this.resizeEdges.includes("br") ? i("div", { class: e.className, attrs: { id: e.getID } }) : e._e(), this.resizeEdges.includes("bl") ? i("div", { staticClass: "vue-modal-bottomLeft" }) : e._e()]);
}, Z = [], ee = /* @__PURE__ */ g(
  J,
  Q,
  Z
);
const te = ee.exports, L = "[-+]?[0-9]*\\.?[0-9]+", ie = [
  {
    name: "px",
    regexp: new RegExp(`^${L}px$`)
  },
  {
    name: "%",
    regexp: new RegExp(`^${L}%$`)
  },
  /**
   * Fallback option
   * If no suffix specified, assigning "px"
   */
  {
    name: "px",
    regexp: new RegExp(`^${L}$`)
  }
], ne = (t) => {
  if (t === "auto")
    return {
      type: t,
      value: 0
    };
  const e = ie.find((i) => i.regexp.test(t));
  return e ? {
    type: e.name,
    value: parseFloat(t)
  } : {
    type: "",
    value: t
  };
}, x = (t) => {
  switch (typeof t) {
    case "number":
      return { type: "px", value: t };
    case "string":
      return ne(t);
    default:
      return { type: "", value: t };
  }
}, S = (t) => {
  if (typeof t == "string") {
    let e = x(t);
    return (e.type === "%" || e.type === "px") && e.value >= 0;
  }
  return t >= 0;
};
var H = (function() {
  if (typeof Map != "undefined")
    return Map;
  function t(e, i) {
    var n = -1;
    return e.some(function(s, o) {
      return s[0] === i ? (n = o, !0) : !1;
    }), n;
  }
  return (
    /** @class */
    (function() {
      function e() {
        this.__entries__ = [];
      }
      return Object.defineProperty(e.prototype, "size", {
        /**
         * @returns {boolean}
         */
        get: function() {
          return this.__entries__.length;
        },
        enumerable: !0,
        configurable: !0
      }), e.prototype.get = function(i) {
        var n = t(this.__entries__, i), s = this.__entries__[n];
        return s && s[1];
      }, e.prototype.set = function(i, n) {
        var s = t(this.__entries__, i);
        ~s ? this.__entries__[s][1] = n : this.__entries__.push([i, n]);
      }, e.prototype.delete = function(i) {
        var n = this.__entries__, s = t(n, i);
        ~s && n.splice(s, 1);
      }, e.prototype.has = function(i) {
        return !!~t(this.__entries__, i);
      }, e.prototype.clear = function() {
        this.__entries__.splice(0);
      }, e.prototype.forEach = function(i, n) {
        n === void 0 && (n = null);
        for (var s = 0, o = this.__entries__; s < o.length; s++) {
          var r = o[s];
          i.call(n, r[1], r[0]);
        }
      }, e;
    })()
  );
})(), O = typeof window != "undefined" && typeof document != "undefined" && window.document === document, y = (function() {
  return typeof global != "undefined" && global.Math === Math ? global : typeof self != "undefined" && self.Math === Math ? self : typeof window != "undefined" && window.Math === Math ? window : Function("return this")();
})(), se = (function() {
  return typeof requestAnimationFrame == "function" ? requestAnimationFrame.bind(y) : function(t) {
    return setTimeout(function() {
      return t(Date.now());
    }, 1e3 / 60);
  };
})(), oe = 2;
function re(t, e) {
  var i = !1, n = !1, s = 0;
  function o() {
    i && (i = !1, t()), n && l();
  }
  function r() {
    se(o);
  }
  function l() {
    var a = Date.now();
    if (i) {
      if (a - s < oe)
        return;
      n = !0;
    } else
      i = !0, n = !1, setTimeout(r, e);
    s = a;
  }
  return l;
}
var ae = 20, le = ["top", "right", "bottom", "left", "width", "height", "size", "weight"], de = typeof MutationObserver != "undefined", he = (
  /** @class */
  (function() {
    function t() {
      this.connected_ = !1, this.mutationEventsAdded_ = !1, this.mutationsObserver_ = null, this.observers_ = [], this.onTransitionEnd_ = this.onTransitionEnd_.bind(this), this.refresh = re(this.refresh.bind(this), ae);
    }
    return t.prototype.addObserver = function(e) {
      ~this.observers_.indexOf(e) || this.observers_.push(e), this.connected_ || this.connect_();
    }, t.prototype.removeObserver = function(e) {
      var i = this.observers_, n = i.indexOf(e);
      ~n && i.splice(n, 1), !i.length && this.connected_ && this.disconnect_();
    }, t.prototype.refresh = function() {
      var e = this.updateObservers_();
      e && this.refresh();
    }, t.prototype.updateObservers_ = function() {
      var e = this.observers_.filter(function(i) {
        return i.gatherActive(), i.hasActive();
      });
      return e.forEach(function(i) {
        return i.broadcastActive();
      }), e.length > 0;
    }, t.prototype.connect_ = function() {
      !O || this.connected_ || (document.addEventListener("transitionend", this.onTransitionEnd_), window.addEventListener("resize", this.refresh), de ? (this.mutationsObserver_ = new MutationObserver(this.refresh), this.mutationsObserver_.observe(document, {
        attributes: !0,
        childList: !0,
        characterData: !0,
        subtree: !0
      })) : (document.addEventListener("DOMSubtreeModified", this.refresh), this.mutationEventsAdded_ = !0), this.connected_ = !0);
    }, t.prototype.disconnect_ = function() {
      !O || !this.connected_ || (document.removeEventListener("transitionend", this.onTransitionEnd_), window.removeEventListener("resize", this.refresh), this.mutationsObserver_ && this.mutationsObserver_.disconnect(), this.mutationEventsAdded_ && document.removeEventListener("DOMSubtreeModified", this.refresh), this.mutationsObserver_ = null, this.mutationEventsAdded_ = !1, this.connected_ = !1);
    }, t.prototype.onTransitionEnd_ = function(e) {
      var i = e.propertyName, n = i === void 0 ? "" : i, s = le.some(function(o) {
        return !!~n.indexOf(o);
      });
      s && this.refresh();
    }, t.getInstance = function() {
      return this.instance_ || (this.instance_ = new t()), this.instance_;
    }, t.instance_ = null, t;
  })()
), N = (function(t, e) {
  for (var i = 0, n = Object.keys(e); i < n.length; i++) {
    var s = n[i];
    Object.defineProperty(t, s, {
      value: e[s],
      enumerable: !1,
      writable: !1,
      configurable: !0
    });
  }
  return t;
}), p = (function(t) {
  var e = t && t.ownerDocument && t.ownerDocument.defaultView;
  return e || y;
}), W = w(0, 0, 0, 0);
function _(t) {
  return parseFloat(t) || 0;
}
function $(t) {
  for (var e = [], i = 1; i < arguments.length; i++)
    e[i - 1] = arguments[i];
  return e.reduce(function(n, s) {
    var o = t["border-" + s + "-width"];
    return n + _(o);
  }, 0);
}
function ce(t) {
  for (var e = ["top", "right", "bottom", "left"], i = {}, n = 0, s = e; n < s.length; n++) {
    var o = s[n], r = t["padding-" + o];
    i[o] = _(r);
  }
  return i;
}
function ue(t) {
  var e = t.getBBox();
  return w(0, 0, e.width, e.height);
}
function fe(t) {
  var e = t.clientWidth, i = t.clientHeight;
  if (!e && !i)
    return W;
  var n = p(t).getComputedStyle(t), s = ce(n), o = s.left + s.right, r = s.top + s.bottom, l = _(n.width), a = _(n.height);
  if (n.boxSizing === "border-box" && (Math.round(l + o) !== e && (l -= $(n, "left", "right") + o), Math.round(a + r) !== i && (a -= $(n, "top", "bottom") + r)), !pe(t)) {
    var h = Math.round(l + o) - e, u = Math.round(a + r) - i;
    Math.abs(h) !== 1 && (l -= h), Math.abs(u) !== 1 && (a -= u);
  }
  return w(s.left, s.top, l, a);
}
var me = /* @__PURE__ */ (function() {
  return typeof SVGGraphicsElement != "undefined" ? function(t) {
    return t instanceof p(t).SVGGraphicsElement;
  } : function(t) {
    return t instanceof p(t).SVGElement && typeof t.getBBox == "function";
  };
})();
function pe(t) {
  return t === p(t).document.documentElement;
}
function ve(t) {
  return O ? me(t) ? ue(t) : fe(t) : W;
}
function ge(t) {
  var e = t.x, i = t.y, n = t.width, s = t.height, o = typeof DOMRectReadOnly != "undefined" ? DOMRectReadOnly : Object, r = Object.create(o.prototype);
  return N(r, {
    x: e,
    y: i,
    width: n,
    height: s,
    top: i,
    right: e + n,
    bottom: s + i,
    left: e
  }), r;
}
function w(t, e, i, n) {
  return { x: t, y: e, width: i, height: n };
}
var be = (
  /** @class */
  (function() {
    function t(e) {
      this.broadcastWidth = 0, this.broadcastHeight = 0, this.contentRect_ = w(0, 0, 0, 0), this.target = e;
    }
    return t.prototype.isActive = function() {
      var e = ve(this.target);
      return this.contentRect_ = e, e.width !== this.broadcastWidth || e.height !== this.broadcastHeight;
    }, t.prototype.broadcastRect = function() {
      var e = this.contentRect_;
      return this.broadcastWidth = e.width, this.broadcastHeight = e.height, e;
    }, t;
  })()
), ye = (
  /** @class */
  /* @__PURE__ */ (function() {
    function t(e, i) {
      var n = ge(i);
      N(this, { target: e, contentRect: n });
    }
    return t;
  })()
), _e = (
  /** @class */
  (function() {
    function t(e, i, n) {
      if (this.activeObservations_ = [], this.observations_ = new H(), typeof e != "function")
        throw new TypeError("The callback provided as parameter 1 is not a function.");
      this.callback_ = e, this.controller_ = i, this.callbackCtx_ = n;
    }
    return t.prototype.observe = function(e) {
      if (!arguments.length)
        throw new TypeError("1 argument required, but only 0 present.");
      if (!(typeof Element == "undefined" || !(Element instanceof Object))) {
        if (!(e instanceof p(e).Element))
          throw new TypeError('parameter 1 is not of type "Element".');
        var i = this.observations_;
        i.has(e) || (i.set(e, new be(e)), this.controller_.addObserver(this), this.controller_.refresh());
      }
    }, t.prototype.unobserve = function(e) {
      if (!arguments.length)
        throw new TypeError("1 argument required, but only 0 present.");
      if (!(typeof Element == "undefined" || !(Element instanceof Object))) {
        if (!(e instanceof p(e).Element))
          throw new TypeError('parameter 1 is not of type "Element".');
        var i = this.observations_;
        i.has(e) && (i.delete(e), i.size || this.controller_.removeObserver(this));
      }
    }, t.prototype.disconnect = function() {
      this.clearActive(), this.observations_.clear(), this.controller_.removeObserver(this);
    }, t.prototype.gatherActive = function() {
      var e = this;
      this.clearActive(), this.observations_.forEach(function(i) {
        i.isActive() && e.activeObservations_.push(i);
      });
    }, t.prototype.broadcastActive = function() {
      if (this.hasActive()) {
        var e = this.callbackCtx_, i = this.activeObservations_.map(function(n) {
          return new ye(n.target, n.broadcastRect());
        });
        this.callback_.call(e, i, e), this.clearActive();
      }
    }, t.prototype.clearActive = function() {
      this.activeObservations_.splice(0);
    }, t.prototype.hasActive = function() {
      return this.activeObservations_.length > 0;
    }, t;
  })()
), I = typeof WeakMap != "undefined" ? /* @__PURE__ */ new WeakMap() : new H(), F = (
  /** @class */
  /* @__PURE__ */ (function() {
    function t(e) {
      if (!(this instanceof t))
        throw new TypeError("Cannot call a class as a function.");
      if (!arguments.length)
        throw new TypeError("1 argument required, but only 0 present.");
      var i = he.getInstance(), n = new _e(e, i, this);
      I.set(this, n);
    }
    return t;
  })()
);
[
  "observe",
  "unobserve",
  "disconnect"
].forEach(function(t) {
  F.prototype[t] = function() {
    var e;
    return (e = I.get(this))[t].apply(e, arguments);
  };
});
var we = (function() {
  return typeof y.ResizeObserver != "undefined" ? y.ResizeObserver : F;
})();
const Ee = typeof window != "undefined" && window.ResizeObserver ? ResizeObserver : we, Te = 'button:not([disabled]), select:not([disabled]), a[href]:not([disabled]), area[href]:not([disabled]), [contentEditable=""]:not([disabled]), [contentEditable="true"]:not([disabled]), [contentEditable="TRUE"]:not([disabled]), textarea:not([disabled]), iframe:not([disabled]), input:not([disabled]), summary:not([disabled]), [tabindex]:not([tabindex="-1"])', Le = (t) => t.key === "Tab" || t.keyCode === 9, xe = (t, e) => [...t.querySelectorAll(e) || []], Oe = (t) => xe(t, Te), C = (t) => t == document.activeElement, Me = () => !document.activeElement;
class Re {
  constructor() {
    this.root = null, this.onKeyDown = this.onKeyDown.bind(this), this.enable = this.enable.bind(this), this.disable = this.disable.bind(this), this.firstElement = this.firstElement.bind(this), this.lastElement = this.lastElement.bind(this);
  }
  /**
   * Queried on every access so content rendered after enable() (async
   * data, v-if) is part of the cycle.
   */
  get elements() {
    return this.root ? Oe(this.root) : [];
  }
  lastElement() {
    const { elements: e } = this;
    return e[e.length - 1] || null;
  }
  firstElement() {
    return this.elements[0] || null;
  }
  onKeyDown(e) {
    if (!Le(e))
      return;
    const i = this.firstElement(), n = this.lastElement();
    if (!i) {
      e.preventDefault();
      return;
    }
    if (e.shiftKey && C(i)) {
      n.focus(), e.preventDefault();
      return;
    }
    if (Me() || !e.shiftKey && C(n)) {
      i.focus(), e.preventDefault();
      return;
    }
  }
  enabled() {
    return !!this.root;
  }
  enable(e) {
    if (!e)
      return;
    this.root = e;
    const i = this.firstElement();
    i && i.focus(), this.root.addEventListener("keydown", this.onKeyDown);
  }
  disable() {
    this.root && (this.root.removeEventListener("keydown", this.onKeyDown), this.root = null);
  }
}
const P = "vm--block-scroll", v = [], M = /* @__PURE__ */ new Set(), ze = (t) => {
  R(t), v.push(t);
}, R = (t) => {
  const e = v.indexOf(t);
  e !== -1 && v.splice(e, 1);
}, Se = (t) => v[v.length - 1] === t, $e = (t) => {
  M.add(t), document.body.classList.add(P);
}, D = (t) => {
  M.delete(t), M.size === 0 && document.body.classList.remove(P);
}, A = "vm-transition--default", f = {
  Enter: "enter",
  Entering: "entering",
  Leave: "leave",
  Leaving: "leavng"
}, Ce = {
  name: "VueJsModal",
  props: {
    name: {
      required: !0,
      type: String
    },
    resizable: {
      type: Boolean,
      default: !1
    },
    resizeEdges: {
      default: () => ["r", "br", "b", "bl", "l", "tl", "t", "tr"],
      validator: (t) => ["r", "br", "b", "bl", "l", "tl", "t", "tr"].filter(
        (e) => t.indexOf(e) !== -1
      ).length === t.length,
      type: Array
    },
    centerResize: {
      type: Boolean,
      default: !0
    },
    resizeIndicator: {
      type: Boolean,
      default: !0
    },
    adaptive: {
      type: Boolean,
      default: !1
    },
    draggable: {
      type: [Boolean, String],
      default: !1
    },
    scrollable: {
      type: Boolean,
      default: !1
    },
    focusTrap: {
      type: Boolean,
      default: !1
    },
    reset: {
      type: Boolean,
      default: !1
    },
    overlayTransition: {
      type: String,
      default: "vm-transition--overlay"
    },
    transition: {
      type: String,
      default: "vm-transition--modal"
    },
    clickToClose: {
      type: Boolean,
      default: !0
    },
    classes: {
      type: [String, Array],
      default: () => []
    },
    styles: {
      type: [String, Array, Object]
    },
    minWidth: {
      type: Number,
      default: 0,
      validator(t) {
        return t >= 0;
      }
    },
    minHeight: {
      type: Number,
      default: 0,
      validator(t) {
        return t >= 0;
      }
    },
    maxWidth: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    maxHeight: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    width: {
      type: [Number, String],
      default: 600,
      validator(t) {
        return t === "auto" || S(t);
      }
    },
    height: {
      type: [Number, String],
      default: 300,
      validator(t) {
        return t === "auto" || S(t);
      }
    },
    shiftX: {
      type: Number,
      default: 0.5,
      validator(t) {
        return t >= 0 && t <= 1;
      }
    },
    shiftY: {
      type: Number,
      default: 0.5,
      validator(t) {
        return t >= 0 && t <= 1;
      }
    }
  },
  components: {
    Resizer: te
  },
  data() {
    return {
      /* Whether the container is rendered (true until leave transitions end) */
      visible: !1,
      /* Requested state: flips as soon as an open/close is accepted */
      isOpen: !1,
      visibility: {
        modal: !1,
        overlay: !1
      },
      overlayTransitionState: null,
      modalTransitionState: null,
      shiftLeft: 0,
      shiftTop: 0,
      modal: {
        width: 0,
        widthType: "px",
        height: 0,
        heightType: "px",
        renderedHeight: 0
      },
      viewportHeight: 0,
      viewportWidth: 0
    };
  },
  created() {
    this.setInitialSize();
  },
  /**
   * Sets global listeners
   */
  beforeMount() {
    this.$modal.subscription.$on("toggle", this.onToggle), this.$modal.subscription.$on("hide-all", this.onHideAll), window.addEventListener("resize", this.onWindowResize), window.addEventListener("orientationchange", this.onWindowResize), this.onWindowResize(), this.scrollable && !this.isAutoHeight && console.warn(
      `Modal "${this.name}" has scrollable flag set to true but height is not "auto" (${this.height})`
    ), window.addEventListener("keyup", this.onEscapeKeyUp);
  },
  mounted() {
    this.resizeObserver = new Ee((t) => {
      if (t.length > 0) {
        const [e] = t;
        this.modal.renderedHeight = e.contentRect.height;
      }
    }), this.$focusTrap = new Re();
  },
  /**
   * Removes global listeners
   */
  beforeDestroy() {
    this.$modal.subscription.$off("toggle", this.onToggle), this.$modal.subscription.$off("hide-all", this.onHideAll), window.removeEventListener("resize", this.onWindowResize), window.removeEventListener("orientationchange", this.onWindowResize), window.removeEventListener("keyup", this.onEscapeKeyUp), R(this), D(this), this.removeDraggableListeners && this.removeDraggableListeners(), this.resizeObserver && this.resizeObserver.disconnect();
  },
  computed: {
    /**
     *  Because modal state is based on transitions - we need to make sure
     * that there is always a transition for overlay/modal
     **/
    guaranteedOverlayTransition() {
      return this.overlayTransition || A;
    },
    guaranteedModalTransition() {
      return this.transition || A;
    },
    /**
     * Returns true if height is set to "auto"
     */
    isAutoHeight() {
      return this.modal.heightType === "auto";
    },
    /**
     * Calculates and returns modal position based on the
     * pivots, window size and modal size
     */
    position() {
      const {
        viewportHeight: t,
        viewportWidth: e,
        shiftLeft: i,
        shiftTop: n,
        shiftX: s,
        shiftY: o,
        trueModalWidth: r,
        trueModalHeight: l
      } = this, a = Math.max(e - r, 0), h = Math.max(t - l, 0), u = i + s * a, d = n + o * h;
      return {
        left: parseInt(m(0, a, u)),
        top: !l && this.isAutoHeight ? void 0 : parseInt(m(0, h, d))
      };
    },
    /**
     * Returns pixel width (if set with %) and makes sure that modal size
     * fits the window
     */
    trueModalWidth() {
      const { viewportWidth: t, modal: e, adaptive: i, minWidth: n, maxWidth: s } = this, o = e.widthType === "%" ? t / 100 * e.width : e.width;
      if (i) {
        const r = Math.max(n, Math.min(t, s));
        return m(n, r, o);
      }
      return o;
    },
    /**
     * Returns pixel height (if set with %) and makes sure that modal size
     * fits the window.
     *
     * Returns modal.renderedHeight if height set as "auto"
     */
    trueModalHeight() {
      const {
        viewportHeight: t,
        modal: e,
        isAutoHeight: i,
        adaptive: n,
        minHeight: s,
        maxHeight: o
      } = this, r = e.heightType === "%" ? t / 100 * e.height : e.height;
      if (i)
        return this.modal.renderedHeight;
      if (n) {
        const l = Math.max(s, Math.min(t, o));
        return m(s, l, r);
      }
      return r;
    },
    /**
     * Returns the height of the modal when in 'auto' mode, making sure the
     * modal fits the viewport if 'adaptive' is also true
     */
    autoHeight() {
      return this.adaptive && this.modal.renderedHeight >= this.viewportHeight ? Math.max(this.minHeight, this.viewportHeight) + "px" : "auto";
    },
    containerClass() {
      return [
        "vm--container",
        this.scrollable && this.isAutoHeight && "scrollable"
      ];
    },
    /**
     * Returns class list for modal itself
     */
    modalClass() {
      return ["vm--modal", this.classes];
    },
    stylesProp() {
      return typeof this.styles == "string" ? U(this.styles) : this.styles;
    },
    /**
     * CSS styles for position and size of the modal
     */
    modalStyle() {
      return [
        this.stylesProp,
        {
          top: this.position.top === void 0 ? void 0 : this.position.top + "px",
          left: this.position.left + "px",
          width: this.trueModalWidth + "px",
          height: this.isAutoHeight ? this.autoHeight : this.trueModalHeight + "px"
        }
      ];
    },
    isComponentReadyToBeDestroyed() {
      return !this.isOpen && this.overlayTransitionState === f.Leave && this.modalTransitionState === f.Leave;
    }
  },
  watch: {
    isComponentReadyToBeDestroyed(t) {
      t && (this.visible = !1);
    }
  },
  methods: {
    startTransitionEnter() {
      this.visibility.overlay = !0, this.visibility.modal = !0;
    },
    startTransitionLeave() {
      this.visibility.overlay = !1, this.visibility.modal = !1;
    },
    beforeOverlayTransitionEnter() {
      this.overlayTransitionState = f.Entering;
    },
    afterOverlayTransitionEnter() {
      this.overlayTransitionState = f.Enter;
    },
    beforeOverlayTransitionLeave() {
      this.overlayTransitionState = f.Leaving;
    },
    afterOverlayTransitionLeave() {
      this.overlayTransitionState = f.Leave;
    },
    beforeModalTransitionEnter() {
      this.modalTransitionState = f.Entering, this.$nextTick(() => {
        this.resizeObserver.observe(this.$refs.modal);
      });
    },
    afterModalTransitionEnter() {
      this.modalTransitionState = f.Enter, this.draggable && this.addDraggableListeners(), this.focusTrap && this.$focusTrap.enable(this.$refs.modal);
      const t = this.createModalEvent({
        state: "opened"
      });
      this.$emit("opened", t);
    },
    beforeModalTransitionLeave() {
      this.modalTransitionState = f.Leaving, this.resizeObserver.unobserve(this.$refs.modal), this.removeDraggableListeners && this.removeDraggableListeners(), this.$focusTrap.enabled() && (this.$focusTrap.disable(), this.restoreFocus());
    },
    afterModalTransitionLeave() {
      if (this.modalTransitionState = f.Leave, this.isOpen)
        return;
      const t = this.createModalEvent({
        state: "closed"
      });
      this.$emit("closed", t);
    },
    onToggle(t, e, i) {
      if (this.name === t) {
        const n = typeof e == "undefined" ? !this.isOpen : e;
        this.toggle(n, i);
      }
    },
    onHideAll() {
      this.toggle(!1);
    },
    /**
     * Initializes modal's size & position,
     * if "reset" flag is set to true - this function will be called
     * every time "beforeOpen" is triggered
     */
    setInitialSize() {
      const t = x(this.width), e = x(this.height);
      this.modal.width = t.value, this.modal.widthType = t.type, this.modal.height = e.value, this.modal.heightType = e.type;
    },
    /**
     * Only the top-most open modal reacts to Escape, so stacked modals close
     * one at a time. A top-most modal with clickToClose=false swallows it.
     */
    onEscapeKeyUp(t) {
      (t.key === "Escape" || t.which === 27) && this.clickToClose && Se(this) && this.$modal.hide(this.name);
    },
    onWindowResize() {
      this.viewportWidth = k(), this.viewportHeight = window.innerHeight, this.ensureShiftInWindowBounds();
    },
    /**
     * Generates event object
     */
    createModalEvent(t = {}) {
      return {
        name: this.name,
        ref: this.$refs.modal || null,
        ...t
      };
    },
    /**
     * Event handler which is triggered on modal resize
     */
    onModalResize(t) {
      this.modal.widthType = "px", this.modal.width = t.size.width, this.modal.heightType = "px", this.modal.height = t.size.height, this.centerResize || (this.shiftLeft = this.getResizedShiftLeft(t), this.shiftTop = this.getResizedShiftTop(t)), this.$emit(
        "resize",
        this.createModalEvent({
          size: t.size
        })
      );
    },
    /**
     * When centerResize is set to false, the modal has to be shifted so the position of the modal stays fixed.
     * This method shifts the modal in the x direction.
     */
    getResizedShiftLeft(t) {
      let e = this.shiftLeft;
      switch (t.direction) {
        case "vue-modal-topRight":
        case "vue-modal-bottomRight":
        case "vue-modal-right":
          e = e + 0.5 * t.dimGrowth.width;
          break;
        case "vue-modal-bottomLeft":
        case "vue-modal-topLeft":
        case "vue-modal-left":
          e = e - 0.5 * t.dimGrowth.width;
          break;
        case "vue-modal-top":
        case "vue-modal-bottom":
          break;
        default:
          console.error("Could not Find Resize Direction In ShiftLeft");
      }
      return e;
    },
    /**
     * When centerResize is set to false, the modal has to be shifted so the position of the modal stays fixed.
     * This method shifts the modal in the y direction.
     */
    getResizedShiftTop(t) {
      let e = this.shiftTop;
      switch (t.direction) {
        case "vue-modal-bottom":
        case "vue-modal-bottomRight":
        case "vue-modal-bottomLeft":
          e = e + 0.5 * t.dimGrowth.height;
          break;
        case "vue-modal-top":
        case "vue-modal-topRight":
        case "vue-modal-topLeft":
          e = e - 0.5 * t.dimGrowth.height;
          break;
        case "vue-modal-left":
        case "vue-modal-right":
          break;
        default:
          console.error("Could not Find Resize Direction In ShiftTop");
      }
      return e;
    },
    open(t) {
      this.reset && (this.setInitialSize(), this.shiftLeft = 0, this.shiftTop = 0);
      let e = !1;
      const i = () => {
        e = !0;
      }, n = this.createModalEvent({
        cancel: i,
        state: "before-open",
        params: t
      });
      this.$emit("before-open", n), !e && (this.scrollable && $e(this), this.isOpen = !0, ze(this), this.previouslyFocused = document.activeElement, K(), this.visible = !0, this.$nextTick(() => {
        this.startTransitionEnter();
      }));
    },
    close(t) {
      let e = !1;
      const i = () => {
        e = !0;
      }, n = this.createModalEvent({
        cancel: i,
        state: "before-close",
        params: t
      });
      this.$emit("before-close", n), !e && (this.isOpen = !1, D(this), R(this), this.startTransitionLeave());
    },
    restoreFocus() {
      const t = this.previouslyFocused;
      this.previouslyFocused = null, t && t !== document.body && typeof t.focus == "function" && document.body.contains(t) && t.focus();
    },
    toggle(t, e) {
      this.isOpen !== t && (t ? this.open(e) : this.close(e));
    },
    getDraggableElement() {
      return this.draggable === !0 ? this.$refs.modal : typeof this.draggable == "string" ? this.$refs.modal.querySelector(this.draggable) : null;
    },
    /**
     * Event handler that is triggered when background overlay is clicked
     */
    onOverlayClick() {
      this.clickToClose && this.toggle(!1);
    },
    addDraggableListeners() {
      const t = this.getDraggableElement();
      if (this.removeDraggableListeners && this.removeDraggableListeners(), t) {
        let e = 0, i = 0, n = 0, s = 0;
        const o = (h) => {
          let u = h.target;
          if (V(u))
            return;
          let { clientX: d, clientY: c } = b(h);
          a(), document.addEventListener("mousemove", r), document.addEventListener("touchmove", r), document.addEventListener("mouseup", l), document.addEventListener("touchend", l), e = d, i = c, n = this.shiftLeft, s = this.shiftTop;
        }, r = (h) => {
          let { clientX: u, clientY: d } = b(h);
          this.shiftLeft = n + u - e, this.shiftTop = s + d - i, h.preventDefault();
        }, l = (h) => {
          this.ensureShiftInWindowBounds(), a(), h.preventDefault();
        }, a = () => {
          document.removeEventListener("mousemove", r), document.removeEventListener("touchmove", r), document.removeEventListener("mouseup", l), document.removeEventListener("touchend", l);
        };
        t.addEventListener("mousedown", o), t.addEventListener("touchstart", o), this.removeDraggableListeners = () => {
          a(), t.removeEventListener("mousedown", o), t.removeEventListener("touchstart", o), this.removeDraggableListeners = null;
        };
      }
    },
    ensureShiftInWindowBounds() {
      const {
        viewportHeight: t,
        viewportWidth: e,
        shiftLeft: i,
        shiftTop: n,
        shiftX: s,
        shiftY: o,
        trueModalWidth: r,
        trueModalHeight: l
      } = this, a = Math.max(e - r, 0), h = Math.max(t - l, 0), u = i + s * a, d = n + o * h;
      this.shiftLeft -= u - m(0, a, u), this.shiftTop -= d - m(0, h, d);
    }
  }
};
var De = function() {
  var e = this, i = e._self._c;
  return e.visible ? i("div", { class: e.containerClass }, [i("transition", { attrs: { name: e.guaranteedOverlayTransition }, on: { "before-enter": e.beforeOverlayTransitionEnter, "after-enter": e.afterOverlayTransitionEnter, "before-leave": e.beforeOverlayTransitionLeave, "after-leave": e.afterOverlayTransitionLeave } }, [e.visibility.overlay ? i("div", { staticClass: "vm--overlay", attrs: { "data-modal": e.name, "aria-expanded": e.visibility.overlay.toString() }, on: { click: function(n) {
    return n.target !== n.currentTarget ? null : (n.stopPropagation(), e.onOverlayClick.apply(null, arguments));
  } } }, [i("div", { staticClass: "vm--top-right-slot" }, [e._t("top-right")], 2)]) : e._e()]), i("transition", { attrs: { name: e.guaranteedModalTransition }, on: { "before-enter": e.beforeModalTransitionEnter, "after-enter": e.afterModalTransitionEnter, "before-leave": e.beforeModalTransitionLeave, "after-leave": e.afterModalTransitionLeave } }, [e.visibility.modal ? i("div", { ref: "modal", class: e.modalClass, style: e.modalStyle, attrs: { "aria-expanded": e.visibility.modal.toString(), role: "dialog", "aria-modal": "true" } }, [e._t("default"), e.resizable && !e.isAutoHeight ? i("resizer", { attrs: { "min-width": e.minWidth, "min-height": e.minHeight, "max-width": e.maxWidth, "max-height": e.maxHeight, "viewport-height": e.viewportHeight, "viewport-width": e.viewportWidth, "resize-indicator": e.resizeIndicator, "resize-edges": e.resizeEdges }, on: { resize: e.onModalResize } }) : e._e()], 2) : e._e()])], 1) : e._e();
}, Ae = [], ke = /* @__PURE__ */ g(
  Ce,
  De,
  Ae
);
const He = ke.exports, Ne = {
  name: "VueJsDialog",
  props: {
    width: {
      type: [Number, String],
      default: 400
    },
    clickToClose: {
      type: Boolean,
      default: !0
    },
    transition: {
      type: String
    },
    /**
     * Render title, text and button titles as HTML (default, as before).
     * Set to false when they can contain user input.
     */
    html: {
      type: Boolean,
      default: !0
    }
  },
  data() {
    return {
      params: {}
    };
  },
  computed: {
    contentProp() {
      return this.html ? "innerHTML" : "textContent";
    },
    buttons() {
      return this.params.buttons || [];
    },
    /**
     * Returns FLEX style with correct width for arbitrary number of
     * buttons.
     */
    buttonStyle() {
      return {
        flex: `1 1 ${100 / this.buttons.length}%`
      };
    }
  },
  methods: {
    beforeOpened(t) {
      this.params = t.params || {}, this.$emit("before-opened", t);
    },
    beforeClosed(t) {
      this.params = {}, this.$emit("before-closed", t);
    },
    click(t, e, i = "click") {
      const n = this.buttons[t], s = n == null ? void 0 : n.handler;
      typeof s == "function" && s(t, e, { source: i });
    }
  }
};
var We = function() {
  var e = this, i = e._self._c;
  return i(e.$modal.context.componentName, { tag: "component", attrs: { name: "dialog", height: "auto", classes: ["vue-dialog", e.params.class], width: e.width, "shift-y": 0.3, adaptive: !0, "focus-trap": !0, clickToClose: e.clickToClose, transition: e.transition }, on: { "before-open": e.beforeOpened, "before-close": e.beforeClosed, opened: function(n) {
    return e.$emit("opened", n);
  }, closed: function(n) {
    return e.$emit("closed", n);
  } } }, [i("div", { staticClass: "vue-dialog-content" }, [e.params.title ? i("div", { staticClass: "vue-dialog-content-title", domProps: e._d({}, [e.contentProp, e.params.title || ""]) }) : e._e(), e.params.component ? i(e.params.component, e._b({ tag: "component" }, "component", e.params.props, !1)) : i("div", { domProps: e._d({}, [e.contentProp, e.params.text || ""]) })], 1), e.buttons.length ? i("div", { staticClass: "vue-dialog-buttons" }, e._l(e.buttons, function(n, s) {
    return i("button", { key: s, class: n.class || "vue-dialog-button", style: e.buttonStyle, attrs: { type: "button", tabindex: "0" }, domProps: e._d({}, [e.contentProp, n.title]), on: { click: function(o) {
      return o.stopPropagation(), e.click(s, o);
    } } });
  }), 0) : i("div", { staticClass: "vue-dialog-buttons-none" })]);
}, Ie = [], Fe = /* @__PURE__ */ g(
  Ne,
  We,
  Ie
);
const Pe = Fe.exports, Be = "[vue-js-modal] $modal() received an unsupported argument as a first argument.", Xe = (t) => typeof t == "function", Ye = {
  name: "VNode",
  props: {
    node: {
      type: [Object, Function],
      required: !0
    },
    scope: {
      type: Object,
      default: () => ({})
    }
  },
  render() {
    return Xe(this.node) ? this.node(this.scope) : this.node;
  }
}, Ge = null, je = null;
var qe = /* @__PURE__ */ g(
  Ye,
  Ge,
  je
);
const Ke = qe.exports, Ue = "dynamic_modal_", Ve = {
  data() {
    return {
      modals: []
    };
  },
  components: {
    VNode: Ke
  },
  created() {
    this.$root.__modalContainer = this;
  },
  methods: {
    add(t, e = {}, i = {}, n = {}, s = {}) {
      const o = j(), r = n.name || Ue + o;
      this.modals.push({
        id: o,
        modalAttrs: { ...n, name: r },
        modalListeners: s,
        component: t,
        componentAttrs: e,
        componentSlots: i
      }), this.$nextTick(() => {
        this.$modal.show(r);
      });
    },
    remove(t) {
      const e = this.modals.findIndex((i) => i.id === t);
      e !== -1 && this.modals.splice(e, 1);
    }
  }
};
var Je = function() {
  var e = this, i = e._self._c;
  return i("div", { attrs: { id: "modals-container" } }, e._l(e.modals, function(n) {
    return i("modal", e._g(e._b({ key: n.id, on: { closed: function(s) {
      return e.remove(n.id);
    } } }, "modal", n.modalAttrs, !1), n.modalListeners), [i(n.component, e._g(e._b({ tag: "component", on: { close: function(s) {
      return e.$modal.hide(n.modalAttrs.name, s);
    } }, scopedSlots: e._u([e._l(n.componentSlots, function(s, o) {
      return { key: o, fn: function(r) {
        return [i("VNode", { key: o, attrs: { node: s, scope: r } })];
      } };
    })], null, !0) }, "component", n.componentAttrs, !1), e.$listeners))], 1);
  }), 1);
}, Qe = [], Ze = /* @__PURE__ */ g(
  Ve,
  Je,
  Qe
);
const et = Ze.exports, tt = (t, e = {}) => {
  const i = new t(), n = {
    root: null,
    componentName: e.componentName || "Modal"
  }, s = (d, c) => {
    i.$emit("toggle", d, !0, c);
  }, o = (d, c, E, B = {}, X) => {
    var z;
    const T = (z = n.root) == null ? void 0 : z.__modalContainer, Y = e.dynamicDefaults || {};
    T == null || T.add(
      d,
      c,
      E,
      { ...Y, ...B },
      X
    );
  };
  return {
    context: n,
    subscription: i,
    show: (...d) => {
      const [c] = d;
      typeof c == "string" ? s(...d) : c !== null && (typeof c == "object" || typeof c == "function") ? o(...d) : console.warn(Be, c);
    },
    hide: (d, c) => {
      i.$emit("toggle", d, !1, c);
    },
    hideAll: () => {
      i.$emit("hide-all");
    },
    toggle: (d, c) => {
      i.$emit("toggle", d, void 0, c);
    },
    setDynamicModalContainer: (d) => {
      n.root = d;
      const c = q();
      new t({
        parent: d,
        render: (E) => E(et)
      }).$mount(c);
    }
  };
}, it = {
  install(t, e = {}) {
    if (t.prototype.$modal)
      return;
    const i = tt(t, e);
    if (Object.defineProperty(t.prototype, "$modal", {
      get: function() {
        const n = this;
        if (n instanceof t) {
          const s = n.$root;
          i.context.root || i.setDynamicModalContainer(s);
        }
        return i;
      }
    }), t.component(i.context.componentName, He), e.dialog) {
      const n = e.dialogComponentName || "VDialog";
      t.component(n, Pe);
    }
  }
}, nt = "2.0.2";
export {
  Pe as Dialog,
  He as Modal,
  it as default,
  nt as version
};

;(function(){if(typeof document==='undefined')return;var s=document.createElement('style');s.setAttribute('data-vue-js-modal','');s.textContent=".vue-modal-top,.vue-modal-bottom,.vue-modal-left,.vue-modal-right,.vue-modal-topRight,.vue-modal-topLeft,.vue-modal-bottomLeft,.vue-modal-bottomRight{display:block;overflow:hidden;position:absolute;background:transparent;z-index:9999999}.vue-modal-topRight,.vue-modal-topLeft,.vue-modal-bottomLeft,.vue-modal-bottomRight{width:12px;height:12px}.vue-modal-top{right:12;top:0;width:100%;height:12px;cursor:n-resize}.vue-modal-bottom{left:0;bottom:0;width:100%;height:12px;cursor:s-resize}.vue-modal-left{left:0;top:0;width:12px;height:100%;cursor:w-resize}.vue-modal-right{right:0;top:0;width:12px;height:100%;cursor:e-resize}.vue-modal-topRight{right:0;top:0;background:transparent;cursor:ne-resize}.vue-modal-topLeft{left:0;top:0;cursor:nw-resize}.vue-modal-bottomLeft{left:0;bottom:0;cursor:sw-resize}.vue-modal-bottomRight{right:0;bottom:0;cursor:se-resize}#vue-modal-triangle:after{display:block;position:absolute;content:\"\";background:transparent;left:0;top:0;width:0;height:0;border-bottom:10px solid #ddd;border-left:10px solid transparent}#vue-modal-triangle.clicked:after{border-bottom:10px solid #369be9}.vm--block-scroll{overflow:hidden;width:100vw}.vm--container{position:fixed;box-sizing:border-box;left:0;top:0;width:100%;height:100vh;z-index:999}.vm--overlay{position:fixed;box-sizing:border-box;left:0;top:0;width:100%;height:100vh;background:#0003;opacity:1}.vm--container.scrollable{height:100%;min-height:100vh;overflow-y:auto;-webkit-overflow-scrolling:touch}.vm--modal{position:relative;overflow:hidden;box-sizing:border-box;background-color:#fff;border-radius:3px;box-shadow:0 20px 60px -2px #1b213a66}.vm--container.scrollable .vm--modal{margin-bottom:2px}.vm--top-right-slot{display:block;position:absolute;right:0;top:0}.vm-transition--overlay-enter-active,.vm-transition--overlay-leave-active{transition:all 50ms}.vm-transition--overlay-enter,.vm-transition--overlay-leave-active{opacity:0}.vm-transition--modal-enter-active,.vm-transition--modal-leave-active{transition:all .4s}.vm-transition--modal-enter,.vm-transition--modal-leave-active{opacity:0;transform:translateY(-20px)}.vm-transition--default-enter-active,.vm-transition--default-leave-active{transition:all 2ms}.vm-transition--default-enter,.vm-transition--default-leave-active{opacity:0}.vue-dialog{font-size:14px}.vue-dialog div{box-sizing:border-box}.vue-dialog-content{flex:1 0 auto;width:100%;padding:14px}.vue-dialog-content-title{font-weight:600;padding-bottom:14px}.vue-dialog-buttons{display:flex;flex:0 1 auto;width:100%;border-top:1px solid #eee}.vue-dialog-buttons-none{width:100%;padding-bottom:14px}.vue-dialog-button{font-size:inherit;background:transparent;padding:0;margin:0;border:0;cursor:pointer;box-sizing:border-box;line-height:40px;height:40px;color:inherit;font:inherit;outline:none}.vue-dialog-button:hover{background:#f9f9f9}.vue-dialog-button:active{background:#f3f3f3}.vue-dialog-button:not(:first-of-type){border-left:1px solid #eee}\n";document.head.appendChild(s)})();
