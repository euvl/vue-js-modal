<template>
  <div class="app">
    <!-- Modals -->
    <demo-error-modal />
    <demo-login-modal />
    <demo-dog-profile-modal />
    <demo-conditional-modal />
    <demo-size-modal />
    <demo-adaptive-modal />
    <demo-resizable-modal />
    <demo-draggable-modal />

    <modal v-model="modelOpen" :width="320" height="auto">
      <div class="model-demo">
        <p>Opened with <code>v-model</code>, no name needed.</p>
        <button class="btn" @click="modelOpen = false">Close</button>
      </div>
    </modal>

    <v-drawer
      v-model="drawerOpen"
      :side="drawerSide"
      :size="drawerSide === 'left' || drawerSide === 'right' ? 340 : 260"
      :min-width="240"
      :min-height="160"
      resizable
      aria-label="Drawer demo"
    >
      <div class="model-demo">
        <p>
          <code>side="{{ drawerSide }}"</code>. Drag the edge facing the page to
          resize it.
        </p>
        <p v-for="n in 12" :key="n" class="drawer-filler">Row {{ n }}</p>
        <button class="btn" @click="drawerOpen = false">Close</button>
      </div>
    </v-drawer>

    <v-dialog
      @before-opened="dialogEvent('before-open')"
      @before-closed="dialogEvent('before-close')"
      @opened="dialogEvent('opened')"
      @closed="dialogEvent('closed')"
    />

    <header class="topbar">
      <span class="brand">vue-js-modal</span>
      <nav class="topbar-links">
        <a href="https://github.com/euvl/vue-js-modal#readme">Docs</a>
        <a href="https://github.com/euvl/vue-js-modal">GitHub</a>
      </nav>
    </header>

    <main class="page">
      <h1>Modals for Vue 3</h1>
      <p class="lede">
        Open any component in a modal with one call. Drag it, resize it, stack a
        few.
      </p>

      <section class="hero">
        <div class="card card-dark install">
          <div class="card-head">
            <span class="card-title">Install</span>
            <span class="status"><i class="dot" /> v{{ version }}</span>
          </div>
          <p class="install-title">Add it to any Vue 3 app</p>
          <pre
            class="code"
          ><span class="muted">$</span> npm install vue-js-modal

<span class="kw">import</span> VModal <span class="kw">from</span> <span class="str">'vue-js-modal'</span>
app.use(VModal)</pre>
          <div class="install-foot">
            <span>MIT</span>
            <span>SSR safe</span>
            <span>Typed</span>
          </div>
        </div>
      </section>

      <section v-for="group in groups" :key="group.label" class="group">
        <h2 class="group-label">{{ group.label }}</h2>
        <button
          v-for="example in group.examples"
          :key="example.title"
          type="button"
          class="row"
          @click="example.open()"
        >
          <span class="row-title">{{ example.title }}</span>
          <span class="row-note">{{ example.note }}</span>
        </button>
      </section>
    </main>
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
import DemoDynamicConfirm from './components/Dynamic_Confirm.vue'
import DemoDynamicNamed from './components/Dynamic_Named.vue'
import DemoDrawerSheet from './components/Drawer_Sheet.vue'

/* global __VERSION__ */

