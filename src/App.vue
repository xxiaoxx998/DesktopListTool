<template>
  <div class="app">
    <header class="header">
      <h1>📋 日程清单</h1>
      <nav class="nav">
        <router-link to="/" active-class="active">日程</router-link>
        <router-link to="/monitors" active-class="active">监听</router-link>
      </nav>
    </header>
    <main class="main">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: 'Segoe UI', 'Microsoft YaHei', sans-serif;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  color: #e8e8e8;
  min-height: 100vh;
  overflow-x: hidden;
}
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.header {
  padding: 12px 16px;
  background: rgba(0,0,0,0.2);
  border-bottom: 1px solid rgba(255,255,255,0.08);
  flex-shrink: 0;
}
.header h1 {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}
.nav {
  display: flex;
  gap: 4px;
}
.nav a {
  padding: 6px 14px;
  border-radius: 6px;
  text-decoration: none;
  color: #94a3b8;
  font-size: 0.9rem;
  transition: all 0.2s;
}
.nav a:hover {
  color: #e2e8f0;
  background: rgba(255,255,255,0.06);
}
.nav a.active {
  color: #38bdf8;
  background: rgba(56,189,248,0.15);
}
.main {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
