<template>
  <div class="monitors-view">
    <section class="card">
      <h2>📧 邮箱监听</h2>
      <p class="hint">当收到包含关键词的邮件时，自动添加到日程（截止日期设为明天）</p>
      <div class="form">
        <label>IMAP 服务器</label>
        <input v-model="config.email.host" placeholder="imap.qq.com / imap.163.com" />
        <label>端口</label>
        <input v-model.number="config.email.port" type="number" placeholder="993" />
        <label>邮箱账号</label>
        <input v-model="config.email.user" placeholder="your@email.com" />
        <label>密码/授权码</label>
        <input v-model="config.email.password" type="password" placeholder="授权码（非登录密码）" />
        <label>关键词（每行一个）</label>
        <textarea v-model="emailKeywords" placeholder="截止&#10;会议&#10;重要" rows="3"></textarea>
      </div>
      <div class="actions">
        <button @click="saveConfig" class="btn">保存配置</button>
        <button v-if="!status.email" @click="startMonitor('email')" class="btn btn-primary">启动监听</button>
        <button v-else @click="stopMonitor('email')" class="btn btn-warn">停止监听</button>
        <span v-if="status.email" class="status running">运行中</span>
      </div>
    </section>

    <section class="card">
      <h2>📋 剪贴板监听</h2>
      <p class="hint">复制包含关键词的文本时（如在 QQ/微信中复制消息），自动添加日程</p>
      <div class="form">
        <label>关键词（每行一个）</label>
        <textarea v-model="clipboardKeywords" placeholder="待办&#10;截止&#10;会议" rows="3"></textarea>
        <label>检查间隔（毫秒）</label>
        <input v-model.number="config.clipboard.checkInterval" type="number" placeholder="5000" />
      </div>
      <div class="actions">
        <button @click="saveConfig" class="btn">保存配置</button>
        <button v-if="!status.clipboard" @click="startMonitor('clipboard')" class="btn btn-primary">启动监听</button>
        <button v-else @click="stopMonitor('clipboard')" class="btn btn-warn">停止监听</button>
        <span v-if="status.clipboard" class="status running">运行中</span>
      </div>
    </section>

    <section class="card">
      <h2>📜 自定义脚本</h2>
      <p class="hint">可在 <code>scripts/</code> 目录添加自定义 Node.js 脚本，监听其他数据源。详见 README。</p>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const config = ref({
  email: { host: '', port: 993, user: '', password: '', keywords: [] },
  clipboard: { keywords: [], checkInterval: 5000 }
})
const status = ref({ email: false, clipboard: false })
const emailKeywords = ref('')
const clipboardKeywords = ref('')

onMounted(async () => {
  const c = await window.monitorApi.getConfig()
  config.value = { email: c.email || {}, clipboard: c.clipboard || {} }
  emailKeywords.value = (config.value.email.keywords || []).join('\n')
  clipboardKeywords.value = (config.value.clipboard.keywords || []).join('\n')
  status.value = await window.monitorApi.getStatus()
})

async function saveConfig() {
  config.value.email.keywords = emailKeywords.value.split('\n').map(s => s.trim()).filter(Boolean)
  config.value.clipboard.keywords = clipboardKeywords.value.split('\n').map(s => s.trim()).filter(Boolean)
  await window.monitorApi.saveConfig(config.value)
  alert('配置已保存')
}

async function startMonitor(type) {
  try {
    await saveConfig()
    await window.monitorApi.start(type)
    status.value = await window.monitorApi.getStatus()
  } catch (e) {
    alert('启动失败：' + (e.message || e))
  }
}

async function stopMonitor(type) {
  await window.monitorApi.stop(type)
  status.value = await window.monitorApi.getStatus()
}
</script>

<style scoped>
.monitors-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.card {
  padding: 16px;
  background: rgba(255,255,255,0.05);
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.08);
}
.card h2 {
  font-size: 1rem;
  margin-bottom: 6px;
}
.hint {
  font-size: 0.82rem;
  color: #94a3b8;
  margin-bottom: 12px;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}
.form label {
  font-size: 0.85rem;
  color: #94a3b8;
}
.form input,
.form textarea {
  padding: 8px 10px;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 6px;
  background: rgba(255,255,255,0.06);
  color: #e2e8f0;
  font-size: 0.9rem;
}
.form textarea {
  resize: vertical;
  min-height: 60px;
}
.actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.btn {
  padding: 8px 14px;
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 6px;
  background: rgba(255,255,255,0.08);
  color: #e2e8f0;
  cursor: pointer;
  font-size: 0.88rem;
}
.btn:hover {
  background: rgba(255,255,255,0.12);
}
.btn-primary {
  background: #38bdf8;
  color: #0f172a;
  border-color: #38bdf8;
}
.btn-primary:hover {
  background: #7dd3fc;
}
.btn-warn {
  background: rgba(245,158,11,0.2);
  color: #fbbf24;
  border-color: #f59e0b;
}
.status.running {
  font-size: 0.82rem;
  color: #22c55e;
}
code {
  background: rgba(0,0,0,0.3);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.85em;
}
</style>