const example = (title, note, open) => ({ title, note, open })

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
      modelOpen: false,
      drawerOpen: false,
      drawerSide: 'right',
      sheetAnswer: 'Dynamic, height auto',
      dialogAnswer: "await $modal.open('dialog')",
      confirmAnswer: 'Click to answer',
      canBeShown: false,
      version: __VERSION__
    }
  },
  computed: {
    groups() {
      const show = name => () => this.$modal.show(name)

      return [
        {
          label: 'Basics',
          examples: [
            example(
              'Resizable',
              'Drag any edge or corner',
              show('example-resizable')
            ),
            example('Adaptive', 'Fits small screens', show('example-adaptive')),
            example('v-model', 'Bound to a boolean', () => {
              this.modelOpen = true
            }),
            example(
              'Draggable',
              'Drag it by the body',
              show('example-draggable')
            )
          ]
        },
        {
          label: 'Demos',
          examples: [
            example(
              'Dog profile photo',
              'top-right slot, scale transition',
              show('dog-profile')
            ),
            example(
              'Error handling',
              'before-close cancels while bugs remain',
              show('error-modal')
            ),
            example(
              'Login',
              'Custom layout and transition',
              show('demo-login')
            ),
            example(
              'Width 60%, height auto',
              'Grows with its content',
              show('size-modal')
            ),
            example(
              this.canBeShown ? 'Can be shown' : 'Cannot be shown',
              'before-open cancels every other 5s',
              () => this.conditionalShow()
            )
          ]
        },
        {
          label: 'Dialogs',
          examples: [
            example('Basic', 'Text with HTML', () => this.showBasicDialog()),
            example('With a title', 'Title and text', () =>
              this.showTitleDialog()
            ),
            example('With buttons', 'Three actions', () =>
              this.showButtonsDialog()
            ),
            example('Await a button', this.dialogAnswer, () => this.askDialog())
          ]
        },
        {
          label: 'Drawers',
          examples: [
            ...['right', 'left', 'top'].map(side =>
              example(`From the ${side}`, 'v-model, resizable', () => {
                this.drawerSide = side
                this.drawerOpen = true
              })
            ),
            example('Bottom sheet', this.sheetAnswer, () => this.openSheet())
          ]
        },
        {
          label: 'Dynamic',
          examples: [
            example('Await a result', this.confirmAnswer, () =>
              this.confirmDelete()
            ),
            example('Runtime modal', 'Props and auto height', () =>
              this.showDynamicRuntimeModal()
            ),
            example('Component modal', 'Imported single-file component', () =>
              this.showDynamicComponentModal()
            ),
            example('Six named modals', 'Close by name, by event or all', () =>
              this.showDynamicComponentModalWithModalParams()
            )
          ]
        }
      ]
    }
  },
  created() {
    this.conditionalTimer = setInterval(() => {
      this.canBeShown = !this.canBeShown
    }, 5000)
  },
  beforeUnmount() {
    clearInterval(this.conditionalTimer)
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
              console.log('Like action')
              this.$modal.hide('dialog')
            }
          },
          {
            title: 'Repost',
            handler: () => {
              console.log('Repost action')
              this.$modal.hide('dialog')
            }
          }
        ]
      })
    },

    async confirmDelete() {
      const confirmed = await this.$modal.open(
        DemoDynamicConfirm,
        { file: 'notes.txt' },
        { width: 360, height: 'auto' }
      )

      this.confirmAnswer = `Answered: ${confirmed}`
    },

    async askDialog() {
      const answer = await this.$modal.open('dialog', {
        title: 'Discard draft?',
        text: 'Escape or a click outside answers undefined.',
        buttons: [
          { title: 'Keep', value: 'keep' },
          { title: 'Discard', value: 'discard' }
        ]
      })
      this.dialogAnswer = `Answered: ${answer}`
    },

    async openSheet() {
      const answer = await this.$modal.open(
        DemoDrawerSheet,
        {},
        { drawer: 'bottom' }
      )
      this.sheetAnswer = `Answered: ${answer}`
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
      const total = 6
      let shown = 0

      const interval = setInterval(() => {
        shown++

        const name = `dynamic-${Date.now()}-${shown}`
        const title = `Modal ${shown} of ${total}`

        this.$modal.show(
          DemoDynamicNamed,
          { name, title },
          { name, height: 'auto' }
        )

        if (shown === total) {
          clearInterval(interval)
        }
      }, 300)
    },

    dialogEvent(eventName) {
      console.log('Dialog event: ' + eventName)
    }
  }
}
</script>

<style>
:root {
  --bg: #fafaf9;
  --fg: #0b0b0c;
  --muted: #7a7a82;
  --faint: #a1a1a8;
  --card: #ffffff;
  --dark: #111113;
  --dark-fg: #f5f5f6;
  --green: #30a46c;
  --red: #e5484d;
  --ring: 0 0 0 1px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.03);
  --lift:
    0 10px 28px -8px rgba(0, 0, 0, 0.38), 0 2px 6px -2px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
  --radius: 18px;
  --font: 'Inter Variable', -apple-system, system-ui, sans-serif;
  --mono: ui-monospace, 'SF Mono', Menlo, monospace;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  background: var(--bg);
  color: var(--fg);
  font-family: var(--font);
  font-size: 14px;
  font-weight: 450;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  cursor: default;
}

