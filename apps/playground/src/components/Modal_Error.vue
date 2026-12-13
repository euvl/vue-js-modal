<template>
  <modal
    name="error-modal"
    :classes="['error-modal', hasBugs && 'has-bugs']"
    :width="400"
    height="auto"
    :adaptive="true"
    @before-open="beforeOpen"
    @before-close="beforeClose"
  >
    <div class="error-modal-content">
      <span class="error-label">Open bugs</span>
      <div class="bugs-count">{{ bugCount }}</div>
      <p class="error-note">
        This modal closes only when every bug is fixed: its
        <code>before-close</code> handler cancels until then.
      </p>
      <div class="error-actions">
        <button class="btn btn-light" @click="createBug">Create a bug</button>
        <button class="btn" @click="fixBug">Fix a bug</button>
      </div>
      <p class="error-warning" :style="{ opacity: hasBugs ? 1 : 0 }">
        {{ bugCount }} {{ bugCount === 1 ? 'bug' : 'bugs' }} left to fix
      </p>
    </div>
  </modal>
</template>
<script>
export default {
  name: 'DemoErrorModal',
  data() {
    return {
      bugCount: 0,
      message: '',
      hasBugs: false
    }
  },
  methods: {
    createBug() {
      this.bugCount++
    },

    fixBug() {
      this.bugCount = Math.max(this.bugCount - 1, 0)
      this.hasBugs = false
    },

    beforeOpen() {
      this.bugCount = Math.round(Math.random() * 3) + 1
    },

    beforeClose(event) {
      if (this.bugCount > 0) {
        this.hasBugs = true
        /*
        Stopping close event execution
        */
        event.cancel()
      }
    }
  }
}
</script>
<style lang="scss">
.error-modal {
  /* Only while open: during enter/leave Vue waits for the longest
     transition listed, so a 1s one here would delay the close. */
  &:not([class*='vm-transition--']) {
    transition: box-shadow 1s;
  }

  &.has-bugs {
    box-shadow:
      0 0 0 1px rgba(229, 72, 77, 0.5),
      0 24px 60px -12px rgba(229, 72, 77, 0.45) !important;
  }
}

.error-modal-content {
  padding: 22px 22px 16px;

  .error-label {
    color: #7a7a82;
    font-size: 12px;
  }

  .bugs-count {
    font-size: 48px;
    font-weight: 600;
    letter-spacing: -1.5px;
    line-height: 1.15;
  }

  .error-note {
    margin: 6px 0 14px;
    color: #7a7a82;
    font-size: 13px;
  }

  code {
    font-size: 12px;
  }

  .error-actions {
    display: flex;
    gap: 6px;
  }

  .btn {
    margin: 0;
  }

  .btn-light {
    background: rgba(0, 0, 0, 0.05);
    color: #0b0b0c;
  }

  .error-warning {
    margin: 10px 0 0;
    color: #e5484d;
    font-size: 12px;
    transition: opacity 0.25s;
  }
}
</style>
