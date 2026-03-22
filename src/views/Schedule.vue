<template>
  <div class="schedule-view">
    <div class="add-bar">
      <input v-model="newTitle" placeholder="添加新日程..." @keyup.enter="addSchedule" class="input" />
      <input v-model="newDeadline" type="datetime-local" class="input date-input" title="截止日期（可选）" />
      <button @click="addSchedule" class="btn btn-primary">添加</button>
    </div>

    <ul class="list">
      <li v-for="item in schedules" :key="item.id" :class="{ done: item.done }" class="item">
        <input type="checkbox" :checked="!!item.done" @change="toggleDone(item.id)" class="check" />
        <div class="content">
          <span class="title">{{ item.title }}</span>
          <span v-if="item.deadline" class="deadline">
            {{ formatDeadline(item.deadline) }}
            <span v-if="isDueTomorrow(item.deadline) && !item.done" class="badge">即将到期</span>
          </span>
          <p v-if="item.description" class="desc">{{ item.description }}</p>
          <span v-if="item.source !== 'manual'" class="source">来自 {{ item.source }}</span>
        </div>
        <button @click="deleteSchedule(item.id)" class="btn-del" title="删除">×</button>
      </li>
    </ul>
    <p v-if="schedules.length === 0" class="empty">暂无日程，添加一个吧～</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import dayjs from 'dayjs'

const schedules = ref([])
const newTitle = ref('')
const newDeadline = ref('')

async function load() {
  schedules.value = await window.scheduleApi.getAll()
}

async function addSchedule() {
  const title = newTitle.value.trim()
  if (!title) return
  await window.scheduleApi.add({
    title,
    description: '',
    deadline: newDeadline.value ? newDeadline.value.replace('T', ' ') : null,
    source: 'manual'
  })
  newTitle.value = ''
  newDeadline.value = ''
  load()
}

async function deleteSchedule(id) {
  await window.scheduleApi.delete(id)
  load()
}

async function toggleDone(id) {
  await window.scheduleApi.toggleDone(id)
  load()
}

function formatDeadline(d) {
  const dt = dayjs(d)
  const today = dayjs().startOf('day')
  if (dt.isSame(today, 'day')) return `今天 ${dt.format('HH:mm')}`
  if (dt.isSame(today.add(1, 'day'), 'day')) return `明天 ${dt.format('HH:mm')}`
  return dt.format('MM-DD HH:mm')
}

function isDueTomorrow(d) {
  const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD')
  return d && d.startsWith(tomorrow)
}

onMounted(load)
</script>

<style scoped>
.schedule-view {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.add-bar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.input {
  flex: 1;
  min-width: 120px;
  padding: 10px 12px;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 8px;
  background: rgba(255,255,255,0.06);
  color: #e2e8f0;
  font-size: 0.9rem;
}
.input::placeholder {
  color: #64748b;
}
.date-input {
  flex: 0 0 160px;
}
.btn {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
}
.btn-primary {
  background: #38bdf8;
  color: #0f172a;
}
.btn-primary:hover {
  background: #7dd3fc;
}
.list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  background: rgba(255,255,255,0.05);
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.06);
}
.item.done .title {
  text-decoration: line-through;
  opacity: 0.6;
}
.check {
  width: 18px;
  height: 18px;
  margin-top: 2px;
  cursor: pointer;
}
.content {
  flex: 1;
  min-width: 0;
}
.title {
  display: block;
  font-size: 0.95rem;
  margin-bottom: 4px;
}
.deadline {
  font-size: 0.8rem;
  color: #94a3b8;
}
.badge {
  margin-left: 6px;
  padding: 2px 6px;
  background: #f59e0b;
  color: #000;
  border-radius: 4px;
  font-size: 0.7rem;
}
.desc {
  font-size: 0.82rem;
  color: #94a3b8;
  margin-top: 4px;
  white-space: pre-wrap;
  word-break: break-word;
}
.source {
  font-size: 0.75rem;
  color: #64748b;
  margin-top: 4px;
  display: inline-block;
}
.btn-del {
  width: 28px;
  height: 28px;
  border: none;
  background: rgba(239,68,68,0.2);
  color: #f87171;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1.2rem;
  line-height: 1;
  flex-shrink: 0;
}
.btn-del:hover {
  background: rgba(239,68,68,0.35);
}
.empty {
  text-align: center;
  color: #64748b;
  padding: 40px 20px;
}
</style>