button {
  font: inherit;
  color: inherit;
}

a {
  color: inherit;
}

/* Layout */

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  background: linear-gradient(var(--bg) 60%, transparent);
}

.brand {
  font-size: 13px;
  font-weight: 550;
}

.topbar-links {
  display: flex;
  gap: 18px;
  font-size: 13px;
}

.topbar-links a {
  color: var(--muted);
  text-decoration: none;
}

.topbar-links a:hover {
  color: var(--fg);
}

.page {
  max-width: 800px;
  margin: 0 auto;
  padding: 36px 24px 80px;
}

h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.7px;
  line-height: 1.5;
}

.lede {
  margin: 2px 0 28px;
  color: var(--muted);
}

/* Cards */

.card {
  background: var(--card);
  border: 0;
  border-radius: var(--radius);
  box-shadow: var(--ring);
  padding: 14px;
  text-align: left;
}

.card-dark {
  background: var(--dark);
  color: var(--dark-fg);
  box-shadow: var(--lift);
  padding: 16px;
}

.install {
  display: flex;
  flex-direction: column;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-weight: 500;
}

.status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--faint);
  font-size: 12px;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--green);
}

.install-title {
  margin: 28px 0 0;
  font-size: 18px;
  font-weight: 500;
  letter-spacing: -0.3px;
}

.install-foot {
  display: flex;
  gap: 14px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  color: var(--faint);
  font-size: 12px;
}

.code {
  margin: 10px 0 16px;
  font-family: var(--mono);
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
  color: var(--dark-fg);
}

.code .muted {
  color: var(--faint);
}

.code .kw {
  color: #c2a6ff;
}

.code .str {
  color: #8fe3b0;
}

.group-label {
  color: var(--muted);
  font-size: 12px;
  font-weight: 450;
}

/* Example rows */

.group {
  margin-top: 28px;
}

.group-label {
  margin: 0 0 6px;
}

.row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: calc(100% + 16px);
  margin: 0 -8px;
  padding: 5px 8px;
  border: 0;
  border-radius: 8px;
  background: none;
  text-align: left;
  cursor: pointer;
}

.row:hover,
.row:focus-visible {
  background: rgba(0, 0, 0, 0.035);
  outline: none;
}

.row-title {
  font-size: 13.5px;
}

.row-note {
  margin-left: auto;
  color: var(--muted);
  font-size: 13px;
}

/* Modals, in the same style */

.vm--overlay {
  background: rgba(11, 11, 12, 0.28);
}

.vm--modal {
  border-radius: var(--radius);
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.06),
    0 24px 60px -12px rgba(0, 0, 0, 0.3);
}

.example-modal-content {
  padding: 20px 22px;
  font-size: 13.5px;
  line-height: 1.6;
  overflow: auto;
}

.example-modal-content h1,
.example-modal-content h2 {
  margin: 0 0 8px;
  font-size: 18px;
  letter-spacing: -0.3px;
}

.btn {
  height: 32px;
  margin: 4px 6px 0 0;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: var(--dark);
  color: var(--dark-fg);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.vue-dialog {
  font-family: var(--font);
  color: var(--fg);
}

.vue-dialog .dialog-content {
  padding: 18px 20px;
}

.vue-dialog .dialog-c-title {
  font-size: 15px;
  font-weight: 600;
  padding-bottom: 6px;
}

.vue-dialog .dialog-c-text {
  color: var(--muted);
}

.vue-dialog .vue-dialog-buttons {
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.vue-dialog .vue-dialog-button {
  height: 44px;
  font-family: var(--font);
  font-size: 13px;
  font-weight: 500;
  color: var(--fg);
}

.vue-dialog .vue-dialog-button:hover {
  background: rgba(0, 0, 0, 0.03);
}

.vue-dialog .vue-dialog-button:not(:first-of-type) {
  border-left: 1px solid rgba(0, 0, 0, 0.06);
}

/* Small screens */

@media (max-width: 720px) {
  .row-note {
    display: none;
  }
}
.model-demo {
  padding: 24px;
}

.model-demo p {
  margin: 0 0 16px;
}
</style>
