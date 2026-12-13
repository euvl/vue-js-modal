<template>
  <div id="app">
    <!-- Modals -->
    <demo-error-modal />
    <demo-login-modal />
    <demo-dog-profile-modal />
    <demo-conditional-modal />
    <demo-size-modal />
    <demo-adaptive-modal />
    <demo-resizable-modal />
    <demo-draggable-modal />

    <v-dialog
      @before-opened="dialogEvent('before-open')"
      @before-closed="dialogEvent('before-close')"
      @opened="dialogEvent('opened')"
      @closed="dialogEvent('closed')"
    />

    <!-- Other -->

    <pre style="line-height: 1.5">
    
    npm install vue-js-modal

    import VModal from 'vue-js-modal'
    app.use(VModal)
  </pre>

    <div style="margin-top: 20px; margin-bottom: 15px">
      <button class="btn" @click="$modal.show('example-resizable')">
        Resizable
      </button>
      <button class="btn" @click="$modal.show('example-adaptive')">
        Adaptive
      </button>
      <button class="btn" @click="$modal.show('example-draggable')">
        Draggable
      </button>
      <br />
      <button class="btn green" @click="$modal.show('dog-profile')">
        Demo: Dog Profile photo
      </button>
      <button class="btn green" @click="$modal.show('error-modal')">
        Demo: Error handling
      </button>
      <button class="btn green" @click="$modal.show('demo-login')">
        Demo: Login
      </button>
      <button class="btn green" @click="$modal.show('size-modal')">
        Demo: Width: 60%, Height: auto
      </button>
      <button
        :class="canBeShown ? 'btn green' : 'btn red'"
        @click="conditionalShow"
      >
        Can
        <b v-if="!canBeShown">NOT</b> be shown
      </button>

      <br />

      <button class="btn" @click="showBasicDialog">Dialog: basic</button>

      <button class="btn" @click="showTitleDialog">Dialog: title</button>

      <button class="btn" @click="showButtonsDialog">Dialog: buttons</button>
      <br />
      <button class="btn" @click="showDynamicRuntimeModal">
        Dynamic: Runtime Modal
      </button>
      <button class="btn" @click="showDynamicComponentModal">
        Dynamic: Component Modal
      </button>
      <button class="btn" @click="showDynamicComponentModalWithModalParams">
        Dynamic: Component Modal with modal params
      </button>
    </div>
  </div>
</template>

<script>
import DemoAdaptiveModal from './components/Modal_Adaptive.vue'
import DemoDraggableModal from './components/Modal_Draggable.vue'
import DemoResizableModal from './components/Modal_Resizable.vue'
import DemoConditionalModal from './components/Modal_Conditional.vue'
import DemoErrorModal from './components/Modal_Error.vue'
import DemoLoginModal from './components/Modal_Login.vue'
import DemoDogProfileModal from './components/Modal_Dogge.vue'
import DemoSizeModal from './components/Modal_Autosize.vue'
import DemoCustomComponent from './components/Modal_CustomComponent.vue'
import DemoDynamicInline from './components/Dynamic_Inline.vue'
import DemoDynamicNamed from './components/Dynamic_Named.vue'

export default {
  name: 'App',
  components: {
    DemoAdaptiveModal,
    DemoDraggableModal,
    DemoResizableModal,
    DemoErrorModal,
    DemoLoginModal,
    DemoDogProfileModal,
    DemoConditionalModal,
    DemoSizeModal
  },
  data() {
    return {
      canBeShown: false
    }
  },
  created() {
    setInterval(() => {
      this.canBeShown = !this.canBeShown
    }, 5000)
  },
  methods: {
    conditionalShow() {
      this.$modal.show('conditional-modal', {
        show: this.canBeShown
      })
    },

    showBasicDialog() {
      this.$modal.show('dialog', {
        text: 'I am a tiny dialog box.<br/>And I render <b>HTML!</b>'
      })
    },

    showTitleDialog() {
      this.$modal.show('dialog', {
        title: 'Information',
        text: 'Check out, I have a title 😎'
      })
    },

    showButtonsDialog() {
      this.$modal.show('dialog', {
        title: 'The standard Lorem Ipsum passage',
        text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
        buttons: [
          {
            title: 'Cancel',
            handler: () => {
              this.$modal.hide('dialog')
            }
          },
          {
            title: 'Like',
            default: true,
            handler: () => {
              alert('Like action')
            }
          },
          {
            title: 'Repost',
            handler: () => {
              alert('Repost action')
            }
          }
        ]
      })
    },

    showDynamicRuntimeModal() {
      this.$modal.show(
        DemoDynamicInline,
        { text: 'Text has been passed as a property.' },
        { height: 'auto' }
      )
    },

    showDynamicComponentModal() {
      this.$modal.show(DemoCustomComponent, {
        text: 'This text is passed as a property'
      })
    },

    showDynamicComponentModalWithModalParams() {
      let counter = 0

      const interval = setInterval(() => {
        if (counter === 5) {
          clearInterval(interval)
        } else {
          counter++
        }

        const name = `dynamic-modal-${Math.random()}`

        this.$modal.show(DemoDynamicNamed, { name }, { name, height: 'auto' })
      }, 300)
    },

    dialogEvent(eventName) {
      console.log('Dialog event: ' + eventName)
    }
  }
}
</script>

<style lang="scss">
@use 'sass:color';

*:not(pre) {
  font-family: 'Montserrat';
  box-sizing: border-box;
}

body {
  margin: 0;

  padding: 100px 50px;
  padding-bottom: 0;

  width: 100%;
  min-height: 100vh;

  background: #fc00aa;
  background: -webkit-linear-gradient(to right, #fc00aa, #00dbde);
  background: linear-gradient(315deg, #fc00aa, #00dbde);

  cursor: default;
}

pre {
  color: #595959;
  background-color: #f3f3f3;
  border: 1px solid #eee;
}

#app {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #6b7c93;

  background: #f6f9fc;
  padding: 20px;
  border-radius: 3px;

  box-shadow:
    0 4px 36px rgba(50, 50, 93, 0.11),
    0 1px 33px rgba(0, 0, 0, 0.08);
}

h1,
h2 {
  font-weight: normal;

  a {
    font-size: 12px;
  }
}

a {
  color: inherit;
}

button.btn {
  outline: none;
  background: white;
  border: 0;
  padding: 10px 18px;
  cursor: pointer;
  border-radius: 3px;

  color: white;

  box-shadow: 0 4px 8px rgba(#20a0ff, 0.3);
  background: #4db3ff;

  font-weight: 600;

  border-radius: 3px;

  min-width: 90px;

  margin-bottom: 8px;
  margin-top: 8px;
  margin-right: 8px;

  &:hover {
    background: #20a0ff;
  }

  &.green {
    box-shadow: 0 4px 8px rgba(#50c9ba, 0.3);
    background: #50c9ba;

    &:hover {
      background: color.mix(#50c9ba, black, 95%);
    }
  }

  &.red {
    box-shadow: 0 4px 8px rgba(#f21368, 0.3);
    background: #f21368;

    &:hover {
      background: color.mix(#f21368, black, 95%);
    }
  }
}

.example-modal-content {
  //  height: 100%;
  box-sizing: border-box;
  padding: 10px;
  font-size: 13px;
  line-height: 1.5;
  overflow: auto;
}

@media (max-width: 600px) {
  body {
    padding: 10px;
  }
}
</style>
